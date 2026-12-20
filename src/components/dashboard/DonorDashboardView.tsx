"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Droplet,
  Edit3,
  Eye,
  HeartHandshake,
  LayoutList,
  MapPin,
  PlusCircle,
  Search,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth-fetch";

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

interface DonorDashboardProps {
  userName: string;
  userEmail: string;
  userDistrict: string;
  userUpazila?: string;
  userBloodGroup?: string;
  userStatus?: string;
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

export default function DonorDashboardView({
  userName,
  userEmail,
  userDistrict,
  userUpazila,
  userBloodGroup,
  userStatus,
}: DonorDashboardProps) {
  const [requests, setRequests] = useState<DonationRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingRequest, setDeletingRequest] =
    useState<DonationRequestItem | null>(null);
  const [deleting, setDeleting] = useState(false);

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
      const response = await authFetch(
        `${apiUrl}/api/donation-requests/${id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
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

  const handleConfirmDelete = async () => {
    if (!deletingRequest) return;
    setDeleting(true);
    setErrorMessage("");
    setToastMessage("");

    try {
      const response = await authFetch(
        `${apiUrl}/api/donation-requests/${deletingRequest._id}`,
        { method: "DELETE" }
      );
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to delete request.");
      }

      setRequests((prev) =>
        prev.filter((item) => item._id !== deletingRequest._id)
      );
      setDeletingRequest(null);
      setToastMessage("Donation request deleted successfully.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not delete request."
      );
      setDeletingRequest(null);
    } finally {
      setDeleting(false);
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

  const completionRate =
    stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Row 1: Editorial Light Welcome Hero + Personal Donor Pass Card (8 / 4 Split) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Light Editorial Welcome & Inline Stat Strip */}
        <div className="lg:col-span-8 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6 relative overflow-hidden">
          <div
            className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-red via-soft-red to-light-primary-container"
            aria-hidden="true"
          />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold">
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Personal Donor Hub</span>
              </span>

              <span className="font-body text-[13px] text-light-on-surface-variant flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-light-primary" />
                <span>
                  {userDistrict}
                  {userUpazila ? `, ${userUpazila}` : ""}
                </span>
              </span>
            </div>

            <div>
              <h1 className="font-headline text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] font-extrabold tracking-[-0.6px] text-light-on-surface">
                Welcome back, <span className="text-light-primary">{userName}</span>!
              </h1>
              <p className="mt-2 font-body text-[15px] leading-[24px] text-light-on-surface-variant max-w-2xl">
                Your kindness builds hope. Create new blood donation requests,
                monitor active donor responses, and review your recent requests
                below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Create Donation Request</span>
              </Link>

              <Link
                href="/dashboard/my-donation-requests"
                className="inline-flex items-center gap-2 rounded-full border border-light-primary bg-light-surface text-light-primary px-5 py-2.5 font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                <LayoutList className="w-4 h-4" aria-hidden="true" />
                <span>View My All Requests</span>
              </Link>
            </div>
          </div>

          {/* Inline 4-Metric Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-light-outline-variant">
            <div className="rounded-xl bg-light-surface-container-low px-4 py-3">
              <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Total Requests
              </p>
              <p className="mt-0.5 font-headline text-[24px] font-extrabold text-light-on-surface tabular-nums">
                {loading ? "—" : stats.total}
              </p>
            </div>
            <div className="rounded-xl bg-warning-container/60 px-4 py-3">
              <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-on-warning-container">
                Pending
              </p>
              <p className="mt-0.5 font-headline text-[24px] font-extrabold text-on-warning-container tabular-nums">
                {loading ? "—" : stats.pending}
              </p>
            </div>
            <div className="rounded-xl bg-light-primary-container/65 px-4 py-3">
              <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-primary-container">
                In Progress
              </p>
              <p className="mt-0.5 font-headline text-[24px] font-extrabold text-light-on-primary-container tabular-nums">
                {loading ? "—" : stats.inprogress}
              </p>
            </div>
            <div className="rounded-xl bg-success-container/70 px-4 py-3">
              <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-on-success-container">
                Done
              </p>
              <p className="mt-0.5 font-headline text-[24px] font-extrabold text-on-success-container tabular-nums">
                {loading ? "—" : stats.done}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Donor Readiness & Blood Card */}
        <aside className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary p-6 shadow-md flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-on-primary/80">
                Donor Card
              </p>
              <h2 className="mt-1 font-headline text-[20px] font-bold">
                Readiness Summary
              </h2>
            </div>
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-light-surface text-light-primary font-mono text-[20px] font-extrabold shadow-md shrink-0">
              {userBloodGroup || "O+"}
            </span>
          </div>

          <div className="rounded-xl bg-light-on-primary/10 border border-light-on-primary/20 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-light-on-primary/85">Account Status</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface/95 text-on-success-container px-2.5 py-0.5 font-label text-[11px] font-semibold capitalize">
                <UserCheck className="w-3 h-3 text-success" />
                <span>{userStatus || "active"}</span>
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-light-on-primary/85">Completion Rate</span>
              <span className="font-mono font-bold tabular-nums">
                {completionRate}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-light-on-primary/20 overflow-hidden">
              <div
                style={{ width: `${completionRate}%` }}
                className="h-full rounded-full bg-light-surface transition-all duration-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center justify-center rounded-full bg-light-surface text-light-primary px-4 py-2.5 font-label text-[13px] font-semibold hover:bg-light-surface-container-low transition-colors"
            >
              Edit Profile
            </Link>
            <Link
              href="/search"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-light-on-primary/60 text-light-on-primary px-4 py-2.5 font-label text-[13px] font-semibold hover:bg-light-on-primary/10 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Find Donors</span>
            </Link>
          </div>
        </aside>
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

      {/* Row 2: Recent 3 Requests Table (hidden when user has 0 requests) + Personal Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {(loading || recentThree.length > 0) && (
          <article className="xl:col-span-8 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm overflow-hidden">
            <div className="p-6 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
                  Recent 3 Donation Requests
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  Your latest requests and active donor responses
                </p>
              </div>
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
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                      <th className="py-3.5 px-4 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Recipient
                      </th>
                      <th className="py-3.5 px-4 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Location
                      </th>
                      <th className="py-3.5 px-4 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Date &amp; Time
                      </th>
                      <th className="py-3.5 px-4 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Group
                      </th>
                      <th className="py-3.5 px-4 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Status
                      </th>
                      <th className="py-3.5 px-4 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Donor Info
                      </th>
                      <th className="py-3.5 px-4 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant text-right">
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
                          <td className="py-4 px-4 align-middle">
                            <div className="font-headline text-[14.5px] font-bold text-light-on-surface">
                              {req.recipientName}
                            </div>
                            <div className="font-body text-[12.5px] text-light-on-surface-variant">
                              {req.hospitalName}
                            </div>
                          </td>

                          <td className="py-4 px-4 align-middle">
                            <div className="font-body text-[13.5px] text-light-on-surface">
                              {req.recipientDistrict}
                            </div>
                            <div className="font-body text-[12px] text-light-on-surface-variant">
                              {req.recipientUpazila}
                            </div>
                          </td>

                          <td className="py-4 px-4 align-middle">
                            <div className="font-body text-[13.5px] text-light-on-surface tabular-nums">
                              {formatDate(req.donationDate)}
                            </div>
                            <div className="flex items-center gap-1 font-body text-[12px] text-light-on-surface-variant tabular-nums mt-0.5">
                              <Clock className="w-3 h-3 text-light-primary shrink-0" />
                              <span>{formatTime(req.donationTime)}</span>
                            </div>
                          </td>

                          <td className="py-4 px-4 align-middle">
                            <span className="inline-flex items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container px-2.5 py-1 font-mono text-[12.5px] font-bold">
                              {req.bloodGroup}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-middle">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-1 font-label text-[11.5px] font-semibold ${getStatusBadgeClass(
                                req.donationStatus
                              )}`}
                            >
                              {getStatusLabel(req.donationStatus)}
                            </span>
                          </td>

