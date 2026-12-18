"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Droplet,
  Eye,
  EyeOff,
  HeartPulse,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { BD_DISTRICTS, BLOOD_GROUPS } from "@/data/bd-locations";
import { authClient } from "@/lib/auth-client";

const DONOR_PERKS = [
  {
    title: "Automatic Donor Profile",
    subtitle: "Registered accounts start active with the Donor role.",
    icon: ShieldCheck,
  },
  {
    title: "District & Upazila Matching",
    subtitle: "Patients nearby can locate your blood group quickly.",
    icon: MapPin,
  },
  {
    title: "Save Up to 3 Lives",
    subtitle: "Respond whenever nearby hospitals need urgent support.",
    icon: HeartPulse,
  },
];

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarStatus, setAvatarStatus] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const availableUpazilas = useMemo(() => {
    const found = BD_DISTRICTS.find((d) => d.name === district);
    return found ? found.upazilas : [];
  }, [district]);

  const handleDistrictChange = (selectedDistrict: string) => {
    setDistrict(selectedDistrict);
    setUpazila("");
    if (errorMessage) setErrorMessage("");
  };

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Avatar image must be smaller than 5 MB.");
      return;
    }

    setErrorMessage("");
    setAvatarStatus("");

    const localPreviewUrl = URL.createObjectURL(file);
    setAvatarPreview(localPreviewUrl);

    const imgbbApiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!imgbbApiKey) {
      setAvatarStatus(
        "Image selected for preview. Set NEXT_PUBLIC_IMGBB_API_KEY in .env to upload to ImgBB, or paste an image URL below."
      );
      return;
    }

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${imgbbApiKey}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error?.message || "Failed to upload avatar to ImgBB."
        );
      }

      const hostedUrl = result.data?.display_url || result.data?.url || "";
      setAvatarUrl(hostedUrl);
      setAvatarPreview(hostedUrl);
      setAvatarStatus("Avatar uploaded to ImgBB successfully.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "ImgBB upload failed.";
      setErrorMessage(msg);
      setAvatarStatus("");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const clearAvatar = () => {
    setAvatarUrl("");
    setAvatarPreview("");
    setAvatarStatus("");
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!bloodGroup) {
      setErrorMessage("Please select your blood group.");
      return;
    }

    if (!district || !upazila) {
      setErrorMessage("Please select both your district and upazila.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Password and confirm password do not match.");
      return;
    }

    if (uploadingAvatar) {
      setErrorMessage("Please wait for your avatar upload to finish.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: avatarUrl.trim() || undefined,
        bloodGroup,
        district,
        upazila,
      });

      if (error) {
        setErrorMessage(error.message || "Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      setSuccessMessage("Account created successfully! Redirecting...");
      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("An error occurred during registration. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
      <Navbar />

      <main className="flex-1 py-10 lg:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-xl">
            {/* Left Editorial Showcase Panel */}
            <aside className="lg:col-span-4 relative bg-gradient-to-br from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary p-8 sm:p-9 flex flex-col justify-between gap-8 overflow-hidden">
              <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                aria-hidden="true"
              >
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern
                      id="bloodnest-register-pattern"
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
                    fill="url(#bloodnest-register-pattern)"
                  />
                </svg>
              </div>

              <div className="relative z-10 flex flex-col gap-6">
                <span className="inline-flex items-center gap-2 self-start rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1.5 font-label text-[12px] font-semibold">
                  <Droplet className="w-4 h-4" aria-hidden="true" />
                  <span>Become a Blood Donor</span>
                </span>

                <div className="flex flex-col gap-3">
                  <h2 className="font-headline text-[28px] leading-[36px] font-bold tracking-[-0.5px] text-light-on-primary">
                    One Registration Can Save Lives
                  </h2>
                  <p className="font-body text-[15px] leading-[24px] text-light-on-primary/90">
                    Create your BloodNest donor profile in under a minute and
                    help patients find compatible blood near their hospital.
                  </p>
                </div>

                <div className="flex flex-col gap-3.5 pt-1">
                  {DONOR_PERKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex items-start gap-3.5 rounded-xl bg-light-on-primary/10 border border-light-on-primary/15 p-3.5"
                      >
                        <span
                          className="w-9 h-9 rounded-lg bg-light-on-primary/20 flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <Icon className="w-4.5 h-4.5" />
                        </span>
                        <div>
                          <p className="font-headline text-[14px] font-bold text-light-on-primary">
                            {item.title}
                          </p>
                          <p className="font-body text-[13px] leading-[19px] text-light-on-primary/85">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="relative z-10 pt-5 border-t border-light-on-primary/20 flex flex-wrap items-center justify-between gap-3">
                <p className="font-body text-[14px] text-light-on-primary/90">
                  Already a donor?
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-full bg-light-surface text-light-primary px-5 py-2 font-label text-[13px] font-semibold shadow-sm hover:bg-light-surface-container-low transition-colors"
                >
                  <span>Login In</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </aside>

            {/* Right Registration Form Panel */}
            <div className="lg:col-span-8 p-6 sm:p-10">
              <div className="mb-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-primary-container px-3 py-1 font-label text-[12px] font-semibold text-light-primary mb-3">
                  Donor Registration
                </span>
                <h1 className="font-headline text-[28px] leading-[36px] lg:text-[32px] lg:leading-[40px] font-bold tracking-[-0.4px] text-light-on-surface">
                  Create Your Donor Account
                </h1>
                <p className="mt-1.5 font-body text-[15px] leading-[22px] text-light-on-surface-variant">
                  Complete your details below. New accounts are registered with
                  active donor access.
                </p>
              </div>

              <form onSubmit={handleRegister} className="flex flex-col gap-5">
                {/* Avatar Upload (ImgBB) */}
                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="relative w-18 h-18 rounded-full border-2 border-light-primary-container bg-light-surface-container-lowest flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                      {avatarPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarPreview}
                          alt="Selected avatar preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User
                          className="w-8 h-8 text-light-outline"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <label
                          htmlFor="avatar-file"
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
                            {uploadingAvatar
                              ? "Uploading to ImgBB..."
                              : "Upload Avatar (ImgBB)"}
                          </span>
                        </label>
                        <input
                          id="avatar-file"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleAvatarFileChange}
                          className="sr-only"
                        />

                        {(avatarPreview || avatarUrl) && (
                          <button
                            type="button"
                            onClick={clearAvatar}
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-label text-[12px] font-semibold text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <input
                        type="url"
                        id="avatar"
                        aria-label="Avatar image URL"
                        placeholder="Or paste your ImgBB / avatar image URL (optional)"
                        value={avatarUrl}
                        onChange={(e) => {
                          setAvatarUrl(e.target.value);
                          setAvatarPreview(e.target.value);
                          setAvatarStatus("");
                        }}
                        className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                      />

                      {avatarStatus && (
                        <p className="font-body text-[12px] text-light-on-surface-variant">
                          {avatarStatus}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="name"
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
                        type="text"
                        id="name"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errorMessage) setErrorMessage("");
                        }}
                        required
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="email"
                      className="font-label text-[13px] font-semibold text-light-on-surface"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="email"
                        id="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMessage) setErrorMessage("");
                        }}
                        required
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Blood Group, District & Upazila */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="bloodGroup"
                      className="font-label text-[13px] font-semibold text-light-on-surface"
                    >
                      Blood Group
                    </label>
                    <select
                      id="bloodGroup"
                      value={bloodGroup}
                      onChange={(e) => {
                        setBloodGroup(e.target.value);
                        if (errorMessage) setErrorMessage("");
                      }}
                      required
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                    >
                      <option value="">Select blood group</option>
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="district"
                      className="font-label text-[13px] font-semibold text-light-on-surface"
                    >
                      District
                    </label>
                    <select
                      id="district"
                      value={district}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      required
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                    >
                      <option value="">Select district</option>
                      {BD_DISTRICTS.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="upazila"
                      className="font-label text-[13px] font-semibold text-light-on-surface"
                    >
                      Upazila
                    </label>
                    <select
                      id="upazila"
                      value={upazila}
                      onChange={(e) => {
                        setUpazila(e.target.value);
                        if (errorMessage) setErrorMessage("");
                      }}
                      disabled={!district}
                      required
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors disabled:bg-light-surface-container-low disabled:text-light-outline"
                    >
                      <option value="">
                        {district ? "Select upazila" : "Select district first"}
                      </option>
                      {availableUpazilas.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Password & Confirm Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="password"
                      className="font-label text-[13px] font-semibold text-light-on-surface"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        autoComplete="new-password"
                        placeholder="Min. 8 characters"
                        minLength={8}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errorMessage) setErrorMessage("");
                        }}
                        required
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-11 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4.5 h-4.5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4.5 h-4.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="confirm_password"
                      className="font-label text-[13px] font-semibold text-light-on-surface"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirm_password"
                        name="confirm_password"
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (errorMessage) setErrorMessage("");
                        }}
                        required
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-11 pr-11 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4.5 h-4.5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4.5 h-4.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
                  >
                    <AlertCircle
                      className="w-4.5 h-4.5 shrink-0 mt-0.5 text-light-primary"
                      aria-hidden="true"
                    />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {successMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl bg-success-container text-on-success-container px-4 py-3 font-body text-[14px]"
                  >
                    <CheckCircle2
                      className="w-4.5 h-4.5 shrink-0 mt-0.5 text-success"
                      aria-hidden="true"
                    />
                    <span>{successMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || uploadingAvatar}
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color,box-shadow] duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  <UserPlus className="w-4.5 h-4.5" aria-hidden="true" />
                  <span>
                    {loading ? "Creating Account..." : "Join as a Donor"}
                  </span>
                </button>
              </form>

              <div className="mt-7 pt-6 border-t border-light-outline-variant text-center">
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-label font-semibold text-light-primary hover:text-light-secondary hover:underline"
                  >
                    Login here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
