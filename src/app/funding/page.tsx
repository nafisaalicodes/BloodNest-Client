"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  HeartHandshake,
  Home,
  Lock,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import GiveFundModal, {
  type FundingRecord,
} from "@/components/funding/GiveFundModal";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { authClient } from "@/lib/auth-client";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function FundingPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
        <Navbar />
        <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto animate-pulse space-y-6">
            <div className="h-44 rounded-2xl bg-light-surface-container" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="h-28 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
              <div className="h-28 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
              <div className="h-28 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
            </div>
            <div className="h-80 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!session || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-16 px-4">
          <div className="max-w-md w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center shadow-lg">
            <div className="w-14 h-14 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-headline text-[24px] font-bold text-light-on-surface">
              Private Page — Login Required
            </h1>
            <p className="mt-2 font-body text-[15px] leading-[23px] text-light-on-surface-variant">
              Sign in to view all BloodNest organization funding records and
              contribute securely via Stripe.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
              >
                Login
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-6 py-2.5 font-label text-[15px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Go to Home</span>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
      <Navbar />
      <FundingDashboardContent
        userName={user.name || "Donor"}
        userEmail={user.email}
        userStatus={user.status || "active"}
      />
      <Footer />
    </div>
  );
}

function FundingDashboardContent({
  userName,
  userEmail,
  userStatus,
}: {
  userName: string;
  userEmail: string;
  userStatus: string;
}) {
  const [fundings, setFundings] = useState<FundingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [refreshTick, setRefreshTick] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const isBlocked = userStatus === "blocked";

  const triggerRefresh = () => {
    setLoading(true);
    setErrorMessage("");
    setRefreshTick((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadFundings() {
      try {
        const response = await fetch(`${apiUrl}/api/fundings`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Unable to fetch funding records."
          );
        }

        setFundings(Array.isArray(result.data) ? result.data : []);
        setErrorMessage("");
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not load funding records."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadFundings();
    return () => controller.abort();
  }, [apiUrl, refreshTick]);

  const metrics = useMemo(() => {
    const valid = fundings.filter((f) => f.paymentStatus !== "failed");
    const totalAmount = valid.reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const myContributions = valid
      .filter((f) => f.userEmail?.toLowerCase() === userEmail.toLowerCase())
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const uniqueSupporters = new Set(
      valid.map((f) => (f.userEmail || f.userName).toLowerCase())
    ).size;

    return {
      totalAmount,
      count: valid.length,
      myContributions,
      uniqueSupporters,
    };
  }, [fundings, userEmail]);

  const filteredFundings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return fundings;
    return fundings.filter(
      (item) =>
        item.userName.toLowerCase().includes(q) ||
        item.userEmail.toLowerCase().includes(q) ||
        (item.transactionId || "").toLowerCase().includes(q)
    );
  }, [fundings, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredFundings.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedFundings = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredFundings.slice(start, start + pageSize);
  }, [filteredFundings, safePage, pageSize]);

  const startIndex =
    filteredFundings.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, filteredFundings.length);

  return (
    <main className="flex-1">
      {/* Top Editorial Banner with "Give Fund" Button */}
      <section className="relative bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary py-12 lg:py-16 overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden="true"
        >
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="funding-hero-pattern"
                width="88"
                height="88"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M24 14C24 14 14 25 14 32C14 37.5 18.5 42 24 42C29.5 42 34 37.5 34 32C34 25 24 14 24 14Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M66 72C66 72 56 65.5 56 59C56 55.5 58.7 53 62 53C64 53 65.4 54 66 55.5C66.6 54 68 53 70 53C73.3 53 76 55.5 76 59C76 65.5 66 72 66 72Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </pattern>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="url(#funding-hero-pattern)"
            />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1 font-label text-[12px] font-semibold">
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                <span>BloodNest Community Fund • Stripe Powered</span>
              </span>
              <h1 className="font-headline text-[30px] leading-[38px] lg:text-[42px] lg:leading-[50px] font-extrabold tracking-[-0.6px] text-light-on-primary text-balance">
                Organization Funding &amp; Contributions
              </h1>
              <p className="font-body text-[16px] lg:text-[17px] leading-[26px] text-light-on-primary/90 text-pretty">
                Transparent record of every contribution supporting blood
                screening camps, emergency transport, and hospital coordination.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isBlocked}
                onClick={() => {
                  setSuccessMessage("");
                  setModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface text-light-primary px-7 py-3.5 font-label text-[15px] font-semibold shadow-lg hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-[transform,background-color] duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <PlusCircle className="w-5 h-5" aria-hidden="true" />
                <span>Give Fund</span>
              </button>

              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-transparent border border-light-on-primary/70 text-light-on-primary px-5 py-3.5 font-label text-[14px] font-semibold hover:bg-light-on-primary/10 transition-colors"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Home</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-20 space-y-6 pb-14">
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-md flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Total Funds
              </p>
              <p className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
                {formatCurrency(metrics.totalAmount)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-md flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-success-container text-success flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Contributions
              </p>
              <p className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
                {metrics.count}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-md flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Supporters
              </p>
              <p className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
                {metrics.uniqueSupporters}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-md flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-warning-container text-warning flex items-center justify-center shrink-0">
              <DollarSign className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Your Support
              </p>
              <p className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
                {formatCurrency(metrics.myContributions)}
              </p>
            </div>
          </div>
        </div>

        {isBlocked && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
          >
            <ShieldAlert className="w-5 h-5 text-light-primary shrink-0" />
            <span>
              Your account is currently blocked, so new funding payments are
              disabled.
            </span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-xl bg-success-container text-on-success-container px-4 py-3.5 font-body text-[14px]"
          >
            <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3.5 font-body text-[14px]"
          >
            <AlertCircle className="w-5 h-5 text-light-primary shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Toolbar */}
        <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by contributor name, email, or transaction ID..."
              className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="funding-page-size"
                className="font-label text-[12px] font-semibold text-light-on-surface-variant"
              >
                Rows:
              </label>
              <select
                id="funding-page-size"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={8}>8</option>
                <option value={15}>15</option>
              </select>
            </div>

            <button
              type="button"
              onClick={triggerRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-1.5 font-label text-[13px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            {!isBlocked && (
              <button
                type="button"
                onClick={() => {
                  setSuccessMessage("");
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-[13px] font-semibold hover:bg-light-secondary transition-colors cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Give Fund</span>
              </button>
            )}
          </div>
        </div>

        {/* Tabular Funding Records */}
        <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-md overflow-hidden">
          {loading ? (
            <div className="p-8 space-y-4 animate-pulse">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-14 rounded-xl bg-light-surface-container-low"
                />
              ))}
            </div>
          ) : filteredFundings.length === 0 ? (
            <div className="p-12 text-center max-w-md mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
                No Funding Records Yet
              </h2>
              <p className="mt-1.5 font-body text-[14px] text-light-on-surface-variant">
                {fundings.length === 0
                  ? "Be the first community supporter to fund BloodNest via Stripe."
                  : "No records matched your search query."}
              </p>
              {!isBlocked && (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold hover:bg-light-secondary transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Give Fund Now</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                      <th className="py-3.5 px-6 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        User Name
                      </th>
                      <th className="py-3.5 px-6 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Fund Amount
                      </th>
                      <th className="py-3.5 px-6 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Funding Date
                      </th>
                      <th className="py-3.5 px-6 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Payment Status
                      </th>
                      <th className="py-3.5 px-6 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Transaction ID
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {paginatedFundings.map((item) => (
                      <tr
                        key={item._id}
                        className="hover:bg-light-surface-container-low/50 transition-colors"
                      >
                        <td className="py-4 px-6 align-middle">
                          <div className="font-headline text-[15px] font-bold text-light-on-surface">
                            {item.userName}
                          </div>
                          <div className="font-body text-[13px] text-light-on-surface-variant">
                            {item.userEmail}
                          </div>
                        </td>

                        <td className="py-4 px-6 align-middle">
                          <span className="inline-flex items-center rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-mono text-[14px] font-bold tabular-nums">
                            {formatCurrency(item.amount)}
                          </span>
                        </td>

                        <td className="py-4 px-6 align-middle">
                          <div className="flex items-center gap-2 font-body text-[14px] text-light-on-surface tabular-nums">
                            <Calendar
                              className="w-4 h-4 text-light-primary shrink-0"
                              aria-hidden="true"
                            />
                            <span>{formatDate(item.fundingDate)}</span>
                          </div>
                        </td>

                        <td className="py-4 px-6 align-middle">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold capitalize ${
                              item.paymentStatus === "paid"
                                ? "bg-success-container text-on-success-container"
                                : item.paymentStatus === "pending"
                                  ? "bg-warning-container text-on-warning-container"
                                  : "bg-light-primary-container text-light-on-primary-container"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.paymentStatus === "paid"
                                  ? "bg-success"
                                  : item.paymentStatus === "pending"
                                    ? "bg-warning"
                                    : "bg-light-primary"
                              }`}
                            />
                            <span>{item.paymentStatus || "paid"}</span>
                          </span>
                        </td>

                        <td className="py-4 px-6 align-middle">
                          <span className="font-mono text-[12px] text-light-on-surface-variant">
                            {item.transactionId || "—"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-6 py-4 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Showing{" "}
                  <strong className="text-light-on-surface tabular-nums">
                    {startIndex}–{endIndex}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-light-on-surface tabular-nums">
                    {filteredFundings.length}
                  </strong>{" "}
                  contributions
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 font-label text-[13px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    const active = pageNum === safePage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-9 h-9 rounded-full font-mono text-[13px] font-bold border transition-colors cursor-pointer ${
                          active
                            ? "bg-light-primary text-light-on-primary border-light-primary shadow-xs"
                            : "bg-light-surface text-light-on-surface border-light-outline-variant hover:border-light-primary/40 hover:text-light-primary"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 font-label text-[13px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      <GiveFundModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        userName={userName}
        userEmail={userEmail}
        onSuccess={(newRecord) => {
          setFundings((prev) => {
            const exists = prev.some((f) => f._id === newRecord._id);
            return exists ? prev : [newRecord, ...prev];
          });
          setSuccessMessage(
            `Thank you! Your contribution of ${formatCurrency(newRecord.amount)} was recorded.`
          );
          setCurrentPage(1);
        }}
      />
    </main>
  );
}
