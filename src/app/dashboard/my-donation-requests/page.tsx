"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  Edit3,
  Eye,
  Filter,
  Home,
  LayoutList,
  Lock,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { BD_DISTRICTS, BLOOD_GROUPS } from "@/data/bd-locations";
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
}

type StatusFilter = "all" | DonationStatus;

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "inprogress", label: "In Progress" },
  { key: "done", label: "Done" },
  { key: "canceled", label: "Canceled" },
];

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toDateInputValue(dateString: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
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

function getStatusDotClass(status: DonationStatus): string {
  switch (status) {
    case "pending":
      return "bg-warning";
    case "inprogress":
      return "bg-light-primary";
    case "done":
      return "bg-success";
    case "canceled":
      return "bg-light-outline";
  }
}

function getStatusLabel(status: DonationStatus): string {
  if (status === "inprogress") return "In Progress";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function MyDonationRequestsPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
        <Navbar />
        <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto animate-pulse space-y-6">
            <div className="h-10 w-72 rounded-xl bg-light-surface-container" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant"
                />
              ))}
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
              Login Required
            </h1>
            <p className="mt-2 font-body text-[15px] leading-[23px] text-light-on-surface-variant">
              Please login to view and manage your personal blood donation
              requests.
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
      <main className="flex-1 py-10 lg:py-14 px-4 sm:px-6 lg:px-8">
        <MyDonationRequestsContent
          userEmail={user.email}
          userName={user.name || "Donor"}
        />
      </main>
      <Footer />
    </div>
  );
}

