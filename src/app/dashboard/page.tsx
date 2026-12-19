"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Droplet,
  Edit3,
  Eye,
  HeartHandshake,
  LayoutList,
  MapPin,
  PieChart,
  PlusCircle,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

interface DonationRequestItem {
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
  donationStatus: DonationStatus;
  donorInformation?: {
    donorName?: string;
    donorEmail?: string;
  };
  createdAt?: string;
}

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

export default function DashboardHomePage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  if (!user) return null;

  if (user.role === "admin" || user.role === "volunteer") {
    return (
      <AdminVolunteerDashboard
        userName={user.name || "Administrator"}
        userRole={user.role}
        userDistrict={user.district || "Bangladesh"}
      />
    );
  }

  return (
    <DonorDashboard
      userName={user.name || "Donor"}
      userEmail={user.email}
      userDistrict={user.district || "Bangladesh"}
    />
  );
}

function AdminVolunteerDashboard({
  userName,
  userRole,
  userDistrict,
}: {
  userName: string;
  userRole: string;
  userDistrict: string;
}) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    const controller = new AbortController();

    async function loadAdminStats() {
      try {
        const response = await fetch(`${apiUrl}/api/users/dashboard-stats`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Failed to load dashboard statistics."
          );
        }

        setStats(result.data);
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

    void loadAdminStats();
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

  const isAdmin = userRole === "admin";

  return (
    <div className="w-full max-w-7xl mx-auto space-y-7">
      {/* Same Welcome Section as Donor Dashboard */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary p-6 sm:p-8 shadow-lg">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden="true"
        >
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="admin-dashboard-pattern"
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
              fill="url(#admin-dashboard-pattern)"
            />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1 font-label text-[12px] font-semibold capitalize">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Welcome to BloodNest {userRole} Console</span>
            </span>

            <h1 className="font-headline text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] font-extrabold tracking-[-0.5px]">
              Welcome back, {userName}!
            </h1>

            <p className="font-body text-[15px] leading-[24px] text-light-on-primary/90">
              Monitor platform-wide donors, community funding, and emergency
              blood requests across{" "}
              <strong className="text-light-on-primary">{userDistrict}</strong>{" "}
              and all 64 districts from one unified workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAdmin && (
              <Link
                href="/dashboard/all-users"
                className="inline-flex items-center gap-2 rounded-full bg-light-surface text-light-primary px-6 py-3 font-label text-[14px] font-semibold shadow-md hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>Manage All Users</span>
              </Link>
            )}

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
        {/* Card 1: Total Users (Donors) */}
        <article className="h-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <span className="w-13 h-13 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <Users className="w-6.5 h-6.5" aria-hidden="true" />
            </span>
            <span className="inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1 font-label text-[11px] font-semibold text-light-on-surface-variant">
              Registered Network
            </span>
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

        {/* Card 2: Total Funding */}
        <article className="h-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <span className="w-13 h-13 rounded-2xl bg-success-container text-success flex items-center justify-center shrink-0">
              <Wallet className="w-6.5 h-6.5" aria-hidden="true" />
            </span>
            <span className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-3 py-1 font-label text-[11px] font-semibold">
              Stripe Verified
            </span>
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
              Community contributions supporting BloodNest operations
            </p>
          </div>
        </article>

        {/* Card 3: Total Blood Donation Requests */}
        <article className="h-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <span className="w-13 h-13 rounded-2xl bg-warning-container text-warning flex items-center justify-center shrink-0">
              <Droplet className="w-6.5 h-6.5" aria-hidden="true" />
            </span>
            <span className="inline-flex items-center rounded-full bg-warning-container text-on-warning-container px-3 py-1 font-label text-[11px] font-semibold">
              Live Requests
            </span>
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

      {/* Visual Breakdown & Quick Shortcuts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-6 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
                Platform Request Distribution
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Live breakdown of all blood donation requests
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

        <article className="lg:col-span-6 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-5">
          <div>
            <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
              Quick Management Actions
            </h2>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              Jump directly to key BloodNest management tools
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {isAdmin && (
              <Link
                href="/dashboard/all-users"
                className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors flex flex-col justify-between gap-3"
              >
                <span className="w-9 h-9 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center">
                  <Users className="w-4.5 h-4.5" />
                </span>
                <div>
                  <p className="font-headline text-[15px] font-bold text-light-on-surface">
                    All Users
                  </p>
                  <p className="font-body text-[12.5px] text-light-on-surface-variant">
                    Block/unblock &amp; assign roles
                  </p>
                </div>
              </Link>
            )}

            <Link
              href="/dashboard/all-blood-donation-request"
              className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors flex flex-col justify-between gap-3"
            >
              <span className="w-9 h-9 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center">
                <ClipboardList className="w-4.5 h-4.5" />
              </span>
              <div>
                <p className="font-headline text-[15px] font-bold text-light-on-surface">
                  All Blood Requests
                </p>
                <p className="font-body text-[12.5px] text-light-on-surface-variant">
                  Filter, update status &amp; manage
                </p>
              </div>
            </Link>

            <Link
              href="/funding"
              className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors flex flex-col justify-between gap-3"
            >
              <span className="w-9 h-9 rounded-lg bg-success-container text-success flex items-center justify-center">
                <Wallet className="w-4.5 h-4.5" />
              </span>
              <div>
                <p className="font-headline text-[15px] font-bold text-light-on-surface">
                  Funding Records
                </p>
                <p className="font-body text-[12.5px] text-light-on-surface-variant">
                  View Stripe contributions
                </p>
              </div>
            </Link>

            <Link
              href="/dashboard/profile"
              className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 hover:border-light-primary/40 hover:bg-light-surface-container transition-colors flex flex-col justify-between gap-3"
            >
              <span className="w-9 h-9 rounded-lg bg-warning-container text-warning flex items-center justify-center">
                <Activity className="w-4.5 h-4.5" />
              </span>
              <div>
                <p className="font-headline text-[15px] font-bold text-light-on-surface">
                  My Profile
                </p>
                <p className="font-body text-[12.5px] text-light-on-surface-variant">
                  Update personal details
                </p>
              </div>
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}

function DonorDashboard({
  userName,
  userEmail,
  userDistrict,
}: {
  userName: string;
  userEmail: string;
  userDistrict: string;
}) {
  const [requests, setRequests] = useState<DonationRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    if (!userEmail) return;
    const controller = new AbortController();

    async function loadDashboardRequests() {
      try {
        const response = await fetch(`${apiUrl}/api/donation-requests`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Failed to load your donation requests."
          );
        }

        const mine = (result.data as DonationRequestItem[]).filter(
          (item) =>
            item.requesterEmail?.toLowerCase() === userEmail.toLowerCase()
        );
        setRequests(mine);
        setErrorMessage("");
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not load dashboard statistics."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDashboardRequests();
    return () => controller.abort();
  }, [apiUrl, userEmail]);

  const handleStatusUpdate = async (
    id: string,
    newStatus: "done" | "canceled"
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
        throw new Error(result?.message || "Failed to update status.");
      }

      setRequests((prev) =>
        prev.map((item) => (item._id === id ? result.data : item))
      );
      setToastMessage(
        `Request marked as "${getStatusLabel(newStatus)}" successfully.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const recentThree = useMemo(() => requests.slice(0, 3), [requests]);

  const stats = useMemo(() => {
    const counts = {
      total: requests.length,
      pending: 0,
      inprogress: 0,
      done: 0,
      canceled: 0,
    };
    requests.forEach((req) => {
      counts[req.donationStatus] += 1;
    });
    return counts;
  }, [requests]);

  const statusChartSegments = useMemo(() => {
    const total = Math.max(1, stats.total);
    const items = [
      {
        label: "Pending",
        value: stats.pending,
        color: "#B45309",
        bg: "bg-warning",
      },
      {
        label: "In Progress",
        value: stats.inprogress,
        color: "#C62828",
        bg: "bg-light-primary",
      },
      {
        label: "Done",
        value: stats.done,
        color: "#15803D",
        bg: "bg-success",
      },
      {
        label: "Canceled",
        value: stats.canceled,
        color: "#9CA3AF",
        bg: "bg-light-outline",
      },
    ];

    const radius = 52;
    const circumference = 2 * Math.PI * radius;

    return items.reduce<{
      list: Array<
        (typeof items)[number] & { dash: number; offset: number; pct: number }
      >;
      accumulated: number;
    }>(
      (acc, item) => {
        const fraction = stats.total === 0 ? 0 : item.value / total;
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
    ).list;
  }, [stats]);

  const bloodGroupDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    requests.forEach((req) => {
      counts.set(req.bloodGroup, (counts.get(req.bloodGroup) || 0) + 1);
    });
    const groups = ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"];
    const maxCount = Math.max(1, ...groups.map((g) => counts.get(g) || 0));
    return groups.map((group) => {
      const count = counts.get(group) || 0;
      return {
        group,
        count,
        heightPct: Math.round((count / maxCount) * 100),
      };
    });
  }, [requests]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-7">
      {/* Welcome Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary p-6 sm:p-8 shadow-lg">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden="true"
        >
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="donor-dashboard-pattern"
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
              fill="url(#donor-dashboard-pattern)"
            />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1 font-label text-[12px] font-semibold">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Welcome to Your BloodNest Dashboard</span>
            </span>

            <h1 className="font-headline text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] font-extrabold tracking-[-0.5px]">
              Welcome back, {userName}!
            </h1>

            <p className="font-body text-[15px] leading-[24px] text-light-on-primary/90">
              Thank you for being part of our lifesaving network in{" "}
              <strong className="text-light-on-primary">{userDistrict}</strong>.
              Monitor your recent blood requests, respond to patients, and keep
              your donor details current.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/dashboard/create-donation-request"
              className="inline-flex items-center gap-2 rounded-full bg-light-surface text-light-primary px-6 py-3 font-label text-[14px] font-semibold shadow-md hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Create Donation Request</span>
            </Link>

            <Link
              href="/dashboard/my-donation-requests"
              className="inline-flex items-center gap-2 rounded-full bg-transparent border border-light-on-primary/70 text-light-on-primary px-5 py-3 font-label text-[14px] font-semibold hover:bg-light-on-primary/10 transition-colors"
            >
              <LayoutList className="w-4 h-4" aria-hidden="true" />
              <span>View My All Requests</span>
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex items-center gap-4">
          <span className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
            <Activity className="w-6 h-6" aria-hidden="true" />
          </span>
          <div>
            <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
              Total Requests
            </p>
            <p className="font-headline text-[26px] font-bold text-light-on-surface tabular-nums">
              {loading ? "—" : stats.total}
            </p>
          </div>
        </article>

        <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex items-center gap-4">
          <span className="w-12 h-12 rounded-xl bg-warning-container text-warning flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" aria-hidden="true" />
          </span>
          <div>
            <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
              Pending
            </p>
            <p className="font-headline text-[26px] font-bold text-light-on-surface tabular-nums">
              {loading ? "—" : stats.pending}
            </p>
          </div>
        </article>

        <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex items-center gap-4">
          <span className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
            <HeartHandshake className="w-6 h-6" aria-hidden="true" />
          </span>
          <div>
            <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
              In Progress
            </p>
            <p className="font-headline text-[26px] font-bold text-light-on-surface tabular-nums">
              {loading ? "—" : stats.inprogress}
            </p>
          </div>
        </article>

        <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex items-center gap-4">
          <span className="w-12 h-12 rounded-xl bg-success-container text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </span>
          <div>
            <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
              Completed (Done)
            </p>
            <p className="font-headline text-[26px] font-bold text-light-on-surface tabular-nums">
              {loading ? "—" : stats.done}
            </p>
          </div>
        </article>
      </section>

      {/* Charts & Quick Data Visualization */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-5 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
                Request Status Overview
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Distribution across all your donation requests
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
                aria-label="Donation request status chart"
              >
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  fill="none"
                  stroke="#F3F4F6"
                  strokeWidth="16"
                />
                {stats.total > 0 &&
                  statusChartSegments.map((seg) =>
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
                  {stats.total}
                </span>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant mt-1">
                  Requests
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {statusChartSegments.map((seg) => (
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

        <article className="lg:col-span-7 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
                Requests by Blood Group
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Breakdown of blood groups requested from your account
              </p>
            </div>
            <span className="w-9 h-9 rounded-xl bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <BarChart3 className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
          </div>

          <div className="grid grid-cols-8 gap-2 sm:gap-3 items-end h-40 pt-4">
            {bloodGroupDistribution.map((item) => (
              <div
                key={item.group}
                className="flex flex-col items-center justify-end h-full gap-2"
              >
                <span className="font-mono text-[11px] font-bold text-light-on-surface-variant tabular-nums">
                  {item.count}
                </span>
                <div className="w-full max-w-[34px] h-24 rounded-lg bg-light-surface-container-low flex items-end overflow-hidden border border-light-outline-variant/60">
                  <div
                    style={{
                      height: `${item.count === 0 ? 6 : Math.max(16, item.heightPct)}%`,
                    }}
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      item.count > 0
                        ? "bg-gradient-to-t from-brand-red to-soft-red"
                        : "bg-light-outline-variant/40"
                    }`}
                  />
                </div>
                <span className="font-mono text-[12px] font-bold text-light-on-surface">
                  {item.group}
                </span>
              </div>
            ))}
          </div>
        </article>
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

      {/* Recent 3 Donation Requests Table */}
      <section className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-md overflow-hidden">
        <div className="p-6 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
              Recent Donation Requests
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              Showing your latest 3 blood donation requests
            </p>
          </div>

          <Link
            href="/dashboard/my-donation-requests"
            className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-[13.5px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
          >
            <span>View My All Requests</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-xl bg-light-surface-container-low"
              />
            ))}
          </div>
        ) : recentThree.length === 0 ? (
          <div className="p-10 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-3">
              <Droplet className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-[18px] font-bold text-light-on-surface">
              No Donation Requests Yet
            </h3>
            <p className="mt-1.5 font-body text-[14px] text-light-on-surface-variant">
              You haven&apos;t created any blood donation requests yet. Start by
              creating your first request.
            </p>
            <Link
              href="/dashboard/create-donation-request"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold hover:bg-light-secondary transition-colors"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Create Donation Request</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Recipient Name
                  </th>
                  <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Location
                  </th>
                  <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Date &amp; Time
                  </th>
                  <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Blood Group
                  </th>
                  <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Status
                  </th>
                  <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Donor Info
                  </th>
                  <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {recentThree.map((req) => {
                  const isUpdating = updatingId === req._id;
                  return (
                    <tr
                      key={req._id}
                      className="hover:bg-light-surface-container-low/50 transition-colors"
                    >
                      <td className="py-4 px-5 align-middle">
                        <div className="font-headline text-[15px] font-bold text-light-on-surface">
                          {req.recipientName}
                        </div>
                        <div className="font-body text-[13px] text-light-on-surface-variant">
                          {req.hospitalName}
                        </div>
                      </td>

                      <td className="py-4 px-5 align-middle">
                        <div className="flex items-center gap-1.5 font-body text-[14px] text-light-on-surface">
                          <MapPin
                            className="w-3.5 h-3.5 text-light-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {req.recipientDistrict}, {req.recipientUpazila}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-5 align-middle">
                        <div className="flex items-center gap-1.5 font-body text-[14px] text-light-on-surface tabular-nums">
                          <Calendar
                            className="w-3.5 h-3.5 text-light-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span>{formatDate(req.donationDate)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-body text-[12px] text-light-on-surface-variant tabular-nums mt-0.5">
                          <Clock className="w-3 h-3 text-light-primary shrink-0" />
                          <span>{formatTime(req.donationTime)}</span>
                        </div>
                      </td>

                      <td className="py-4 px-5 align-middle">
                        <span className="inline-flex items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-1 font-mono text-[13px] font-bold">
                          {req.bloodGroup}
                        </span>
                      </td>

                      <td className="py-4 px-5 align-middle">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold ${getStatusBadgeClass(
                            req.donationStatus
                          )}`}
                        >
                          <span>{getStatusLabel(req.donationStatus)}</span>
                        </span>
                      </td>

                      <td className="py-4 px-5 align-middle">
                        {req.donorInformation?.donorName ||
                        req.donorInformation?.donorEmail ? (
                          <div>
                            <p className="font-headline text-[13px] font-semibold text-light-on-surface">
                              {req.donorInformation.donorName || "Donor"}
                            </p>
                            <p className="font-body text-[12px] text-light-on-surface-variant">
                              {req.donorInformation.donorEmail}
                            </p>
                          </div>
                        ) : (
                          <span className="font-body text-[13px] text-light-outline">
                            —
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5 align-middle">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {req.donationStatus === "inprogress" && (
                            <>
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  handleStatusUpdate(req._id, "done")
                                }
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

                          <Link
                            href={`/donation-requests/${req._id}`}
                            className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-[12px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </Link>

                          <Link
                            href="/dashboard/my-donation-requests"
                            className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-[12px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Manage</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
