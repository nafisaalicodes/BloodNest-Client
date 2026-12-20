"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Droplet,
  Filter,
  MapPin,
  Radio,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";
type StatusFilter = "all" | DonationStatus;

interface PlatformStats {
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

interface DonationRequestItem {
  _id: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  donationStatus: DonationStatus;
}

interface VolunteerDashboardProps {
  userName: string;
  userDistrict: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-US", {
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

export default function VolunteerDashboardView({
  userName,
  userDistrict,
}: VolunteerDashboardProps) {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [requests, setRequests] = useState<DonationRequestItem[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    const controller = new AbortController();

    async function loadVolunteerWorkspace() {
      try {
        const [statsRes, requestsRes] = await Promise.all([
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
        const requestsJson = await requestsRes.json();

        if (statsRes.ok && statsJson?.success) {
          setStats(statsJson.data);
        }
        if (requestsRes.ok && requestsJson?.success) {
          setRequests(
            Array.isArray(requestsJson.data) ? requestsJson.data : []
          );
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not load volunteer coordination data."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingStats(false);
          setLoadingRequests(false);
        }
      }
    }

    void loadVolunteerWorkspace();
    return () => controller.abort();
  }, [apiUrl]);

  const handleStatusUpdate = async (
    id: string,
    newStatus: DonationStatus
  ) => {
    setUpdatingId(id);
    setErrorMessage("");
    setToastMessage("");

    try {
      const response = await fetch(
        `${apiUrl}/api/donation-requests/${id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ donationStatus: newStatus }),
        }
      );
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update request status.");
      }

      setRequests((prev) =>
        prev.map((item) => (item._id === id ? result.data : item))
      );
      setToastMessage(
        `Status updated to "${getStatusLabel(newStatus)}" successfully.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const liveCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: requests.length,
      pending: 0,
      inprogress: 0,
      done: 0,
      canceled: 0,
    };
    requests.forEach((req) => {
      if (counts[req.donationStatus] !== undefined) {
        counts[req.donationStatus] += 1;
      }
    });
    return counts;
  }, [requests]);

  const queuePreview = useMemo(() => {
    return requests
      .filter((r) => statusFilter === "all" || r.donationStatus === statusFilter)
      .slice(0, 6);
  }, [requests, statusFilter]);

  const totalForMeters = Math.max(1, liveCounts.all);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Top Operational Ink-Navy Dispatch Banner (Distinct from Donor & Admin) */}
      <section className="rounded-2xl bg-ink-navy text-light-on-primary p-6 sm:p-7 shadow-lg border border-ink-navy">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-red text-light-on-primary px-3.5 py-1 font-label text-[12px] font-semibold">
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Volunteer Dispatch Desk</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-on-primary/10 px-3 py-1 font-label text-[12px] text-light-on-primary/90">
                <ShieldCheck className="w-3.5 h-3.5 text-soft-red" />
                <span>View &amp; Status Coordination Only</span>
              </span>
            </div>

            <h1 className="font-headline text-[26px] leading-[34px] sm:text-[32px] sm:leading-[40px] font-extrabold tracking-[-0.5px]">
              Welcome back, {userName}!
            </h1>

            <p className="font-body text-[14.5px] leading-[22px] text-light-outline">
              Coordinating live blood requests across{" "}
              <strong className="text-light-on-primary">{userDistrict}</strong>{" "}
              and nationwide hospitals. Filter requests by status and keep
              progress updated in real time.
            </p>
          </div>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="self-start lg:self-auto inline-flex items-center gap-2 rounded-full bg-brand-red text-light-on-primary px-6 py-3 font-label text-[14px] font-semibold shadow-md hover:bg-soft-red transition-colors shrink-0"
          >
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            <span>Open Full Request Queue</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-success-container text-on-success-container px-4 py-3 font-body text-[14px]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage("")}
            className="p-1 hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
        >
          <AlertCircle className="w-5 h-5 text-light-primary shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 4 / 8 Asymmetric Coordination Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Vertical Rail: 3 Required Stats + Progress Meters + Permission Notice */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Stat Card 1: Total Users (Donors) */}
          <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Total Users (Donors)
              </p>
              <p className="font-headline text-[26px] font-extrabold text-light-on-surface tabular-nums">
                {loadingStats ? "—" : stats?.totalDonors ?? 0}
              </p>
            </div>
          </article>

          {/* Stat Card 2: Total Funding */}
          <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-success-container text-success flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Total Funding
              </p>
              <p className="font-headline text-[26px] font-extrabold text-light-on-surface tabular-nums">
                {loadingStats
                  ? "—"
                  : `$${Number(stats?.totalFunding ?? 0).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`}
              </p>
            </div>
          </article>

          {/* Stat Card 3: Total Blood Donation Requests */}
          <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-warning-container text-warning flex items-center justify-center shrink-0">
              <Droplet className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Total Blood Donation Requests
              </p>
              <p className="font-headline text-[26px] font-extrabold text-light-on-surface tabular-nums">
                {loadingStats ? "—" : stats?.totalDonationRequests ?? liveCounts.all}
              </p>
            </div>
          </article>

