"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  Droplet,
  Filter,
  HeartHandshake,
  Home,
  MapPin,
  PlusCircle,
  RefreshCw,
  Search,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { BLOOD_GROUPS } from "@/data/bd-locations";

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
  donationStatus: "pending" | "inprogress" | "done" | "canceled";
  createdAt?: string;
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

export default function PublicDonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const triggerRefresh = () => {
    setLoading(true);
    setErrorMessage("");
    setRefreshTick((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    async function loadPending() {
      try {
        const response = await fetch(`${apiUrl}/api/donation-requests`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Unable to load donation requests."
          );
        }

        const pendingOnly = (result.data as DonationRequestItem[]).filter(
          (item) => item.donationStatus === "pending"
        );
        setRequests(pendingOnly);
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

    void loadPending();
    return () => controller.abort();
  }, [refreshTick]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesGroup =
        selectedBloodGroup === "ALL" || req.bloodGroup === selectedBloodGroup;
      const matchesSearch =
        !q ||
        req.recipientName.toLowerCase().includes(q) ||
        req.recipientDistrict.toLowerCase().includes(q) ||
        req.recipientUpazila.toLowerCase().includes(q) ||
        req.hospitalName.toLowerCase().includes(q);
      return matchesGroup && matchesSearch;
    });
  }, [requests, selectedBloodGroup, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Hero Header */}
        <section className="relative bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary py-12 lg:py-16 overflow-hidden">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            aria-hidden="true"
          >
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern
                  id="requests-hero-pattern"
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
                fill="url(#requests-hero-pattern)"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1 font-label text-[12px] font-semibold">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                  <span>Live Public Emergency Board</span>
                </span>
                <h1 className="font-headline text-[30px] leading-[38px] lg:text-[42px] lg:leading-[50px] font-extrabold tracking-[-0.6px] text-light-on-primary text-balance">
                  Pending Blood Donation Requests
                </h1>
                <p className="font-body text-[16px] lg:text-[17px] leading-[26px] text-light-on-primary/90 text-pretty">
                  Every pending request below represents a patient waiting for a
                  generous donor. Review the location, date, and time to step in
                  and save a life.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard/create-donation-request"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface text-light-primary px-6 py-3 font-label text-[14px] font-semibold shadow-md hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Create Request</span>
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-transparent border border-light-on-primary/70 text-light-on-primary px-5 py-3 font-label text-[14px] font-semibold hover:bg-light-on-primary/10 transition-colors"
                >
                  <Home className="w-4 h-4" aria-hidden="true" />
                  <span>Home</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
          <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-md space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by recipient, district, upazila, or hospital..."
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                />
              </div>

              {/* Count & Refresh */}
              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-warning-container text-on-warning-container px-3.5 py-1.5 font-label text-[12px] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-warning" />
                  <span>
                    {loading
                      ? "Loading..."
                      : `${filteredRequests.length} Pending ${
                          filteredRequests.length === 1 ? "Request" : "Requests"
                        }`}
                  </span>
                </span>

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

            {/* Blood Group Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant">
              <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-on-surface-variant mr-1">
                <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Blood Group:</span>
              </span>

              <button
                type="button"
                onClick={() => setSelectedBloodGroup("ALL")}
                className={`rounded-full px-3.5 py-1 font-label text-[12px] font-semibold border transition-colors cursor-pointer ${
                  selectedBloodGroup === "ALL"
                    ? "bg-light-primary text-light-on-primary border-light-primary"
                    : "bg-light-surface text-light-on-surface-variant border-light-outline-variant hover:border-light-primary/40 hover:text-light-primary"
                }`}
              >
                All Groups
              </button>

              {BLOOD_GROUPS.map((group) => {
                const active = selectedBloodGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setSelectedBloodGroup(group)}
                    className={`rounded-full px-3 py-1 font-mono text-[12px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? "bg-light-primary text-light-on-primary border-light-primary"
                        : "bg-light-surface text-light-on-surface border-light-outline-variant hover:border-light-primary/40 hover:text-light-primary"
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Requests Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-64 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 animate-pulse flex flex-col justify-between"
                >
                  <div className="flex justify-between">
                    <div className="space-y-2 w-2/3">
                      <div className="h-5 rounded bg-light-surface-container" />
                      <div className="h-4 w-3/4 rounded bg-light-surface-container-low" />
                    </div>
                    <div className="h-9 w-14 rounded-full bg-light-primary-container" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 rounded bg-light-surface-container-low" />
                    <div className="h-4 w-5/6 rounded bg-light-surface-container-low" />
                  </div>
                  <div className="h-10 rounded-full bg-light-surface-container" />
                </div>
              ))}
            </div>
          ) : errorMessage ? (
            <div className="rounded-2xl border border-light-primary/25 bg-light-surface-container-lowest p-8 text-center max-w-lg mx-auto shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
                Could Not Load Requests
              </h2>
              <p className="mt-1.5 font-body text-[14px] text-light-on-surface-variant">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={triggerRefresh}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold hover:bg-light-secondary transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center max-w-lg mx-auto shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-light-surface-container-low text-light-primary flex items-center justify-center mx-auto mb-3">
                <Droplet className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-headline text-[20px] font-bold text-light-on-surface">
                No Pending Requests Found
              </h2>
              <p className="mt-1.5 font-body text-[14px] text-light-on-surface-variant">
                {requests.length === 0
                  ? "There are currently no pending blood donation requests. You can create a new request if someone needs urgent blood."
                  : "No pending requests matched your current blood group or search filter."}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {requests.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBloodGroup("ALL");
                      setSearchQuery("");
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
                <Link
                  href="/dashboard/create-donation-request"
                  className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold hover:bg-light-secondary transition-colors"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Create Donation Request</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredRequests.map((req) => (
                <article
                  key={req._id}
                  className="h-full bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5"
                >
                  <div className="flex flex-col gap-4">
                    <header className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                          Recipient
                        </span>
                        <h2 className="font-headline text-[20px] leading-[26px] font-bold tracking-[-0.2px] text-light-on-surface truncate">
                          {req.recipientName}
                        </h2>
                        <p className="mt-0.5 flex items-center gap-1.5 font-body text-[13px] text-light-on-surface-variant truncate">
                          <Building2
                            className="w-3.5 h-3.5 text-light-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{req.hospitalName}</span>
                        </p>
                      </div>

                      <span className="inline-flex items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1.5 font-mono text-[15px] font-bold shrink-0">
                        {req.bloodGroup}
                      </span>
                    </header>

                    <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 space-y-2.5 text-[14px] text-light-on-surface-variant">
                      <div className="flex items-center gap-2.5">
                        <MapPin
                          className="w-4 h-4 text-light-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {req.recipientDistrict}, {req.recipientUpazila}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <Calendar
                            className="w-4 h-4 text-light-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span className="tabular-nums truncate">
                            {formatDate(req.donationDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock
                            className="w-4 h-4 text-light-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span className="tabular-nums truncate">
                            {formatTime(req.donationTime)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-3">
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 rounded-full bg-warning-container text-on-warning-container px-3 py-1 font-label text-[12px] font-semibold"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-warning"
                        aria-hidden="true"
                      />
                      <span>Pending</span>
                    </span>

                    <Link
                      href={`/donation-requests/${req._id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-5 py-2 font-label text-[13px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
