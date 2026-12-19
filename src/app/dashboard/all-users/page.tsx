"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreVertical,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserCog,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type UserRole = "donor" | "volunteer" | "admin";
type UserStatus = "active" | "blocked";
type StatusFilter = "all" | UserStatus;

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  role: UserRole;
  status: UserStatus;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "BN").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function AllUsersPage() {
  const { data: session } = authClient.useSession();
  const currentUser = session?.user;

  if (!currentUser) return null;

  if (currentUser.role !== "admin") {
    return (
      <div className="py-12 flex items-center justify-center">
        <div className="max-w-md w-full rounded-2xl border border-light-primary/25 bg-light-surface-container-lowest p-8 text-center shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-[24px] font-bold text-light-on-surface">
            Admin Access Only
          </h1>
          <p className="mt-2 font-body text-[15px] leading-[23px] text-light-on-surface-variant">
            Only BloodNest administrators can manage platform users, roles, and
            account statuses.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <AllUsersContent currentAdminEmail={currentUser.email} />;
}

function AllUsersContent({ currentAdminEmail }: { currentAdminEmail: string }) {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenuId(null);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const triggerRefresh = () => {
    setLoading(true);
    setErrorMessage("");
    setRefreshTick((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadAllUsers() {
      try {
        const response = await fetch(`${apiUrl}/api/users`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to fetch users.");
        }

        setUsers(Array.isArray(result.data) ? result.data : []);
        setErrorMessage("");
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not load users from BloodNest server."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadAllUsers();
    return () => controller.abort();
  }, [apiUrl, refreshTick]);

  const statusCounts = useMemo(() => {
    const counts = { all: users.length, active: 0, blocked: 0 };
    users.forEach((u) => {
      if (u.status === "blocked") counts.blocked += 1;
      else counts.active += 1;
    });
    return counts;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesStatus = statusFilter === "all" || u.status === statusFilter;
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [users, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safePage, pageSize]);

  const handleUpdateStatus = async (user: UserRecord, status: UserStatus) => {
    setActionLoadingId(user._id);
    setOpenMenuId(null);
    setErrorMessage("");
    setToastMessage("");

    try {
      const response = await fetch(`${apiUrl}/api/users/${user._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update user status.");
      }

      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id ? { ...item, status } : item
        )
      );
      setToastMessage(`${user.name} is now ${status}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update user status."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUpdateRole = async (user: UserRecord, role: UserRole) => {
    setActionLoadingId(user._id);
    setOpenMenuId(null);
    setErrorMessage("");
    setToastMessage("");

    try {
      const response = await fetch(`${apiUrl}/api/users/${user._id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role }),
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to update user role.");
      }

      setUsers((prev) =>
        prev.map((item) => (item._id === user._id ? { ...item, role } : item))
      );
      setToastMessage(`${user.name}'s role changed to ${role}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update user role."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const startIndex =
    filteredUsers.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, filteredUsers.length);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-7">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold mb-2">
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin Management • User Directory</span>
          </span>
          <h1 className="font-headline text-[28px] leading-[36px] lg:text-[34px] lg:leading-[42px] font-bold tracking-[-0.5px] text-light-on-surface">
            All Users
          </h1>
          <p className="mt-1 font-body text-[15px] text-light-on-surface-variant">
            Manage registered donors, volunteers, and admins—control account
            access and assign roles.
          </p>
        </div>

        <button
          type="button"
          onClick={triggerRefresh}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface shadow-xs hover:border-light-primary/40 hover:text-light-primary transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Refresh Users</span>
        </button>
      </div>

      {/* Feedback Alerts */}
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
          className="flex items-center justify-between gap-3 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-light-primary shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            className="p-1 hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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
              placeholder="Search by user name, email, or role..."
              className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="users-page-size"
              className="font-label text-[12px] font-semibold text-light-on-surface-variant"
            >
              Rows:
            </label>
            <select
              id="users-page-size"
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
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-light-outline-variant">
          <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-on-surface-variant mr-1">
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>User Status:</span>
          </span>

          {(
            [
              { key: "all", label: "All Users" },
              { key: "active", label: "Active" },
              { key: "blocked", label: "Blocked" },
            ] as const
          ).map((tab) => {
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
                  className={`rounded-full px-1.5 font-mono text-[11px] ${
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

      {/* Users Table */}
      <div
        ref={menuContainerRef}
        className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-md overflow-visible"
      >
        {loading ? (
          <div className="p-8 space-y-4 animate-pulse">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 rounded-xl bg-light-surface-container-low"
              />
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-light-surface-container-low text-light-primary flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
              No Users Found
            </h2>
            <p className="mt-1.5 font-body text-[14px] text-light-on-surface-variant">
              No registered users matched your current status filter or search
              query.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      User Avatar
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      User Name
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      User Email
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      User Role
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      User Status
                    </th>
                    <th className="py-3.5 px-5 font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {paginatedUsers.map((user) => {
                    const isMenuOpen = openMenuId === user._id;
                    const isActionBusy = actionLoadingId === user._id;
                    const isSelf =
                      user.email.toLowerCase() ===
                      currentAdminEmail.toLowerCase();

                    return (
                      <tr
                        key={user._id}
                        className="hover:bg-light-surface-container-low/50 transition-colors"
                      >
                        {/* Avatar */}
                        <td className="py-3.5 px-5 align-middle">
                          <div className="w-11 h-11 rounded-full border border-light-primary-container bg-light-primary-container text-light-on-primary-container flex items-center justify-center overflow-hidden shrink-0">
                            {user.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-headline text-[14px] font-bold">
                                {getInitials(user.name, user.email)}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Name */}
                        <td className="py-3.5 px-5 align-middle">
                          <div className="font-headline text-[15px] font-bold text-light-on-surface flex items-center gap-2">
                            <span>{user.name}</span>
                            {isSelf && (
                              <span className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-2 py-0.5 font-label text-[10px] font-semibold text-light-on-surface-variant">
                                You
                              </span>
                            )}
                          </div>
                          {user.bloodGroup && (
                            <span className="font-mono text-[11px] font-bold text-light-primary">
                              {user.bloodGroup}
                              {user.district ? ` • ${user.district}` : ""}
                            </span>
                          )}
                        </td>

                        {/* Email */}
                        <td className="py-3.5 px-5 align-middle">
                          <span className="font-body text-[14px] text-light-on-surface-variant">
                            {user.email}
                          </span>
                        </td>

                        {/* Role */}
                        <td className="py-3.5 px-5 align-middle">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 font-label text-[12px] font-semibold capitalize ${
                              user.role === "admin"
                                ? "bg-light-primary text-light-on-primary"
                                : user.role === "volunteer"
                                  ? "bg-warning-container text-on-warning-container"
                                  : "bg-light-surface-container-low border border-light-outline-variant text-light-on-surface"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-5 align-middle">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold capitalize ${
                              user.status === "active"
                                ? "bg-success-container text-on-success-container"
                                : "bg-light-primary-container text-light-on-primary-container"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                user.status === "active"
                                  ? "bg-success"
                                  : "bg-light-primary"
                              }`}
                            />
                            <span>{user.status}</span>
                          </span>
                        </td>

                        {/* Three-dot Action Dropdown */}
                        <td className="py-3.5 px-5 align-middle text-right relative">
                          <button
                            type="button"
                            disabled={isActionBusy}
                            onClick={() =>
                              setOpenMenuId((prev) =>
                                prev === user._id ? null : user._id
                              )
                            }
                            aria-label={`Actions for ${user.name}`}
                            aria-expanded={isMenuOpen}
                            aria-haspopup="menu"
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary/40 hover:text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {isMenuOpen && (
                            <div
                              role="menu"
                              aria-label={`Manage ${user.name}`}
                              className="absolute right-5 top-13 z-40 w-52 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-1.5 shadow-xl text-left"
                            >
                              {user.status === "active" ? (
                                <button
                                  type="button"
                                  role="menuitem"
                                  disabled={isSelf}
                                  onClick={() =>
                                    handleUpdateStatus(user, "blocked")
                                  }
                                  className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 font-label text-[13px] font-semibold text-light-primary hover:bg-light-primary-container/60 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <UserMinus className="w-4 h-4 shrink-0" />
                                  <span>Block</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() =>
                                    handleUpdateStatus(user, "active")
                                  }
                                  className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 font-label text-[13px] font-semibold text-success hover:bg-success-container/70 transition-colors cursor-pointer"
                                >
                                  <UserCheck className="w-4 h-4 shrink-0" />
                                  <span>Unblock</span>
                                </button>
                              )}

                              {user.role !== "volunteer" && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  disabled={isSelf}
                                  onClick={() =>
                                    handleUpdateRole(user, "volunteer")
                                  }
                                  className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <UserCog className="w-4 h-4 shrink-0" />
                                  <span>Make Volunteer</span>
                                </button>
                              )}

                              {user.role !== "admin" && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() =>
                                    handleUpdateRole(user, "admin")
                                  }
                                  className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors cursor-pointer"
                                >
                                  <ShieldCheck className="w-4 h-4 shrink-0" />
                                  <span>Make Admin</span>
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-5 py-4 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-4 rounded-b-2xl">
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Showing{" "}
                <strong className="text-light-on-surface tabular-nums">
                  {startIndex}–{endIndex}
                </strong>{" "}
                of{" "}
                <strong className="text-light-on-surface tabular-nums">
                  {filteredUsers.length}
                </strong>{" "}
                users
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
    </div>
  );
}
