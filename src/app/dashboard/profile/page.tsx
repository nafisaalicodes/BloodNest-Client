"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Droplet,
  Edit3,
  Home,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Navigation,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { BD_DISTRICTS, BLOOD_GROUPS } from "@/data/bd-locations";
import { authClient } from "@/lib/auth-client";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  bloodGroup?: string | null;
  district?: string | null;
  upazila?: string | null;
  role?: string | null;
  status?: string | null;
};

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "BN").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfilePage() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user as ProfileUser | undefined;

  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
        <Navbar />
        <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto animate-pulse space-y-6">
            <div className="h-10 w-64 rounded-xl bg-light-surface-container" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 h-96 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
              <div className="lg:col-span-8 h-96 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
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
              Sign In Required
            </h1>
            <p className="mt-2 font-body text-[15px] leading-[23px] text-light-on-surface-variant">
              Please login to view and update your BloodNest donor profile.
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
        <ProfileForm
          key={`${user.id}-${user.name}-${user.bloodGroup}-${user.district}-${user.upazila}-${user.image ?? ""}`}
          user={user}
          onProfileUpdated={async () => {
            await refetch();
          }}
        />
      </main>
      <Footer />
    </div>
  );
}

function ProfileForm({
  user,
  onProfileUpdated,
}: {
  user: ProfileUser;
  onProfileUpdated: () => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [formData, setFormData] = useState({
    name: user.name || "",
    image: user.image || "",
    bloodGroup: user.bloodGroup || "",
    district: user.district || "",
    upazila: user.upazila || "",
  });

  const [avatarPreview, setAvatarPreview] = useState(user.image || "");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const districtOptions = useMemo(() => {
    const names = BD_DISTRICTS.map((d) => d.name);
    if (formData.district && !names.includes(formData.district)) {
      return [formData.district, ...names];
    }
    return names;
  }, [formData.district]);

  const upazilaOptions = useMemo(() => {
    const found = BD_DISTRICTS.find((d) => d.name === formData.district);
    const list = found ? [...found.upazilas] : [];
    if (formData.upazila && !list.includes(formData.upazila)) {
      return [formData.upazila, ...list];
    }
    return list;
  }, [formData.district, formData.upazila]);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setErrorMessage("");
    setSuccessMessage("");

    if (name === "district") {
      setFormData((prev) => ({
        ...prev,
        district: value,
        upazila: "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image file must be smaller than 5 MB.");
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);

    const imgbbApiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!imgbbApiKey) {
      setErrorMessage(
        "NEXT_PUBLIC_IMGBB_API_KEY is not configured in .env. Please paste an image URL instead."
      );
      return;
    }

    setUploadingAvatar(true);
    try {
      const payload = new FormData();
      payload.append("image", file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${imgbbApiKey}`,
        {
          method: "POST",
          body: payload,
        }
      );

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error?.message || "Failed to upload avatar to ImgBB."
        );
      }

      const hostedUrl = result.data?.display_url || result.data?.url || "";
      setFormData((prev) => ({ ...prev, image: hostedUrl }));
      setAvatarPreview(hostedUrl);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to upload avatar."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!formData.name.trim()) {
      setErrorMessage("Full name is required.");
      return;
    }
    if (!formData.bloodGroup) {
      setErrorMessage("Please select your blood group.");
      return;
    }
    if (!formData.district || !formData.upazila) {
      setErrorMessage("Please select both district and upazila.");
      return;
    }
    if (uploadingAvatar) {
      setErrorMessage("Please wait for the avatar upload to finish.");
      return;
    }

    try {
      setIsSaving(true);

      const result = await authClient.updateUser({
        name: formData.name.trim(),
        image: formData.image.trim() || undefined,
        bloodGroup: formData.bloodGroup,
        district: formData.district,
        upazila: formData.upazila,
      });

      if (result.error) {
        setErrorMessage(result.error.message || "Failed to update profile.");
        return;
      }

      await onProfileUpdated();
      setIsEditing(false);
      setSuccessMessage("Your donor profile has been updated successfully!");
    } catch (error) {
      console.error("Profile Update Error:", error);
      setErrorMessage("Something went wrong while updating your profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      image: user.image || "",
      bloodGroup: user.bloodGroup || "",
      district: user.district || "",
      upazila: user.upazila || "",
    });
    setAvatarPreview(user.image || "");
    setErrorMessage("");
    setIsEditing(false);
  };

  const isActive = (user.status || "active") === "active";

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BloodNest Dashboard • Personal Profile</span>
          </span>
          <h1 className="font-headline text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.5px] text-light-on-surface">
            My Donor Profile
          </h1>
          <p className="mt-1 font-body text-[15px] text-light-on-surface-variant">
            Keep your blood group and location up to date so nearby patients
            can connect with you.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-5 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:border-light-primary/40 hover:text-light-primary hover:bg-light-surface-container-low transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Go to Home</span>
          </Link>

          {!isEditing ? (
            <button
              type="button"
              onClick={() => {
                setSuccessMessage("");
                setErrorMessage("");
                setIsEditing(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 transition-[transform,background-color] duration-150 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-primary text-light-primary px-5 py-2.5 font-label text-[14px] font-semibold hover:bg-light-primary-container/40 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Split Profile Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Digital Donor Pass Card */}
        <aside className="lg:col-span-4 rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-md">
          {/* Crimson Pass Header */}
          <div className="relative h-32 bg-gradient-to-br from-brand-red via-light-secondary to-[#8E1616] p-5 text-light-on-primary overflow-hidden">
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              aria-hidden="true"
            >
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern
                    id="donor-card-pattern"
                    width="64"
                    height="64"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M18 10C18 10 10 19 10 25C10 29.5 13.5 33 18 33C22.5 33 26 29.5 26 25C26 19 18 10 18 10Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                  </pattern>
                </defs>
                <rect
                  width="100%"
                  height="100%"
                  fill="url(#donor-card-pattern)"
                />
              </svg>
            </div>

            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-light-on-primary/90">
                BloodNest Donor Pass
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-label text-[11px] font-semibold ${
                  isActive
                    ? "bg-success-container text-on-success-container"
                    : "bg-warning-container text-on-warning-container"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isActive ? "bg-success" : "bg-warning"
                  }`}
                />
                <span className="capitalize">{user.status || "active"}</span>
              </span>
            </div>
          </div>

          {/* Avatar + Identity */}
          <div className="px-6 pb-6">
            <div className="-mt-12 relative z-10 flex items-end justify-between gap-3 mb-4">
              <div className="w-24 h-24 rounded-full border-4 border-light-surface-container-lowest bg-light-primary-container text-light-on-primary-container shadow-md overflow-hidden flex items-center justify-center shrink-0">
                {avatarPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarPreview}
                    alt={formData.name || "User Avatar"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-headline text-[28px] font-extrabold">
                    {getInitials(formData.name, user.email)}
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-mono text-[15px] font-bold shadow-sm">
                <Droplet className="w-4 h-4" aria-hidden="true" />
                <span>{formData.bloodGroup || "N/A"}</span>
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface truncate">
                  {formData.name || user.name}
                </h2>
                <BadgeCheck
                  className="w-5 h-5 text-light-primary shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="font-body text-[14px] text-light-on-surface-variant truncate">
                {user.email}
              </p>
              <div className="pt-1">
                <span className="inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-0.5 font-label text-[12px] font-semibold text-light-on-surface capitalize">
                  Role: {user.role || "donor"}
                </span>
              </div>
            </div>

            {/* Pass Metadata */}
            <div className="mt-6 pt-5 border-t border-light-outline-variant space-y-3">
              <div className="flex items-center justify-between text-[14px]">
                <span className="flex items-center gap-2 text-light-on-surface-variant font-body">
                  <MapPin
                    className="w-4 h-4 text-light-primary"
                    aria-hidden="true"
                  />
                  District
                </span>
                <span className="font-headline font-semibold text-light-on-surface">
                  {formData.district || "Not set"}
                </span>
              </div>

              <div className="flex items-center justify-between text-[14px]">
                <span className="flex items-center gap-2 text-light-on-surface-variant font-body">
                  <Navigation
                    className="w-4 h-4 text-light-primary"
                    aria-hidden="true"
                  />
                  Upazila
                </span>
                <span className="font-headline font-semibold text-light-on-surface">
                  {formData.upazila || "Not set"}
                </span>
              </div>
            </div>

            {/* Quick Navigation Footer */}
            <div className="mt-6 pt-5 border-t border-light-outline-variant flex flex-col gap-2.5">
              <Link
                href="/"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface px-4 py-2.5 font-label text-[13px] font-semibold hover:border-light-primary/40 hover:text-light-primary transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Return to Homepage</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Column: Profile Details & Edit Form */}
        <section className="lg:col-span-8 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-light-on-surface">
                Personal &amp; Donor Information
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                {isEditing
                  ? "Update your fields below and click Save Changes."
                  : 'Click "Edit Profile" above to update your name, avatar, blood group, or location.'}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[12px] font-semibold ${
                isEditing
                  ? "bg-warning-container text-on-warning-container"
                  : "bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isEditing ? "bg-warning" : "bg-light-primary"
                }`}
              />
              <span>{isEditing ? "Editing Mode" : "View Mode"}</span>
            </span>
          </div>

          {successMessage && (
            <div
              role="status"
              className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-success-container text-on-success-container px-4 py-3.5 font-body text-[14px]"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-success shrink-0"
                  aria-hidden="true"
                />
                <span>{successMessage}</span>
              </div>
              <Link
                href="/"
                className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full bg-light-surface text-on-success-container px-4 py-1.5 font-label text-[13px] font-semibold shadow-sm hover:bg-light-surface-container-low transition-colors shrink-0"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Go to Home</span>
              </Link>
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

          <form onSubmit={handleSave} className="space-y-6">
            {/* Avatar Editor (Visible in Editing Mode) */}
            {isEditing && (
              <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-[13px] font-semibold text-light-on-surface">
                      Profile Avatar
                    </p>
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      Upload via ImgBB or paste a direct image URL.
                    </p>
                  </div>

                  <label
                    htmlFor="profile-avatar-upload"
                    className="inline-flex items-center gap-2 rounded-full bg-light-surface border border-light-primary text-light-primary px-4 py-2 font-label text-[13px] font-semibold hover:bg-light-primary-container/40 transition-colors cursor-pointer"
                  >
                    {uploadingAvatar ? (
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {uploadingAvatar ? "Uploading..." : "Upload New Photo"}
                    </span>
                  </label>
                  <input
                    id="profile-avatar-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleAvatarUpload}
                    disabled={isSaving || uploadingAvatar}
                    className="sr-only"
                  />
                </div>

                <input
                  type="url"
                  name="image"
                  placeholder="https://i.ibb.co/..."
                  value={formData.image}
                  onChange={(e) => {
                    handleInputChange(e);
                    setAvatarPreview(e.target.value);
                  }}
                  disabled={isSaving}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profile-name"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    required
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors disabled:bg-light-surface-container-low disabled:text-light-on-surface/85 disabled:cursor-default"
                  />
                </div>
              </div>

              {/* Email (Read-only) */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profile-email"
                  className="font-label text-[13px] font-semibold text-light-on-surface flex items-center justify-between"
                >
                  <span>Email Address</span>
                  <span className="font-body text-[11px] font-normal text-light-on-surface-variant flex items-center gap-1">
                    <Lock className="w-3 h-3" aria-hidden="true" />
                    Read-only
                  </span>
                </label>
                <div className="relative">
                  <Mail
                    className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-email"
                    type="email"
                    value={user.email || ""}
                    disabled
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface-variant cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Blood Group */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profile-bloodGroup"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Blood Group
                </label>
                <select
                  id="profile-bloodGroup"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleInputChange}
                  disabled={!isEditing || isSaving}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors disabled:bg-light-surface-container-low disabled:text-light-on-surface/85 disabled:cursor-default"
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profile-district"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  District
                </label>
                <select
                  id="profile-district"
                  name="district"
                  value={formData.district}
                  onChange={handleInputChange}
                  disabled={!isEditing || isSaving}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors disabled:bg-light-surface-container-low disabled:text-light-on-surface/85 disabled:cursor-default"
                >
                  <option value="">Select district</option>
                  {districtOptions.map((districtName) => (
                    <option key={districtName} value={districtName}>
                      {districtName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upazila */}
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="profile-upazila"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Upazila
                </label>
                <select
                  id="profile-upazila"
                  name="upazila"
                  value={formData.upazila}
                  onChange={handleInputChange}
                  disabled={!isEditing || isSaving || !formData.district}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors disabled:bg-light-surface-container-low disabled:text-light-on-surface/85 disabled:cursor-default"
                >
                  <option value="">
                    {formData.district
                      ? "Select upazila"
                      : "Select district first"}
                  </option>
                  {upazilaOptions.map((upazilaName) => (
                    <option key={upazilaName} value={upazilaName}>
                      {upazilaName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              {isEditing ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSaving || uploadingAvatar}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 transition-[transform,background-color] duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-6 py-3 font-label text-[15px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span>Cancel</span>
                  </button>
                </div>
              ) : (
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Your donor profile is ready. You can edit details or return to
                  the homepage anytime.
                </p>
              )}

              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface border border-light-primary text-light-primary px-6 py-3 font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Go to Home</span>
              </Link>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
