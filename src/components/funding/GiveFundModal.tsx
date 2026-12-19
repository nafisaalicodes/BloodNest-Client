"use client";

import { useMemo, useState, type FormEvent } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  DollarSign,
  HeartHandshake,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react";

export interface FundingRecord {
  _id: string;
  userName: string;
  userEmail: string;
  amount: number;
  fundingDate: string;
  paymentStatus: "pending" | "paid" | "failed";
  transactionId?: string;
}

const PRESET_AMOUNTS = [10, 25, 50, 100];

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export default function GiveFundModal({
  isOpen,
  onClose,
  userName,
  userEmail,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  onSuccess: (record: FundingRecord) => void;
}) {
  const [amountInput, setAmountInput] = useState("25");
  const [clientSecret, setClientSecret] = useState("");
  const [paymentIntentId, setPaymentIntentId] = useState("");
  const [initializing, setInitializing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [completedRecord, setCompletedRecord] =
    useState<FundingRecord | null>(null);

  const parsedAmount = Number(amountInput);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const elementsOptions = useMemo(
    () =>
      clientSecret
        ? {
            clientSecret,
            appearance: {
              theme: "stripe" as const,
              variables: {
                colorPrimary: "#C62828",
                colorText: "#1F2937",
                borderRadius: "12px",
              },
            },
          }
        : undefined,
    [clientSecret]
  );

  if (!isOpen) return null;

  const handleClose = () => {
    setClientSecret("");
    setPaymentIntentId("");
    setErrorMessage("");
    setCompletedRecord(null);
    onClose();
  };

  const handleCreateIntent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
      setErrorMessage("Please enter a valid funding amount of at least $1.");
      return;
    }

    if (!stripePromise) {
      setErrorMessage(
        "Stripe publishable key (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) is missing."
      );
      return;
    }

    setInitializing(true);
    try {
      const response = await fetch(
        `${apiUrl}/api/fundings/create-payment-intent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            amount: parsedAmount,
            userName,
            userEmail,
          }),
        }
      );

      const result = await response.json();
      if (!response.ok || !result?.success || !result?.clientSecret) {
        throw new Error(
          result?.message || "Could not initialize Stripe checkout."
        );
      }

      setClientSecret(result.clientSecret);
      setPaymentIntentId(result.paymentIntentId || "");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to start Stripe checkout."
      );
    } finally {
      setInitializing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-navy/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="give-fund-modal-title"
    >
      <div className="max-w-lg w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] px-6 py-5 text-light-on-primary flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-light-on-primary/15 border border-light-on-primary/25 flex items-center justify-center shrink-0 mt-0.5">
              <HeartHandshake className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="give-fund-modal-title"
                className="font-headline text-[20px] leading-[26px] font-bold"
              >
                Support BloodNest Mission
              </h2>
              <p className="font-body text-[13px] text-light-on-primary/85 mt-0.5">
                Every contribution helps organize blood drives &amp; emergency
                patient support.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full hover:bg-light-on-primary/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {completedRecord ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-success-container text-success flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-headline text-[22px] font-bold text-light-on-surface">
                  Thank You, {completedRecord.userName}!
                </h3>
                <p className="mt-1 font-body text-[14px] text-light-on-surface-variant">
                  Your funding of{" "}
                  <strong className="text-light-on-surface">
                    ${Number(completedRecord.amount).toFixed(2)}
                  </strong>{" "}
                  has been verified and saved.
                </p>
              </div>
              {completedRecord.transactionId && (
                <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant px-4 py-2.5 font-mono text-[12px] text-light-on-surface-variant break-all">
                  Transaction: {completedRecord.transactionId}
                </div>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary transition-colors cursor-pointer"
              >
                Done &amp; View Records
              </button>
            </div>
          ) : !clientSecret ? (
            <form onSubmit={handleCreateIntent} className="space-y-5">
              {/* Supporter Identity */}
              <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Contributing As
                  </p>
                  <p className="font-headline text-[15px] font-bold text-light-on-surface truncate">
                    {userName}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                    {userEmail}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-[11px] font-semibold text-light-on-surface-variant shrink-0">
                  <Lock className="w-3 h-3 text-light-primary" />
                  Stripe Secure
                </span>
              </div>

              {/* Preset Amount Pills */}
              <div className="space-y-2">
                <label className="font-label text-[13px] font-semibold text-light-on-surface block">
                  Choose Funding Amount (USD)
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {PRESET_AMOUNTS.map((preset) => {
                    const active = Number(amountInput) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setAmountInput(String(preset));
                          if (errorMessage) setErrorMessage("");
                        }}
                        className={`rounded-xl py-2.5 font-mono text-[15px] font-bold border transition-colors cursor-pointer ${
                          active
                            ? "bg-light-primary text-light-on-primary border-light-primary shadow-xs"
                            : "bg-light-surface text-light-on-surface border-light-outline-variant hover:border-light-primary/40 hover:text-light-primary"
                        }`}
                      >
                        ${preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Amount Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="fund-amount"
                  className="font-label text-[13px] font-semibold text-light-on-surface block"
                >
                  Or Enter Custom Amount
                </label>
                <div className="relative">
                  <DollarSign
                    className="w-4.5 h-4.5 text-light-primary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="fund-amount"
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-mono text-[16px] font-bold text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-light-primary-container text-light-on-primary-container px-4 py-3 font-body text-[13px]"
                >
                  <AlertCircle className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={initializing}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary transition-colors cursor-pointer disabled:opacity-60"
                >
                  {initializing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4" />
                  )}
                  <span>
                    {initializing
                      ? "Preparing Checkout..."
                      : `Continue ($${Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount.toFixed(2) : "0.00"})`}
                  </span>
                </button>
              </div>
            </form>
          ) : stripePromise && elementsOptions ? (
            <Elements stripe={stripePromise} options={elementsOptions}>
              <StripeCheckoutForm
                amount={parsedAmount}
                paymentIntentId={paymentIntentId}
                apiUrl={apiUrl}
                onBack={() => {
                  setClientSecret("");
                  setPaymentIntentId("");
                }}
                onPaid={(record) => {
                  setCompletedRecord(record);
                  onSuccess(record);
                }}
              />
            </Elements>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function StripeCheckoutForm({
  amount,
  paymentIntentId,
  apiUrl,
  onBack,
  onPaid,
}: {
  amount: number;
  paymentIntentId: string;
  apiUrl: string;
  onBack: () => void;
  onPaid: (record: FundingRecord) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handlePay = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setErrorMessage("");

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (error) {
        setErrorMessage(error.message || "Payment failed. Please try again.");
        setPaying(false);
        return;
      }

      const confirmedId = paymentIntent?.id || paymentIntentId;
      if (paymentIntent?.status !== "succeeded" || !confirmedId) {
        setErrorMessage(
          `Payment status: ${paymentIntent?.status || "incomplete"}. Please try again.`
        );
        setPaying(false);
        return;
      }

      const verifyRes = await fetch(`${apiUrl}/api/fundings/confirm-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ paymentIntentId: confirmedId }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData?.success) {
        throw new Error(
          verifyData?.message || "Payment succeeded, but saving record failed."
        );
      }

      onPaid(verifyData.data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Payment processing failed."
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-5">
      <div className="flex items-center justify-between rounded-xl bg-light-surface-container-low border border-light-outline-variant px-4 py-3">
        <div>
          <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
            Checkout Total
          </p>
          <p className="font-mono text-[20px] font-bold text-light-primary">
            ${amount.toFixed(2)} USD
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          disabled={paying}
          className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-[12px] font-semibold text-light-on-surface hover:text-light-primary cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Change Amount</span>
        </button>
      </div>

      <div className="rounded-xl border border-light-outline-variant bg-light-surface p-4">
        <PaymentElement />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-light-primary-container text-light-on-primary-container px-4 py-3 font-body text-[13px]"
        >
          <AlertCircle className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 pt-1">
        <span className="inline-flex items-center gap-1.5 font-body text-[12px] text-light-on-surface-variant">
          <ShieldCheck className="w-4 h-4 text-success shrink-0" />
          <span>Encrypted by Stripe</span>
        </span>

        <button
          type="submit"
          disabled={!stripe || !elements || paying}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {paying ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Lock className="w-4 h-4" />
          )}
          <span>{paying ? "Processing Payment..." : `Pay $${amount.toFixed(2)}`}</span>
        </button>
      </div>
    </form>
  );
}
