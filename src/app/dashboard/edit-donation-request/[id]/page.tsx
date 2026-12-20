"use client";

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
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
  MapPin,
  Navigation,
  Save,
  User,
} from "lucide-react";
import { BD_DISTRICTS, BLOOD_GROUPS } from "@/data/bd-locations";
import { authClient } from "@/lib/auth-client";
import { authFetch } from "@/lib/auth-fetch";

function toDateInputValue(dateString: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
}

export default function EditDonationRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-8 animate-pulse space-y-5">
          <div className="h-8 w-64 rounded bg-light-surface-container" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-12 rounded-xl bg-light-surface-container-low" />
            <div className="h-12 rounded-xl bg-light-surface-container-low" />
          </div>
        </div>
      }
    >
      <EditDonationRequestContent />
    </Suspense>
  );
}

function EditDonationRequestContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const requestId = params?.id;
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [form, setForm] = useState({
    requesterName: "",
    requesterEmail: "",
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

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    if (!requestId) return;
    const controller = new AbortController();

    async function loadExistingRequest() {
      try {
        const response = await authFetch(
          `${apiUrl}/api/donation-requests/${requestId}`,
          { cache: "no-store", signal: controller.signal }
        );
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Donation request not found.");
        }

        const data = result.data;
        setForm({
          requesterName: data.requesterName || "",
          requesterEmail: data.requesterEmail || "",
          recipientName: data.recipientName || "",
          recipientDistrict: data.recipientDistrict || "",
          recipientUpazila: data.recipientUpazila || "",
          hospitalName: data.hospitalName || "",
          fullAddress: data.fullAddress || "",
          bloodGroup: data.bloodGroup || "",
          donationDate: toDateInputValue(data.donationDate),
          donationTime: data.donationTime || "",
          requestMessage: data.requestMessage || "",
        });
        setErrorMessage("");
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not load donation request."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadExistingRequest();
    return () => controller.abort();
  }, [apiUrl, requestId]);

  const districtOptions = useMemo(() => {
    const names = BD_DISTRICTS.map((d) => d.name);
    if (form.recipientDistrict && !names.includes(form.recipientDistrict)) {
      return [form.recipientDistrict, ...names];
    }
    return names;
  }, [form.recipientDistrict]);

  const upazilaOptions = useMemo(() => {
    const found = BD_DISTRICTS.find((d) => d.name === form.recipientDistrict);
    const list = found ? [...found.upazilas] : [];
    if (form.recipientUpazila && !list.includes(form.recipientUpazila)) {
      return [form.recipientUpazila, ...list];
    }
    return list;
  }, [form.recipientDistrict, form.recipientUpazila]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!requestId) return;
    setErrorMessage("");
    setSuccessMessage("");

    if (
      !form.recipientName.trim() ||
      !form.recipientDistrict ||
      !form.recipientUpazila ||
      !form.hospitalName.trim() ||
      !form.fullAddress.trim() ||
      !form.bloodGroup ||
      !form.donationDate ||
      !form.donationTime ||
      !form.requestMessage.trim()
    ) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    setSaving(true);
    try {
      const response = await authFetch(
        `${apiUrl}/api/donation-requests/${requestId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientName: form.recipientName.trim(),
            recipientDistrict: form.recipientDistrict,
            recipientUpazila: form.recipientUpazila,
            hospitalName: form.hospitalName.trim(),
            fullAddress: form.fullAddress.trim(),
            bloodGroup: form.bloodGroup,
            donationDate: form.donationDate,
            donationTime: form.donationTime,
            requestMessage: form.requestMessage.trim(),
          }),
        }
      );

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Failed to update donation request."
        );
      }

      setSuccessMessage("Donation request updated successfully!");
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold mb-2">
            <span>Update Blood Request</span>
          </span>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface">
            Edit Donation Request
          </h1>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 shadow-md">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-12 rounded-xl bg-light-surface-container-low" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-12 rounded-xl bg-light-surface-container-low" />
              <div className="h-12 rounded-xl bg-light-surface-container-low" />
              <div className="h-12 rounded-xl bg-light-surface-container-low" />
              <div className="h-12 rounded-xl bg-light-surface-container-low" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {successMessage && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-success-container text-on-success-container px-4 py-3 font-body text-[14px]"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                  <span>{successMessage}</span>
                </div>
                <Link
                  href="/dashboard"
                  className="rounded-full bg-light-surface px-4 py-1 font-label text-[12.5px] font-semibold text-on-success-container shadow-xs"
                >
                  Return to Dashboard
                </Link>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
              >
                <AlertCircle className="w-5 h-5 text-light-primary shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Read-only requester details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4">
              <div>
                <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Requester Name (Read Only)
                </label>
                <input
                  type="text"
                  value={form.requesterName}
                  readOnly
                  className="mt-1 w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] text-light-on-surface-variant cursor-not-allowed"
                />
              </div>
              <div>
                <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Requester Email (Read Only)
                </label>
                <input
                  type="email"
                  value={form.requesterEmail}
                  readOnly
                  className="mt-1 w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] text-light-on-surface-variant cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-recipientName"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Recipient Name
                </label>
                <div className="relative">
                  <User className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="edit-recipientName"
                    type="text"
                    required
                    value={form.recipientName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, recipientName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-bloodGroup"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Blood Group
                </label>
                <div className="relative">
                  <Droplet className="w-4.5 h-4.5 text-light-primary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="edit-bloodGroup"
                    required
                    value={form.bloodGroup}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bloodGroup: e.target.value }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none"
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

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-district"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Recipient District
                </label>
                <div className="relative">
                  <MapPin className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="edit-district"
                    required
                    value={form.recipientDistrict}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        recipientDistrict: e.target.value,
                        recipientUpazila: "",
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none"
                  >
                    <option value="">Select district</option>
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-upazila"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Recipient Upazila
                </label>
                <div className="relative">
                  <Navigation className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="edit-upazila"
                    required
                    disabled={!form.recipientDistrict}
                    value={form.recipientUpazila}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        recipientUpazila: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none disabled:bg-light-surface-container-low"
                  >
                    <option value="">Select upazila</option>
                    {upazilaOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-hospital"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Hospital Name
                </label>
                <div className="relative">
                  <Building2 className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="edit-hospital"
                    type="text"
                    required
                    value={form.hospitalName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, hospitalName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-address"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Full Address
                </label>
                <input
                  id="edit-address"
                  type="text"
                  required
                  value={form.fullAddress}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fullAddress: e.target.value }))
                  }
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-date"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Donation Date
                </label>
                <div className="relative">
                  <Calendar className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="edit-date"
                    type="date"
                    required
                    value={form.donationDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, donationDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-time"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Donation Time
                </label>
                <div className="relative">
                  <Clock className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="edit-time"
                    type="time"
                    required
                    value={form.donationTime}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, donationTime: e.target.value }))
                    }
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-message"
                className="font-label text-[13px] font-semibold text-light-on-surface flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4 text-light-primary" />
                <span>Request Message</span>
              </label>
              <textarea
                id="edit-message"
                rows={4}
                required
                value={form.requestMessage}
                onChange={(e) =>
                  setForm((p) => ({ ...p, requestMessage: e.target.value }))
                }
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] focus:border-light-primary focus:outline-none resize-y"
              />
            </div>

            <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-end gap-3">
              <Link
                href="/dashboard/my-donation-requests"
                className="rounded-full border border-light-outline-variant bg-light-surface px-6 py-3 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>
                  {saving ? "Updating..." : "Update Donation Request"}
                </span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
