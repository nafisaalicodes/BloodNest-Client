"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Droplet,
  FileText,
  Home,
  LayoutList,
  Lock,
  Mail,
  MapPin,
  Navigation,
  PlusCircle,
  Send,
  ShieldAlert,
  User,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { BD_DISTRICTS, BLOOD_GROUPS } from "@/data/bd-locations";
import { authClient } from "@/lib/auth-client";

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  status?: string | null;
};

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "Select date";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDisplayTime(timeStr: string): string {
  if (!timeStr) return "Select time";
  const [hoursStr, minutesStr] = timeStr.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeStr;
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function CreateDonationRequestPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;

  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
        <Navbar />
        <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto animate-pulse space-y-6">
            <div className="h-10 w-72 rounded-xl bg-light-surface-container" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 h-96 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
              <div className="lg:col-span-8 h-[540px] rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
            </div>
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
              Please sign in to your BloodNest account to submit a blood
              donation request.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
              >
                Login
              </Link>
              <Link
                href="/donation-requests"
                className="inline-flex items-center justify-center rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-6 py-2.5 font-label text-[15px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                View Public Requests
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (user.status === "blocked") {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-16 px-4">
          <div className="max-w-lg w-full rounded-2xl border border-light-primary/25 bg-light-surface-container-lowest p-8 text-center shadow-lg">
            <div className="w-14 h-14 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-headline text-[24px] font-bold text-light-on-surface">
              Account Restricted
            </h1>
            <p className="mt-2 font-body text-[15px] leading-[23px] text-light-on-surface-variant">
              Your account is currently blocked by an administrator, so you
              cannot create new donation requests at this time.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary transition-colors"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Go to Home</span>
              </Link>
              <Link
                href="/donation-requests"
                className="inline-flex items-center justify-center rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-6 py-2.5 font-label text-[15px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                Browse Public Requests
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
        <CreateDonationRequestForm user={user} />
      </main>
      <Footer />
    </div>
  );
}