function MyDonationRequestsContent({
  userEmail,
  userName,
}: {
  userEmail: string;
  userName: string;
}) {
  const [requests, setRequests] = useState<DonationRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  // Filter, Search & Pagination
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Status update loading id
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  // Edit Modal State
  const [editingRequest, setEditingRequest] =
    useState<DonationRequestItem | null>(null);
  const [editForm, setEditForm] = useState({
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    bloodGroup: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // Delete Modal State
  const [deletingRequest, setDeletingRequest] =
    useState<DonationRequestItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const triggerRefresh = () => {
    setLoading(true);
    setErrorMessage("");
    setRefreshTick((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadMyRequests() {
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
            : "Could not connect to BloodNest server."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMyRequests();
    return () => controller.abort();
  }, [apiUrl, userEmail, refreshTick]);

  const statusCounts = useMemo(() => {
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

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus =
        statusFilter === "all" || req.donationStatus === statusFilter;
      const matchesSearch =
        !q ||
        req.recipientName.toLowerCase().includes(q) ||
        req.hospitalName.toLowerCase().includes(q) ||
        req.recipientDistrict.toLowerCase().includes(q) ||
        req.recipientUpazila.toLowerCase().includes(q) ||
        req.bloodGroup.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [requests, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRequests = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRequests.slice(start, start + pageSize);
  }, [filteredRequests, safePage, pageSize]);

  const editDistrictOptions = useMemo(() => {
    const names = BD_DISTRICTS.map((d) => d.name);
    if (
      editForm.recipientDistrict &&
      !names.includes(editForm.recipientDistrict)
    ) {
      return [editForm.recipientDistrict, ...names];
    }
    return names;
  }, [editForm.recipientDistrict]);

  const editUpazilaOptions = useMemo(() => {
    const found = BD_DISTRICTS.find(
      (d) => d.name === editForm.recipientDistrict
    );
    const list = found ? [...found.upazilas] : [];
    if (editForm.recipientUpazila && !list.includes(editForm.recipientUpazila)) {
      return [editForm.recipientUpazila, ...list];
    }
    return list;
  }, [editForm.recipientDistrict, editForm.recipientUpazila]);

  const handleStatusUpdate = async (
    id: string,
    newStatus: DonationStatus
  ) => {
    setUpdatingStatusId(id);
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
        `Donation request status updated to "${getStatusLabel(newStatus)}".`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to update request status."
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const openEditModal = (req: DonationRequestItem) => {
    setEditingRequest(req);
    setEditError("");
    setEditForm({
      recipientName: req.recipientName || "",
      recipientDistrict: req.recipientDistrict || "",
      recipientUpazila: req.recipientUpazila || "",
      hospitalName: req.hospitalName || "",
      fullAddress: req.fullAddress || "",
      bloodGroup: req.bloodGroup || "",
      donationDate: toDateInputValue(req.donationDate),
      donationTime: req.donationTime || "",
      requestMessage: req.requestMessage || "",
    });
  };

  const handleSaveEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingRequest) return;
    setEditError("");

    if (
      !editForm.recipientName.trim() ||
      !editForm.recipientDistrict ||
      !editForm.recipientUpazila ||
      !editForm.hospitalName.trim() ||
      !editForm.fullAddress.trim() ||
      !editForm.bloodGroup ||
      !editForm.donationDate ||
      !editForm.donationTime ||
      !editForm.requestMessage.trim()
    ) {
      setEditError("All fields are required to update the donation request.");
      return;
    }

    setSavingEdit(true);
    try {
      const response = await fetch(
        `${apiUrl}/api/donation-requests/${editingRequest._id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            recipientName: editForm.recipientName.trim(),
            recipientDistrict: editForm.recipientDistrict,
            recipientUpazila: editForm.recipientUpazila,
            hospitalName: editForm.hospitalName.trim(),
            fullAddress: editForm.fullAddress.trim(),
            bloodGroup: editForm.bloodGroup,
            donationDate: editForm.donationDate,
            donationTime: editForm.donationTime,
            requestMessage: editForm.requestMessage.trim(),
          }),
        }
      );

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update request.");
      }

      setRequests((prev) =>
        prev.map((item) =>
          item._id === editingRequest._id ? result.data : item
        )
      );
      setEditingRequest(null);
      setToastMessage("Donation request details updated successfully!");
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Could not save changes."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRequest) return;
    setDeleting(true);
    setErrorMessage("");
    setToastMessage("");

    try {
      const response = await fetch(
        `${apiUrl}/api/donation-requests/${deletingRequest._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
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

  const startIndex =
    filteredRequests.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, filteredRequests.length);

  return (
    <div className="max-w-7xl mx-auto space-y-7">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold mb-2">
            <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BloodNest Dashboard • {userName}</span>
          </span>
          <h1 className="font-headline text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.5px] text-light-on-surface">
            My Donation Requests
          </h1>
          <p className="mt-1 font-body text-[15px] text-light-on-surface-variant">
            Track, filter, edit, or update status for all blood donation
            requests created from your account.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/create-donation-request"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Create Request</span>
          </Link>
          <Link
            href="/donation-requests"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-5 py-2.5 font-label text-[14px] font-semibold hover:border-light-primary/40 hover:text-light-primary transition-colors shadow-sm"
          >
            <span>Public Requests</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-primary text-light-primary px-5 py-2.5 font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
          <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
            Total Requests
          </p>
          <p className="mt-1 font-headline text-[28px] font-bold text-light-on-surface tabular-nums">
            {statusCounts.all}
          </p>
        </div>
        <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
          <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-warning">
            Pending
          </p>
          <p className="mt-1 font-headline text-[28px] font-bold text-light-on-surface tabular-nums">
            {statusCounts.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
          <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-primary">
            In Progress
          </p>
          <p className="mt-1 font-headline text-[28px] font-bold text-light-on-surface tabular-nums">
            {statusCounts.inprogress}
          </p>
        </div>
        <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
          <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-success">
            Completed (Done)
          </p>
          <p className="mt-1 font-headline text-[28px] font-bold text-light-on-surface tabular-nums">
            {statusCounts.done}
          </p>
        </div>
      </div>

      {/* Feedback Alerts */}
      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-success-container text-on-success-container px-4 py-3 font-body text-[14px]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="w-5 h-5 text-success shrink-0"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage("")}
            aria-label="Dismiss notification"
            className="p-1 hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle
              className="w-5 h-5 text-light-primary shrink-0"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            aria-label="Dismiss error"
            className="p-1 hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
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
              placeholder="Search recipient, hospital, district, or blood group..."
              className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          {/* Page Size + Refresh */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="pageSize"
                className="font-label text-[12px] font-semibold text-light-on-surface-variant"
              >
                Rows:
              </label>
              <select
                id="pageSize"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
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
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-light-outline-variant">
          <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-on-surface-variant mr-1">
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Filter Status:</span>
          </span>

          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-[12px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-light-primary text-light-on-primary border-light-primary shadow-xs"
                    : "bg-light-surface text-light-on-surface-variant border-light-outline-variant hover:border-light-primary/40 hover:text-light-primary"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[11px] ${
                    active
                      ? "bg-light-on-primary/20 text-light-on-primary"
                      : "bg-light-surface-container-low text-light-on-surface"
                  }`}
                >
                  {statusCounts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Card */}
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
        ) : filteredRequests.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-light-surface-container-low text-light-primary flex items-center justify-center mx-auto mb-3">
              <Droplet className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
              No Matching Donation Requests
            </h2>
            <p className="mt-1.5 font-body text-[14px] text-light-on-surface-variant">
              {requests.length === 0
                ? "You haven't created any blood donation requests yet."
                : "No requests match your selected status filter or search query."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {requests.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  className="rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold hover:bg-light-secondary transition-colors"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Create Request</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      Recipient
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      Location
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      Blood Group
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      Date &amp; Time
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
                  {paginatedRequests.map((req) => {
                    const isUpdatingStatus = updatingStatusId === req._id;

                    return (
                      <tr
                        key={req._id}
                        className="hover:bg-light-surface-container-low/50 transition-colors"
                      >
                        {/* Recipient */}
                        <td className="py-4 px-5 align-middle">
                          <div className="font-headline text-[15px] font-bold text-light-on-surface">
                            {req.recipientName}
                          </div>
                          <div className="font-body text-[13px] text-light-on-surface-variant">
                            {req.hospitalName}
                          </div>
                        </td>

                        {/* Location */}
                        <td className="py-4 px-5 align-middle">
                          <div className="font-body text-[14px] text-light-on-surface">
                            {req.recipientDistrict}
                          </div>
                          <div className="font-body text-[12px] text-light-on-surface-variant">
                            {req.recipientUpazila}
                          </div>
                        </td>

                        {/* Blood Group */}
                        <td className="py-4 px-5 align-middle">
                          <span className="inline-flex items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-1 font-mono text-[13px] font-bold">
                            {req.bloodGroup}
                          </span>
                        </td>

                        {/* Date & Time */}
                        <td className="py-4 px-5 align-middle">
                          <div className="font-body text-[14px] text-light-on-surface tabular-nums">
                            {formatDate(req.donationDate)}
                          </div>
                          <div className="font-body text-[12px] text-light-on-surface-variant tabular-nums flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3 text-light-primary" />
                            <span>{formatTime(req.donationTime)}</span>
                          </div>
                        </td>

                        {/* Status + Select */}
                        <td className="py-4 px-5 align-middle">
                          <div className="flex flex-col items-start gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold ${getStatusBadgeClass(
                                req.donationStatus
                              )}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${getStatusDotClass(
                                  req.donationStatus
                                )}`}
                              />
                              <span>{getStatusLabel(req.donationStatus)}</span>
                            </span>

                            <select
                              aria-label={`Change status for ${req.recipientName}`}
                              value={req.donationStatus}
                              disabled={isUpdatingStatus}
                              onChange={(e) =>
                                handleStatusUpdate(
                                  req._id,
                                  e.target.value as DonationStatus
                                )
                              }
                              className="rounded-lg border border-light-outline-variant bg-light-surface px-2 py-1 font-label text-[12px] text-light-on-surface focus:border-light-primary focus:outline-none disabled:opacity-50"
                            >
                              <option value="pending">pending</option>
                              <option value="inprogress">inprogress</option>
                              <option value="done">done</option>
                              <option value="canceled">canceled</option>
                            </select>
                          </div>
                        </td>

                        {/* Donor Information */}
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

                        {/* Actions */}
                        <td className="py-4 px-5 align-middle">
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {req.donationStatus === "inprogress" && (
                              <>
                                <button
                                  type="button"
                                  disabled={isUpdatingStatus}
                                  onClick={() =>
                                    handleStatusUpdate(req._id, "done")
                                  }
                                  className="inline-flex items-center gap-1 rounded-full bg-success text-on-success px-3 py-1.5 font-label text-[12px] font-semibold shadow-xs hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Done</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isUpdatingStatus}
                                  onClick={() =>
                                    handleStatusUpdate(req._id, "canceled")
                                  }
                                  className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-[12px] font-semibold shadow-xs hover:bg-light-secondary transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Cancel</span>
                                </button>
                              </>
                            )}

                            <Link
                              href={`/donation-requests/${req._id}`}
                              title="View Details"
                              className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-[12px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </Link>

                            <button
                              type="button"
                              onClick={() => openEditModal(req)}
                              title="Edit Request"
                              className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-[12px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingRequest(req)}
                              title="Delete Request"
                              className="inline-flex items-center gap-1 rounded-full border border-light-primary/30 bg-light-primary-container/50 px-3 py-1.5 font-label text-[12px] font-semibold text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

            {/* Pagination Footer */}
            <div className="px-5 py-4 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Showing{" "}
                <strong className="text-light-on-surface tabular-nums">
                  {startIndex}–{endIndex}
                </strong>{" "}
                of{" "}
                <strong className="text-light-on-surface tabular-nums">
                  {filteredRequests.length}
                </strong>{" "}
                requests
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

      {/* Edit Request Modal */}
      {editingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-navy/55 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-request-title"
        >
          <div className="max-w-2xl w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-light-outline-variant">
              <div>
                <h2
                  id="edit-request-title"
                  className="font-headline text-[22px] font-bold text-light-on-surface"
                >
                  Edit Donation Request
                </h2>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Update patient, hospital, or schedule details for{" "}
                  {editingRequest.recipientName}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRequest(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-full hover:bg-light-surface-container-low text-light-on-surface-variant cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div
                role="alert"
                className="mb-4 flex items-center gap-2 rounded-xl bg-light-primary-container text-light-on-primary-container px-4 py-3 font-body text-[13px]"
              >
                <AlertCircle className="w-4 h-4 text-light-primary shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.recipientName}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        recipientName: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    Blood Group
                  </label>
                  <select
                    required
                    value={editForm.bloodGroup}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        bloodGroup: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                  >
                    <option value="">Select blood group</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    District
                  </label>
                  <select
                    required
                    value={editForm.recipientDistrict}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        recipientDistrict: e.target.value,
                        recipientUpazila: "",
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                  >
                    <option value="">Select district</option>
                    {editDistrictOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    Upazila
                  </label>
                  <select
                    required
                    value={editForm.recipientUpazila}
                    disabled={!editForm.recipientDistrict}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        recipientUpazila: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none disabled:bg-light-surface-container-low"
                  >
                    <option value="">Select upazila</option>
                    {editUpazilaOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    Hospital Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.hospitalName}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        hospitalName: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    Full Address
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.fullAddress}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        fullAddress: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    Donation Date
                  </label>
                  <input
                    type="date"
                    required
                    value={editForm.donationDate}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        donationDate: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface">
                    Donation Time
                  </label>
                  <input
                    type="time"
                    required
                    value={editForm.donationTime}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        donationTime: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold text-light-on-surface">
                  Request Message
                </label>
                <textarea
                  rows={3}
                  required
                  value={editForm.requestMessage}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      requestMessage: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  disabled={savingEdit}
                  className="rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary cursor-pointer disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-navy/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-request-title"
        >
          <div className="max-w-md w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-2xl space-y-5">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="delete-request-title"
                  className="font-headline text-[20px] font-bold text-light-on-surface"
                >
                  Delete Donation Request?
                </h2>
                <p className="mt-1 font-body text-[14px] text-light-on-surface-variant">
                  Are you sure you want to permanently remove the blood request
                  for{" "}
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
                Keep Request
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