                          <td className="py-4 px-4 align-middle">
                            {req.donationStatus === "inprogress" &&
                            (req.donorInformation?.donorName ||
                              req.donorInformation?.donorEmail) ? (
                              <div>
                                <p className="font-headline text-[12.5px] font-semibold text-light-on-surface">
                                  {req.donorInformation.donorName || "Donor"}
                                </p>
                                <p className="font-body text-[11.5px] text-light-on-surface-variant">
                                  {req.donorInformation.donorEmail}
                                </p>
                              </div>
                            ) : (
                              <span className="font-body text-[13px] text-light-outline">
                                —
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-4 align-middle">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {req.donationStatus === "inprogress" && (
                                <>
                                  <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() =>
                                      handleStatusUpdate(req._id, "done")
                                    }
                                    className="inline-flex items-center gap-1 rounded-full bg-success text-on-success px-2.5 py-1 font-label text-[11.5px] font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Done</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() =>
                                      handleStatusUpdate(req._id, "canceled")
                                    }
                                    className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-2.5 py-1 font-label text-[11.5px] font-semibold cursor-pointer hover:bg-light-secondary disabled:opacity-50"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Cancel</span>
                                  </button>
                                </>
                              )}

                              <Link
                                href={`/donation-requests/${req._id}`}
                                className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-2.5 py-1 font-label text-[11.5px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View</span>
                              </Link>

                              <Link
                                href={`/dashboard/edit-donation-request/${req._id}`}
                                className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-2.5 py-1 font-label text-[11.5px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit</span>
                              </Link>

                              <button
                                type="button"
                                onClick={() => setDeletingRequest(req)}
                                className="inline-flex items-center gap-1 rounded-full border border-light-primary/30 bg-light-primary-container/50 px-2.5 py-1 font-label text-[11.5px] font-semibold text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* View all requests — placed below the recent requests table */}
            {!loading && recentThree.length > 0 && (
              <div className="p-5 border-t border-light-outline-variant flex justify-center sm:justify-end">
                <Link
                  href="/dashboard/my-donation-requests"
                  className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-[13.5px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
                >
                  <span>View My All Requests</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </article>
        )}

        {/* Right Analytics Rail: Blood Group Bars + Quick Activity */}
        <aside
          className={`${
            loading || recentThree.length > 0
              ? "xl:col-span-4"
              : "xl:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6"
          } space-y-6`}
        >
          <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-[17px] font-bold text-light-on-surface">
                  Requested Blood Groups
                </h2>
                <p className="font-body text-[12.5px] text-light-on-surface-variant">
                  Your blood group request activity
                </p>
              </div>
              <span className="w-9 h-9 rounded-xl bg-light-surface-container-low text-light-primary flex items-center justify-center">
                <BarChart3 className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
            </div>

            <div className="grid grid-cols-8 gap-1.5 items-end h-36 pt-3">
              {bloodGroupDistribution.map((item) => (
                <div
                  key={item.group}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="font-mono text-[10.5px] font-bold text-light-on-surface-variant tabular-nums">
                    {item.count}
                  </span>
                  <div className="w-full max-w-[26px] h-20 rounded-md bg-light-surface-container-low flex items-end overflow-hidden border border-light-outline-variant/60">
                    <div
                      style={{
                        height: `${item.count === 0 ? 8 : Math.max(18, item.heightPct)}%`,
                      }}
                      className={`w-full rounded-t-sm transition-all duration-300 ${
                        item.count > 0
                          ? "bg-gradient-to-t from-brand-red to-soft-red"
                          : "bg-light-outline-variant/40"
                      }`}
                    />
                  </div>
                  <span className="font-mono text-[11px] font-bold text-light-on-surface">
                    {item.group}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-success-container text-success flex items-center justify-center">
                <Activity className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-headline text-[16px] font-bold text-light-on-surface">
                  Help Other Patients
                </h2>
                <p className="font-body text-[12.5px] text-light-on-surface-variant">
                  Browse pending hospital needs nearby
                </p>
              </div>
            </div>

            <Link
              href="/donation-requests"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-light-primary text-light-primary px-5 py-2.5 font-label text-[13.5px] font-semibold hover:bg-light-surface-container-low transition-colors"
            >
              <span>Browse Pending Requests</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </article>
        </aside>
      </section>

      {/* Delete Confirmation Modal */}
      {deletingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-navy/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donor-delete-request-title"
        >
          <div className="max-w-md w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-2xl space-y-5">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="donor-delete-request-title"
                  className="font-headline text-[20px] font-bold text-light-on-surface"
                >
                  Delete Donation Request?
                </h2>
                <p className="mt-1 font-body text-[14px] text-light-on-surface-variant">
                  Are you sure you want to delete the blood request for{" "}
                  <strong className="text-light-on-surface">
                    {deletingRequest.recipientName}
                  </strong>{" "}
                  ({deletingRequest.bloodGroup})? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingRequest(null)}
                disabled={deleting}
                className="rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary cursor-pointer disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
