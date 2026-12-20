"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ClipboardList,
  Droplet,
  PieChart,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

interface AdminStats {
  totalDonors: number;
  totalUsers: number;
  totalFunding: number;
  totalDonationRequests: number;
  statusCounts: {
    pending: number;
    inprogress: number;
    done: number;
    canceled: number;
  };
}

interface RecentRequestSummary {
  _id: string;
  recipientName: string;
  requesterName: string;
  recipientDistrict: string;
  bloodGroup: string;
  donationStatus: DonationStatus;
}

interface AdminDashboardProps {
  userName: string;
  userDistrict: string;
}

function getStatusBadgeClass(status: DonationStatus): string {
  switch (status) {
    case "pending":
      return "bg-warning-container text-on-warning-container";
    case "inprogress":
      return "bg-light-primary-container text-light-on-primary-container";
    case "done":
      return "bg-success-container text-on-success-container";
    case "canceled":
      return "bg-light-outline-variant/60 text-light-on-surface-variant";
  }
}

function getStatusLabel(status: DonationStatus): string {
  if (status === "inprogress") return "In Progress";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function AdminDashboardView({
  userName,
  userDistrict,
}: AdminDashboardProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentRequests, setRecentRequests] = useState<RecentRequestSummary[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    const controller = new AbortController();

    async function loadAdminConsole() {
      try {
        const [statsRes, reqRes] = await Promise.all([
          fetch(`${apiUrl}/api/users/dashboard-stats`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${apiUrl}/api/donation-requests`, {
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);

        const statsJson = await statsRes.json();
        const reqJson = await reqRes.json();

        if (!statsRes.ok || !statsJson?.success) {
          throw new Error(
            statsJson?.message || "Failed to load admin statistics."
          );
        }

        setStats(statsJson.data);
        if (reqRes.ok && reqJson?.success && Array.isArray(reqJson.data)) {
          setRecentRequests(reqJson.data.slice(0, 4));
        }
        setErrorMessage("");
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not load platform statistics."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadAdminConsole();
    return () => controller.abort();
  }, [apiUrl]);

  const statusBreakdown = useMemo(() => {
    const counts = stats?.statusCounts || {
      pending: 0,
      inprogress: 0,
      done: 0,
      canceled: 0,
    };
    const total = Math.max(
      1,
      counts.pending + counts.inprogress + counts.done + counts.canceled
    );

    const items = [
      {
        label: "Pending",
        value: counts.pending,
        color: "#B45309",
        bg: "bg-warning",
      },
      {
        label: "In Progress",
        value: counts.inprogress,
        color: "#C62828",
        bg: "bg-light-primary",
      },
      {
        label: "Done",
        value: counts.done,
        color: "#15803D",
        bg: "bg-success",
      },
      {
        label: "Canceled",
        value: counts.canceled,
        color: "#9CA3AF",
        bg: "bg-light-outline",
      },
    ];

    const rawTotal =
      counts.pending + counts.inprogress + counts.done + counts.canceled;
    const radius = 52;
    const circumference = 2 * Math.PI * radius;

    return {
      rawTotal,
      segments: items.reduce<{
        list: Array<
          (typeof items)[number] & { dash: number; offset: number; pct: number }
        >;
        accumulated: number;
      }>(
        (acc, item) => {
          const fraction = rawTotal === 0 ? 0 : item.value / total;
          const dash = fraction * circumference;
          const offset = -acc.accumulated;
          acc.list.push({
            ...item,
            dash,
            offset,
            pct: Math.round(fraction * 100),
          });
          acc.accumulated += dash;
          return acc;
        },
        { list: [], accumulated: 0 }
      ).list,
    };
  }, [stats]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-7">
      {/* Executive Crimson Welcome Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary p-6 sm:p-8 shadow-lg">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden="true"
        >
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="admin-console-pattern"
                width="84"
                height="84"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M22 12C22 12 12 23 12 30C12 35.5 16.5 40 22 40C27.5 40 32 35.5 32 30C32 23 22 12 22 12Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M64 68C64 68 54 61.5 54 55C54 51.5 56.7 49 60 49C62 49 63.4 50 64 51.5C64.6 50 66 49 68 49C71.3 49 74 51.5 74 55C74 61.5 64 68 64 68Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </pattern>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="url(#admin-console-pattern)"
            />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1 font-label text-[12px] font-semibold">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Executive Admin Governance Console</span>
            </span>

            <h1 className="font-headline text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] font-extrabold tracking-[-0.5px]">
              Welcome back, {userName}!
            </h1>

            <p className="font-body text-[15px] leading-[24px] text-light-on-primary/90">
              Full platform oversight from{" "}
              <strong className="text-light-on-primary">{userDistrict}</strong>{" "}
              — manage user accounts, assign volunteer &amp; admin roles, audit
              Stripe funding, and oversee every blood donation request.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/dashboard/all-users"
              className="inline-flex items-center gap-2 rounded-full bg-light-surface text-light-primary px-6 py-3 font-label text-[14px] font-semibold shadow-md hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Manage All Users</span>
            </Link>

            <Link
              href="/dashboard/all-blood-donation-request"
              className="inline-flex items-center gap-2 rounded-full bg-transparent border border-light-on-primary/70 text-light-on-primary px-5 py-3 font-label text-[14px] font-semibold hover:bg-light-on-primary/10 transition-colors"
            >
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
              <span>All Donation Requests</span>
            </Link>
          </div>
        </div>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
        >
          <AlertCircle className="w-5 h-5 text-light-primary shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 3 Featured Statistics Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <article className="h-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <span className="w-13 h-13 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <Users className="w-6.5 h-6.5" aria-hidden="true" />
            </span>
            <Link
              href="/dashboard/all-users"
              className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1 font-label text-[11px] font-semibold text-light-on-surface-variant hover:text-light-primary"
            >
              <span>Manage</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div>
            <p className="font-headline text-[34px] leading-[40px] font-extrabold text-light-on-surface tabular-nums">
              {loading ? "—" : stats?.totalDonors ?? 0}
            </p>
            <h2 className="mt-1 font-headline text-[16px] font-bold text-light-on-surface">
              Total Users (Donors)
            </h2>
            <p className="mt-0.5 font-body text-[13px] text-light-on-surface-variant">
              {loading
                ? "Loading accounts..."
                : `${stats?.totalUsers ?? 0} total accounts across all roles`}
            </p>
          </div>
        </article>

        <article className="h-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <span className="w-13 h-13 rounded-2xl bg-success-container text-success flex items-center justify-center shrink-0">
              <Wallet className="w-6.5 h-6.5" aria-hidden="true" />
            </span>
            <Link
              href="/funding"
              className="inline-flex items-center gap-1 rounded-full bg-success-container text-on-success-container px-3 py-1 font-label text-[11px] font-semibold hover:opacity-90"
            >
              <span>Stripe Ledger</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div>
            <p className="font-headline text-[34px] leading-[40px] font-extrabold text-light-on-surface tabular-nums">
              {loading
                ? "—"
                : `$${Number(stats?.totalFunding ?? 0).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </p>
            <h2 className="mt-1 font-headline text-[16px] font-bold text-light-on-surface">
              Total Funding
            </h2>
            <p className="mt-0.5 font-body text-[13px] text-light-on-surface-variant">
              Verified Stripe community contributions
            </p>
          </div>
        </article>

        <article className="h-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <span className="w-13 h-13 rounded-2xl bg-warning-container text-warning flex items-center justify-center shrink-0">
              <Droplet className="w-6.5 h-6.5" aria-hidden="true" />
            </span>
            <Link
              href="/dashboard/all-blood-donation-request"
              className="inline-flex items-center gap-1 rounded-full bg-warning-container text-on-warning-container px-3 py-1 font-label text-[11px] font-semibold hover:opacity-90"
            >
              <span>All Requests</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div>
            <p className="font-headline text-[34px] leading-[40px] font-extrabold text-light-on-surface tabular-nums">
              {loading ? "—" : stats?.totalDonationRequests ?? 0}
            </p>
            <h2 className="mt-1 font-headline text-[16px] font-bold text-light-on-surface">
              Total Blood Donation Requests
            </h2>
            <p className="mt-0.5 font-body text-[13px] text-light-on-surface-variant">
              {loading
                ? "Loading request stats..."
                : `${stats?.statusCounts.pending ?? 0} pending • ${
                    stats?.statusCounts.done ?? 0
                  } completed`}
            </p>
          </div>
        </article>
      </section>

      {/* 3-Column Governance & Analytics Suite (5 / 4 / 3 Split) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Donut Chart (5 cols) */}
        <article className="lg:col-span-5 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
                Platform Request Distribution
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Live breakdown across all statuses
              </p>
            </div>
            <span className="w-9 h-9 rounded-xl bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <PieChart className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 shrink-0">
              <svg
                viewBox="0 0 140 140"
                className="w-full h-full -rotate-90"
                aria-label="Platform donation request status chart"
              >
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  fill="none"
                  stroke="#F3F4F6"
                  strokeWidth="16"
                />
                {statusBreakdown.rawTotal > 0 &&
                  statusBreakdown.segments.map((seg) =>
                    seg.dash > 0 ? (
                      <circle
                        key={seg.label}
                        cx="70"
                        cy="70"
                        r="52"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={`${seg.dash} ${2 * Math.PI * 52}`}
                        strokeDashoffset={seg.offset}
                        strokeLinecap="butt"
                      />
                    ) : null
                  )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-headline text-[24px] font-extrabold text-light-on-surface tabular-nums leading-none">
                  {statusBreakdown.rawTotal}
                </span>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant mt-1">
                  Total
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {statusBreakdown.segments.map((seg) => (
                <div
                  key={seg.label}
                  className="flex items-center justify-between text-[13px]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${seg.bg}`}
                      aria-hidden="true"
                    />
                    <span className="font-body text-light-on-surface">
                      {seg.label}
                    </span>
                  </div>
                  <div className="font-mono font-bold text-light-on-surface tabular-nums">
                    {seg.value}{" "}
                    <span className="text-[11px] font-normal text-light-on-surface-variant">
                      ({seg.pct}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Recent Platform Activity Feed (4 cols) */}
        <article className="lg:col-span-4 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
                Latest Platform Requests
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Recent requests submitted by users
              </p>
            </div>
            <Link
              href="/dashboard/all-blood-donation-request"
              className="font-label text-[12px] font-semibold text-light-primary hover:underline"
            >
              See All
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-light-surface-container-low"
                />
              ))}
            </div>
          ) : recentRequests.length === 0 ? (
            <p className="font-body text-[13.5px] text-light-on-surface-variant py-6 text-center">
              No donation requests recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentRequests.map((req) => (
                <Link
                  key={req._id}
                  href={`/donation-requests/${req._id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-low/70 px-3.5 py-2.5 hover:border-light-primary/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-primary-container text-light-on-primary-container font-mono text-[12px] font-bold shrink-0">
                      {req.bloodGroup}
                    </span>
                    <div className="min-w-0">
                      <p className="font-headline text-[13.5px] font-bold text-light-on-surface truncate">
                        {req.recipientName}
                      </p>
                      <p className="font-body text-[11.5px] text-light-on-surface-variant truncate">
                        {req.recipientDistrict} • by {req.requesterName}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-label text-[11px] font-semibold shrink-0 ${getStatusBadgeClass(
                      req.donationStatus
                    )}`}
                  >
                    {getStatusLabel(req.donationStatus)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </article>

        {/* Admin Governance Matrix (3 cols) */}
        <article className="lg:col-span-3 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-light-primary" />
            <h2 className="font-headline text-[17px] font-bold text-light-on-surface">
              Governance Hub
            </h2>
          </div>

          <div className="space-y-2.5 flex-1 flex flex-col justify-center">
            <Link
              href="/dashboard/all-users"
              className="flex items-center justify-between rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-3 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <UserCog className="w-4 h-4 text-light-primary" />
                <span className="font-label text-[13.5px] font-semibold text-light-on-surface">
                  All Users
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-light-on-surface-variant" />
            </Link>

            <Link
              href="/dashboard/all-blood-donation-request"
              className="flex items-center justify-between rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-3 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-4 h-4 text-light-primary" />
                <span className="font-label text-[13.5px] font-semibold text-light-on-surface">
                  All Requests
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-light-on-surface-variant" />
            </Link>

            <Link
              href="/funding"
              className="flex items-center justify-between rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-3 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Wallet className="w-4 h-4 text-success" />
                <span className="font-label text-[13.5px] font-semibold text-light-on-surface">
                  Funding
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-light-on-surface-variant" />
            </Link>

            <Link
              href="/dashboard/profile"
              className="flex items-center justify-between rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-3 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Activity className="w-4 h-4 text-warning" />
                <span className="font-label text-[13.5px] font-semibold text-light-on-surface">
                  My Profile
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-light-on-surface-variant" />
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