function CreateDonationRequestForm({ user }: { user: SessionUser }) {
  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createdRequestId, setCreatedRequestId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const availableUpazilas = useMemo(() => {
    const found = BD_DISTRICTS.find((d) => d.name === recipientDistrict);
    return found ? found.upazilas : [];
  }, [recipientDistrict]);

  const handleDistrictChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setRecipientDistrict(e.target.value);
    setRecipientUpazila("");
    if (errorMessage) setErrorMessage("");
  };

  const resetForm = () => {
    setRecipientName("");
    setRecipientDistrict("");
    setRecipientUpazila("");
    setHospitalName("");
    setFullAddress("");
    setBloodGroup("");
    setDonationDate("");
    setDonationTime("");
    setRequestMessage("");
    setErrorMessage("");
    setSuccessMessage("");
    setCreatedRequestId("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (
      !recipientName.trim() ||
      !recipientDistrict ||
      !recipientUpazila ||
      !hospitalName.trim() ||
      !fullAddress.trim() ||
      !bloodGroup ||
      !donationDate ||
      !donationTime ||
      !requestMessage.trim()
    ) {
      setErrorMessage("Please fill out all required donation request fields.");
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/api/donation-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          requesterName: user.name,
          requesterEmail: user.email,
          recipientName: recipientName.trim(),
          recipientDistrict,
          recipientUpazila,
          hospitalName: hospitalName.trim(),
          fullAddress: fullAddress.trim(),
          bloodGroup,
          donationDate,
          donationTime,
          requestMessage: requestMessage.trim(),
          donationStatus: "pending",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Failed to submit donation request."
        );
      }

      setCreatedRequestId(result?.data?._id || "");
      setSuccessMessage(
        "Donation request created with Pending status! Donors can now view and respond to it."
      );
      setRecipientName("");
      setRecipientDistrict("");
      setRecipientUpazila("");
      setHospitalName("");
      setFullAddress("");
      setBloodGroup("");
      setDonationDate("");
      setDonationTime("");
      setRequestMessage("");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating your request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold mb-2">
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BloodNest Dashboard • Emergency Request</span>
          </span>
          <h1 className="font-headline text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.5px] text-light-on-surface">
            Create Donation Request
          </h1>
          <p className="mt-1 font-body text-[15px] text-light-on-surface-variant">
            Publish an urgent blood request so verified donors near the
            hospital can step forward immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <Link
            href="/donation-requests"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-5 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:border-light-primary/40 hover:text-light-primary transition-colors"
          >
            <LayoutList className="w-4 h-4" aria-hidden="true" />
            <span>Public Requests</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-primary text-light-primary px-5 py-2.5 font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Go to Home</span>
          </Link>
        </div>
      </div>

      {/* Split Layout: Live Dispatch Preview + Request Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Live Emergency Dispatch Preview */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
          <div className="rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-md">
            <div className="bg-gradient-to-br from-brand-red via-light-secondary to-[#8E1616] px-6 py-5 text-light-on-primary">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-light-on-primary/90">
                  Live Card Preview
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-container text-on-warning-container px-2.5 py-0.5 font-label text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                  <span>Pending</span>
                </span>
              </div>
              <h2 className="mt-2 font-headline text-[20px] leading-[26px] font-bold">
                Public Request Card
              </h2>
              <p className="mt-0.5 font-body text-[13px] text-light-on-primary/85">
                How donors will see your request on /donation-requests
              </p>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Recipient
                  </p>
                  <h3 className="font-headline text-[20px] leading-[26px] font-bold text-light-on-surface truncate">
                    {recipientName.trim() || "Recipient Name"}
                  </h3>
                  <p className="font-body text-[13px] text-light-on-surface-variant truncate mt-0.5">
                    {hospitalName.trim() || "Hospital Name"}
                  </p>
                </div>

                <span className="inline-flex items-center justify-center min-w-[52px] rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-1.5 font-mono text-[15px] font-bold shrink-0">
                  {bloodGroup || "O+"}
                </span>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-light-outline-variant text-[14px] text-light-on-surface-variant">
                <div className="flex items-center gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {recipientDistrict && recipientUpazila
                      ? `${recipientDistrict}, ${recipientUpazila}`
                      : recipientDistrict || "District, Upazila"}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Calendar
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    {formatDisplayDate(donationDate)}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Clock
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    {formatDisplayTime(donationTime)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3.5">
                <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant mb-1">
                  Request Note
                </p>
                <p className="font-body text-[13px] leading-[19px] text-light-on-surface line-clamp-3">
                  {requestMessage.trim() ||
                    "Write a short note explaining why blood is needed urgently."}
                </p>
              </div>

              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between text-[12px] text-light-on-surface-variant">
                <span>Requested by</span>
                <span className="font-headline font-semibold text-light-on-surface truncate max-w-[170px]">
                  {user.name}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm space-y-2">
            <h3 className="font-headline text-[15px] font-bold text-light-on-surface">
              Quick Tips for Faster Matching
            </h3>
            <ul className="space-y-1.5 font-body text-[13px] leading-[19px] text-light-on-surface-variant">
              <li>• Include ward/floor details inside Full Address.</li>
              <li>• Mention required bag count or urgency in the message.</li>
              <li>• Default status starts as Pending until a donor accepts.</li>
            </ul>
          </div>
        </aside>

        {/* Right Column: Form */}
        <section className="lg:col-span-8 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-light-on-surface">
                Donation Request Details
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                Your requester identity is locked from your verified session.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-container text-on-warning-container px-3 py-1 font-label text-[12px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-warning" />
              <span>Default Status: Pending</span>
            </span>
          </div>

          {successMessage && (
            <div
              role="status"
              className="mb-6 rounded-xl bg-success-container text-on-success-container p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5 font-body text-[14px]">
                <CheckCircle2
                  className="w-5 h-5 text-success shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{successMessage}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pl-7">
                <Link
                  href={
                    createdRequestId
                      ? `/donation-requests/${createdRequestId}`
                      : "/donation-requests"
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-light-surface text-on-success-container px-4 py-1.5 font-label text-[13px] font-semibold shadow-sm hover:bg-light-surface-container-low transition-colors"
                >
                  <span>View Request</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/donation-requests"
                  className="inline-flex items-center gap-1.5 rounded-full border border-on-success-container/25 px-4 py-1.5 font-label text-[13px] font-semibold hover:bg-light-surface/60 transition-colors"
                >
                  <span>All Pending Requests</span>
                </Link>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-[13px] font-semibold underline cursor-pointer"
                >
                  Create Another
                </button>
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3.5 font-body text-[14px]"
            >
              <AlertCircle
                className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Read-only Requester Info */}
            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="requesterName"
                  className="font-label text-[13px] font-semibold text-light-on-surface flex items-center justify-between"
                >
                  <span>Requester Name</span>
                  <span className="font-body text-[11px] font-normal text-light-on-surface-variant flex items-center gap-1">
                    <Lock className="w-3 h-3" aria-hidden="true" />
                    Read Only
                  </span>
                </label>
                <div className="relative">
                  <User
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="requesterName"
                    type="text"
                    value={user.name || ""}
                    readOnly
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-2.5 font-body text-[14px] text-light-on-surface-variant cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="requesterEmail"
                  className="font-label text-[13px] font-semibold text-light-on-surface flex items-center justify-between"
                >
                  <span>Requester Email</span>
                  <span className="font-body text-[11px] font-normal text-light-on-surface-variant flex items-center gap-1">
                    <Lock className="w-3 h-3" aria-hidden="true" />
                    Read Only
                  </span>
                </label>
                <div className="relative">
                  <Mail
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="requesterEmail"
                    type="email"
                    value={user.email || ""}
                    readOnly
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-2.5 font-body text-[14px] text-light-on-surface-variant cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Recipient Name & Blood Group */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recipientName"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Recipient Name
                </label>
                <div className="relative">
                  <User
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="recipientName"
                    type="text"
                    required
                    placeholder="Patient full name"
                    value={recipientName}
                    onChange={(e) => {
                      setRecipientName(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="bloodGroup"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Blood Group
                </label>
                <div className="relative">
                  <Droplet
                    className="w-4.5 h-4.5 text-light-primary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="bloodGroup"
                    required
                    value={bloodGroup}
                    onChange={(e) => {
                      setBloodGroup(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="">Select blood group</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Recipient District & Upazila */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recipientDistrict"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Recipient District
                </label>
                <div className="relative">
                  <MapPin
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="recipientDistrict"
                    required
                    value={recipientDistrict}
                    onChange={handleDistrictChange}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="">Select district</option>
                    {BD_DISTRICTS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recipientUpazila"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Recipient Upazila
                </label>
                <div className="relative">
                  <Navigation
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="recipientUpazila"
                    required
                    value={recipientUpazila}
                    onChange={(e) => {
                      setRecipientUpazila(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    disabled={!recipientDistrict}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 disabled:bg-light-surface-container-low disabled:text-light-outline"
                  >
                    <option value="">
                      {recipientDistrict
                        ? "Select upazila"
                        : "Select district first"}
                    </option>
                    {availableUpazilas.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Hospital Name & Full Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="hospitalName"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Hospital Name
                </label>
                <div className="relative">
                  <Building2
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="hospitalName"
                    type="text"
                    required
                    placeholder="e.g. Dhaka Medical College Hospital"
                    value={hospitalName}
                    onChange={(e) => {
                      setHospitalName(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="fullAddress"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Full Address
                </label>
                <input
                  id="fullAddress"
                  type="text"
                  required
                  placeholder="e.g. Zahir Raihan Rd, Ward 4, Dhaka"
                  value={fullAddress}
                  onChange={(e) => {
                    setFullAddress(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                />
              </div>
            </div>

            {/* Donation Date & Donation Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="donationDate"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Donation Date
                </label>
                <div className="relative">
                  <Calendar
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="donationDate"
                    type="date"
                    required
                    value={donationDate}
                    onChange={(e) => {
                      setDonationDate(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="donationTime"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Donation Time
                </label>
                <div className="relative">
                  <Clock
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="donationTime"
                    type="time"
                    required
                    value={donationTime}
                    onChange={(e) => {
                      setDonationTime(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
              </div>
            </div>

            {/* Request Message */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="requestMessage"
                className="font-label text-[13px] font-semibold text-light-on-surface flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span>Request Message</span>
              </label>
              <textarea
                id="requestMessage"
                rows={4}
                required
                placeholder="Explain why blood is needed (e.g. emergency surgery, thalassemia support, number of units required)..."
                value={requestMessage}
                onChange={(e) => {
                  setRequestMessage(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 resize-y"
              />
            </div>

            {/* Submit Row */}
            <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Request will appear immediately on the public{" "}
                <Link
                  href="/donation-requests"
                  className="font-semibold text-light-primary hover:underline"
                >
                  Donation Requests
                </Link>{" "}
                board.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color,box-shadow] duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? "Submitting Request..." : "Request Blood"}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
