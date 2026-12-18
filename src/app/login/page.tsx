"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Droplet,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  LogIn,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { authClient } from "@/lib/auth-client";

const TRUST_HIGHLIGHTS = [
  {
    title: "64 Districts Connected",
    subtitle: "Reach verified blood donors across Bangladesh.",
    icon: MapPin,
  },
  {
    title: "Direct Donor Matching",
    subtitle: "Respond to urgent hospital requests in minutes.",
    icon: Droplet,
  },
  {
    title: "Protected & Role-Based",
    subtitle: "Secure session & JWT authentication for every user.",
    icon: ShieldCheck,
  },
];

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const signedInUser = data?.user as { status?: string } | undefined;
      if (signedInUser?.status === "blocked") {
        await authClient.signOut();
        setErrorMessage(
          "Your account has been blocked. Please contact the BloodNest admin."
        );
        setLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("Unable to sign in right now. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
      <Navbar />

      <main className="flex-1 py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-xl">
            {/* Left Editorial Showcase Panel */}
            <aside className="lg:col-span-5 relative bg-gradient-to-br from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary p-8 sm:p-10 flex flex-col justify-between gap-8 overflow-hidden">
              <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                aria-hidden="true"
              >
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern
                      id="bloodnest-login-pattern"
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
                    fill="url(#bloodnest-login-pattern)"
                  />
                </svg>
              </div>

              <div className="relative z-10 flex flex-col gap-6">
                <span className="inline-flex items-center gap-2 self-start rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1.5 font-label text-[12px] font-semibold">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                  <span>Donor &amp; Volunteer Portal</span>
                </span>

                <div className="flex flex-col gap-3">
                  <h2 className="font-headline text-[28px] leading-[36px] lg:text-[34px] lg:leading-[42px] font-bold tracking-[-0.5px] text-light-on-primary">
                    Welcome Back, Lifesaver
                  </h2>
                  <p className="font-body text-[15px] leading-[24px] text-light-on-primary/90">
                    Sign in to manage your donor availability, respond to urgent
                    blood requests, and support families in need.
                  </p>
                </div>

                <div className="flex flex-col gap-3.5 pt-2">
                  {TRUST_HIGHLIGHTS.map((item) => {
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
                  New to BloodNest?
                </p>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-light-surface text-light-primary px-5 py-2 font-label text-[13px] font-semibold shadow-sm hover:bg-light-surface-container-low transition-colors"
                >
                  <span>Join as a Donor</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </aside>

            {/* Right Login Form Panel */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
              <div className="max-w-md w-full mx-auto">
                <div className="mb-8">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-primary-container px-3 py-1 font-label text-[12px] font-semibold text-light-primary mb-3">
                    Account Login In
                  </span>
                  <h1 className="font-headline text-[28px] leading-[36px] lg:text-[32px] lg:leading-[40px] font-bold tracking-[-0.4px] text-light-on-surface">
                    Login to BloodNest
                  </h1>
                  <p className="mt-2 font-body text-[15px] leading-[22px] text-light-on-surface-variant">
                    Enter your registered email and password to access your
                    account.
                  </p>
                </div>

                <form onSubmit={handleLogin} className="flex flex-col gap-5">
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
                        autoComplete="current-password"
                        placeholder="Enter your password"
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

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color,box-shadow] duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    <LogIn className="w-4.5 h-4.5" aria-hidden="true" />
                    <span>{loading ? "Logging in..." : "Login"}</span>
                  </button>
                </form>

                <div className="mt-7 pt-6 border-t border-light-outline-variant text-center">
                  <p className="font-body text-[14px] text-light-on-surface-variant">
                    Don&apos;t have a donor account yet?{" "}
                    <Link
                      href="/register"
                      className="font-label font-semibold text-light-primary hover:text-light-secondary hover:underline"
                    >
                      Register here
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