          {/* Linear Progress Breakdown (Instead of Donut) */}
          <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm space-y-4">
            <h2 className="font-headline text-[16px] font-bold text-light-on-surface">
              Request Pipeline Progress
            </h2>

            <div className="space-y-3">
              {[
                {
                  label: "Pending",
                  value: liveCounts.pending,
                  bar: "bg-warning",
                },
                {
                  label: "In Progress",
                  value: liveCounts.inprogress,
                  bar: "bg-light-primary",
                },
                {
                  label: "Completed (Done)",
                  value: liveCounts.done,
                  bar: "bg-success",
                },
                {
                  label: "Canceled",
                  value: liveCounts.canceled,
                  bar: "bg-light-outline",
                },
              ].map((row) => {
                const pct = Math.round((row.value / totalForMeters) * 100);
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-body text-light-on-surface-variant">
                        {row.label}
                      </span>
                      <span className="font-mono font-bold text-light-on-surface tabular-nums">
                        {row.value} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-light-surface-container-low overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full ${row.bar} transition-all duration-300`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Volunteer Scope Card */}
          <div className="rounded-2xl border border-warning/30 bg-warning-container/40 p-5 space-y-1.5">
            <p className="font-headline text-[14px] font-bold text-on-warning-container">
              Volunteer Role Scope
            </p>
            <p className="font-body text-[13px] leading-[19px] text-on-warning-container/90">
              You can monitor all blood donation requests with filtering and
              update donation statuses. User management, request editing, and
              deletion remain restricted to Admins.
            </p>
          </div>
        </aside>

        {/* Right Main Workbench: Live Triage Queue with Status Filter & Status Update */}
        <article className="lg:col-span-8 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm overflow-hidden">
          <div className="p-6 border-b border-light-outline-variant space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
                  Live Donation Coordination Queue
                </h2>
                <p className="font-body text-[13.5px] text-light-on-surface-variant">
                  Filter by status and update request progress directly
                </p>
              </div>

              <Link
                href="/dashboard/all-blood-donation-request"
                className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border border-light-primary text-light-primary px-4 py-2 font-label text-[13px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                <span>View All &amp; Paginate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant">
              <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-on-surface-variant mr-1">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
              </span>
              {(
                [
                  { key: "all", label: "All" },
                  { key: "pending", label: "Pending" },
                  { key: "inprogress", label: "In Progress" },
                  { key: "done", label: "Done" },
                  { key: "canceled", label: "Canceled" },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-ink-navy text-light-on-primary border-ink-navy"
                        : "bg-light-surface text-light-on-surface-variant border-light-outline-variant hover:border-light-primary/40 hover:text-light-primary"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[11px] opacity-85">
                      {liveCounts[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {loadingRequests ? (
            <div className="p-6 space-y-3 animate-pulse">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-xl bg-light-surface-container-low"
                />
              ))}
            </div>
          ) : queuePreview.length === 0 ? (
            <div className="p-10 text-center max-w-md mx-auto">
              <Droplet className="w-8 h-8 text-light-primary mx-auto mb-2" />
              <p className="font-headline text-[17px] font-bold text-light-on-surface">
                No Requests in This Filter
              </p>
              <p className="mt-1 font-body text-[13.5px] text-light-on-surface-variant">
                Switch status filters above or open the full queue to browse
                all records.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant">
              {queuePreview.map((req) => {
                const isUpdating = updatingId === req._id;
                return (
                  <div
                    key={req._id}
                    className="p-5 hover:bg-light-surface-container-low/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-light-primary-container text-light-on-primary-container font-mono text-[15px] font-extrabold shrink-0">
                        {req.bloodGroup}
                      </span>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-headline text-[16px] font-bold text-light-on-surface truncate">
                            {req.recipientName}
                          </h3>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-label text-[11px] font-semibold ${getStatusBadgeClass(
                              req.donationStatus
                            )}`}
                          >
                            {getStatusLabel(req.donationStatus)}
                          </span>
                        </div>

                        <p className="font-body text-[13px] text-light-on-surface-variant truncate">
                          {req.hospitalName} • Requested by {req.requesterName}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-[12.5px] text-light-on-surface-variant">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-light-primary" />
                            {req.recipientDistrict}, {req.recipientUpazila}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="w-3.5 h-3.5 text-light-primary" />
                            {formatDate(req.donationDate)}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-light-primary" />
                            {formatTime(req.donationTime)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status-Only Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 sm:justify-end">
                      {req.donationStatus === "inprogress" && (
                        <>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStatusUpdate(req._id, "done")}
                            className="inline-flex items-center gap-1 rounded-full bg-success text-on-success px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Done</span>
                          </button>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handleStatusUpdate(req._id, "canceled")
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer hover:bg-light-secondary disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </>
                      )}

                      <select
                        aria-label={`Update status for ${req.recipientName}`}
                        value={req.donationStatus}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleStatusUpdate(
                            req._id,
                            e.target.value as DonationStatus
                          )
                        }
                        className="rounded-xl border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-[12.5px] font-semibold text-light-on-surface focus:border-light-primary focus:outline-none disabled:opacity-50"
                      >
                        <option value="pending">pending</option>
                        <option value="inprogress">inprogress</option>
                        <option value="done">done</option>
                        <option value="canceled">canceled</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
