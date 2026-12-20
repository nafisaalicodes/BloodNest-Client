"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Droplet,
  FileText,
  HeartHandshake,
  Home,
  Lock,
  Mail,
  MapPin,
  Navigation,
  User,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { authClient } from "@/lib/auth-client";
import { authFetch } from "@/lib/auth-fetch";

interface DonationRequestDetail {
  _id: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  donationStatus: "pending" | "inprogress" | "done" | "canceled";
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(timeString: string): string {
  if (!timeString) return "Flexible";
  const [hoursStr, minutesStr] = timeString.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeString;
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function DonationRequestDetailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 py-10 lg:py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-8 animate-pulse space-y-6">
              <div className="h-8 w-1/2 rounded bg-light-surface-container" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-20 rounded-xl bg-light-surface-container-low" />
                <div className="h-20 rounded-xl bg-light-surface-container-low" />
              </div>
            </div>
          </main>
        }
      >
        <DonationRequestDetailContent />
      </Suspense>
      <Footer />
    </div>
  );
}

function DonationRequestDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const requestId = params?.id;
  const { data: session, isPending } = authClient.useSession();

  const [request, setRequest] = useState<DonationRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!requestId || isPending || !session?.user) return;
    const controller = new AbortController();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    async function loadRequest() {
      try {
        const response = await authFetch(
          `${apiUrl}/api/donation-requests/${requestId}`,
          { cache: "no-store", signal: controller.signal }
        );
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Donation request not found.");
        }

        setRequest(result.data);
        setErrorMessage("");
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to load request details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadRequest();
    return () => controller.abort();
  }, [requestId, isPending, session?.user]);

  const handleConfirmDonation = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!request || !session?.user) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    setConfirming(true);
    setErrorMessage("");

    try {
      const response = await authFetch(
        `${apiUrl}/api/donation-requests/${request._id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            donationStatus: "inprogress",
            donorInformation: {
              donorId: session.user.id,
              donorName: session.user.name,
              donorEmail: session.user.email,
            },
          }),
        }
      );

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to update request status.");
      }

      setRequest(result.data);
      setConfirmModalOpen(false);
      setStatusFeedback(
        "Thank you! You have confirmed this donation — status is now In Progress."
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not confirm donation."
      );
    } finally {
      setConfirming(false);
    }
  };

  if (isPending || !session?.user) {
    return (
      <main className="flex-1 py-10 lg:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-8 animate-pulse space-y-6">
          <div className="h-8 w-1/2 rounded bg-light-surface-container" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-20 rounded-xl bg-light-surface-container-low" />
            <div className="h-20 rounded-xl bg-light-surface-container-low" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="flex-1 py-10 lg:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/donation-requests"
              className="inline-flex items-center gap-2 rounded-full bg-light-surface border border-light-outline-variant px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Pending Requests</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-light-surface border border-light-outline-variant px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors shadow-sm"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Home</span>
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-8 animate-pulse space-y-6">
              <div className="h-8 w-1/2 rounded bg-light-surface-container" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-20 rounded-xl bg-light-surface-container-low" />
                <div className="h-20 rounded-xl bg-light-surface-container-low" />
                <div className="h-20 rounded-xl bg-light-surface-container-low" />
                <div className="h-20 rounded-xl bg-light-surface-container-low" />
              </div>
            </div>
          ) : errorMessage && !request ? (
            <div className="rounded-2xl border border-light-primary/25 bg-light-surface-container-lowest p-8 text-center shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-6 h-6" aria-hidden="true" />
              </div>
              <h1 className="font-headline text-[22px] font-bold text-light-on-surface">
                Request Not Found
              </h1>
              <p className="mt-1.5 font-body text-[14px] text-light-on-surface-variant">
                {errorMessage}
              </p>
            </div>
          ) : request ? (
            <article className="rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-lg">
              {/* Banner Header */}
              <div className="bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] p-6 sm:p-8 text-light-on-primary">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3 py-1 font-label text-[12px] font-semibold mb-2">
                      <Droplet className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Blood Donation Request</span>
                    </span>
                    <h1 className="font-headline text-[26px] sm:text-[32px] font-bold tracking-[-0.4px]">
                      {request.recipientName}
                    </h1>
                    <p className="mt-1 font-body text-[15px] text-light-on-primary/90">
                      {request.hospitalName}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center rounded-2xl bg-light-surface text-light-primary px-4 py-2 font-mono text-[22px] font-bold shadow-md">
                      {request.bloodGroup}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {statusFeedback && (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-xl bg-success-container text-on-success-container px-4 py-3 font-body text-[14px]"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-success shrink-0"
                      aria-hidden="true"
                    />
                    <span>{statusFeedback}</span>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container px-4 py-3 font-body text-[14px]"
                  >
                    <AlertCircle
                      className="w-5 h-5 text-light-primary shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Status Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant">
                  <div className="flex items-center gap-2">
                    <span className="font-label text-[13px] font-semibold text-light-on-surface-variant">
                      Current Status:
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold capitalize ${
                        request.donationStatus === "pending"
                          ? "bg-warning-container text-on-warning-container"
                          : request.donationStatus === "inprogress" ||
                              request.donationStatus === "done"
                            ? "bg-success-container text-on-success-container"
                            : "bg-light-primary-container text-light-on-primary-container"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          request.donationStatus === "pending"
                            ? "bg-warning"
                            : request.donationStatus === "inprogress" ||
                                request.donationStatus === "done"
                              ? "bg-success"
                              : "bg-light-primary"
                        }`}
                      />
                      <span>
                        {request.donationStatus === "inprogress"
                          ? "In Progress"
                          : request.donationStatus}
                      </span>
                    </span>
                  </div>

                  <span className="font-mono text-[12px] text-light-on-surface-variant">
                    ID: {request._id.slice(-8).toUpperCase()}
                  </span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex items-start gap-3">
                    <MapPin
                      className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        District &amp; Upazila
                      </p>
                      <p className="font-headline text-[16px] font-bold text-light-on-surface mt-0.5">
                        {request.recipientDistrict}, {request.recipientUpazila}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex items-start gap-3">
                    <Building2
                      className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Hospital &amp; Address
                      </p>
                      <p className="font-headline text-[16px] font-bold text-light-on-surface mt-0.5">
                        {request.hospitalName}
                      </p>
                      <p className="font-body text-[13px] text-light-on-surface-variant">
                        {request.fullAddress}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex items-start gap-3">
                    <Calendar
                      className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Donation Date
                      </p>
                      <p className="font-headline text-[16px] font-bold text-light-on-surface mt-0.5 tabular-nums">
                        {formatDate(request.donationDate)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex items-start gap-3">
                    <Clock
                      className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Donation Time
                      </p>
                      <p className="font-headline text-[16px] font-bold text-light-on-surface mt-0.5 tabular-nums">
                        {formatTime(request.donationTime)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex items-start gap-3">
                    <User
                      className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Requester Name
                      </p>
                      <p className="font-headline text-[16px] font-bold text-light-on-surface mt-0.5">
                        {request.requesterName}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex items-start gap-3">
                    <Mail
                      className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Requester Email
                      </p>
                      <p className="font-body text-[15px] font-medium text-light-on-surface mt-0.5 truncate">
                        {request.requesterEmail}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Request Message */}
                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-5 space-y-2">
                  <div className="flex items-center gap-2 font-label text-[13px] font-semibold text-light-on-surface">
                    <FileText
                      className="w-4 h-4 text-light-primary"
                      aria-hidden="true"
                    />
                    <span>Request Message</span>
                  </div>
                  <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant">
                    {request.requestMessage}
                  </p>
                </div>

                {/* Donate Action */}
                {request.donationStatus === "pending" && (
                  <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
                    {session?.user ? (
                      <>
                        <p className="font-body text-[14px] text-light-on-surface-variant">
                          Ready to donate for{" "}
                          <strong className="text-light-on-surface">
                            {request.recipientName}
                          </strong>
                          ?
                        </p>
                        <button
                          type="button"
                          onClick={() => setConfirmModalOpen(true)}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 transition-[transform,background-color] duration-150 cursor-pointer"
                        >
                          <HeartHandshake
                            className="w-4.5 h-4.5"
                            aria-hidden="true"
                          />
                          <span>Donate Blood</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="font-body text-[14px] text-light-on-surface-variant flex items-center gap-2">
                          <Lock className="w-4 h-4 text-light-primary" />
                          <span>Login as a donor to respond to this request.</span>
                        </p>
                        <Link
                          href="/login"
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
                        >
                          <span>Login to Donate</span>
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>
            </article>
          ) : null}
        </div>
      </main>

      {/* Confirm Donation Modal */}
      {confirmModalOpen && request && session?.user && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-navy/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-donate-title"
        >
          <div className="max-w-md w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <Navigation className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="confirm-donate-title"
                  className="font-headline text-[20px] font-bold text-light-on-surface"
                >
                  Confirm Blood Donation
                </h2>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  This will update the request status to In Progress.
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmDonation} className="space-y-4">
              <div className="space-y-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4">
                <div>
                  <label
                    htmlFor="modal-donor-name"
                    className="font-label text-[12px] font-semibold text-light-on-surface-variant block mb-1"
                  >
                    Donor Name
                  </label>
                  <input
                    id="modal-donor-name"
                    type="text"
                    readOnly
                    value={session.user.name || ""}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2 font-headline text-[14px] font-bold text-light-on-surface cursor-not-allowed"
                  />
                </div>
                <div>
                  <label
                    htmlFor="modal-donor-email"
                    className="font-label text-[12px] font-semibold text-light-on-surface-variant block mb-1"
                  >
                    Donor Email
                  </label>
                  <input
                    id="modal-donor-email"
                    type="email"
                    readOnly
                    value={session.user.email || ""}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-[14px] text-light-on-surface-variant cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmModalOpen(false)}
                  disabled={confirming}
                  className="rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={confirming}
                  className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary cursor-pointer disabled:opacity-60"
                >
                  {confirming ? "Confirming..." : "Confirm Donation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
