"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Droplet,
  LayoutDashboard,
  LogOut,
  UserRound,
  Menu,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const PUBLIC_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Search Donors", href: "/search" },
  { label: "Contact Us", href: "/#contact" },
];

const AUTH_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Search Donors", href: "/search" },
  { label: "Funding", href: "/funding" },
  { label: "Contact Us", href: "/#contact" },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "BN").trim();
  const parts = source.split(/\s+/);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export default function Navbar() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user;
  const navLinks = user ? AUTH_NAV_LINKS : PUBLIC_NAV_LINKS;

  // Close Dropdown on Outside Click
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Logout Handler
  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await authClient.signOut();

      setDropdownOpen(false);
      setMobileMenuOpen(false);

      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-center justify-between h-20 gap-4">

          {/* Left: Logo + Brand Name */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-low border border-light-primary-container shadow-sm overflow-hidden p-1">
              <Image
                src="/BloodNest Logo.png"
                alt="BloodNest Logo"
                width={36}
                height={36}
                className="w-full h-full object-contain"
                priority
              />
            </span>

            <span className="font-headline text-[20px] leading-[28px] font-bold tracking-tight text-light-on-surface">
              BloodNest
            </span>
          </Link>

          {/* Center: Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7"
            aria-label="Primary navigation"
          >
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`font-label text-[15px] leading-[20px] font-semibold transition-colors duration-150 ${
                  item.href === "/"
                    ? "text-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Auth Actions */}
          <div className="flex items-center gap-3">

            {isPending ? (
              <div
                className="hidden sm:flex items-center gap-3"
                aria-hidden="true"
              >
                <div className="h-10 w-20 rounded-full bg-light-surface-container-low animate-pulse" />
                <div className="h-10 w-32 rounded-full bg-light-surface-container animate-pulse" />
              </div>
            ) : user ? (

              /* Desktop User Dropdown */
              <div className="relative hidden sm:block" ref={dropdownRef}>

                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-1.5 pr-3 py-1.5 shadow-sm hover:border-light-primary/40 hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 cursor-pointer"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name || "User avatar"}
                      width={34}
                      height={34}
                      className="w-8.5 h-8.5 rounded-full object-cover"
                    />
                  ) : (
                    <span className="inline-flex items-center justify-center w-8.5 h-8.5 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] font-bold">
                      {getInitials(user.name, user.email)}
                    </span>
                  )}

                  <span className="font-label text-[14px] font-semibold text-light-on-surface max-w-[130px] truncate">
                    {user.name || "Donor"}
                  </span>

                  <ChevronDown
                    className={`w-4 h-4 text-light-on-surface-variant transition-transform duration-150 ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div
                    role="menu"
                    aria-label="User menu"
                    className="absolute right-0 mt-2 w-64 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-xl p-2 z-50"
                  >

                    {/* User Information */}
                    <div className="px-3 py-2.5 border-b border-light-outline-variant mb-1.5">

                      <p className="font-headline text-[15px] font-bold text-light-on-surface truncate">
                        {user.name || "BloodNest Member"}
                      </p>

                      <p className="font-body text-[13px] text-light-on-surface-variant truncate">
                        {user.email}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">

                        {user.bloodGroup && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-container text-light-on-primary-container px-2.5 py-0.5 font-mono text-[12px] font-bold">
                            <Droplet className="w-3 h-3" aria-hidden="true" />
                            {user.bloodGroup}
                          </span>
                        )}

                        {user.role && (
                          <span className="inline-flex items-center rounded-full bg-light-surface-container-low text-light-on-surface-variant px-2.5 py-0.5 font-label text-[12px] font-semibold capitalize">
                            {user.role}
                          </span>
                        )}

                      </div>
                    </div>

                    {/* Dashboard */}
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                      <span>Dashboard</span>
                    </Link>

                    {/* Profile */}
                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors"
                    >
                      <UserRound className="w-4 h-4" aria-hidden="true" />
                      <span>Profile</span>
                    </Link>

                    {/* Logout */}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2.5 font-label text-[14px] font-semibold text-light-primary hover:bg-light-primary-container/60 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {loggingOut ? "Logging out..." : "Logout"}
                      </span>
                    </button>

                  </div>
                )}
              </div>

            ) : (

              /* Login / Register Buttons */
              <div className="hidden sm:flex items-center gap-3">

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-full bg-transparent text-light-on-surface px-4 py-2.5 font-label text-[15px] leading-[20px] font-semibold hover:bg-light-surface-container-low hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color,box-shadow] duration-150"
                >
                  Join as a Donor
                </Link>

              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

          </div>
        </div>

        {/* Mobile Hamburger Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            className="lg:hidden pb-6 pt-3 border-t border-light-outline-variant"
          >

            <nav
              className="flex flex-col gap-2 mb-4"
              aria-label="Mobile navigation"
            >
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-md font-label text-[15px] font-semibold transition-colors ${
                    item.href === "/"
                      ? "text-light-primary bg-light-surface-container-low"
                      : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Mobile User Menu */}
            {user ? (
              <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant sm:hidden">

                {/* User Information */}
                <div className="flex items-center gap-3 px-2 py-1.5">

                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name || "User avatar"}
                      width={36}
                      height={36}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] font-bold">
                      {getInitials(user.name, user.email)}
                    </span>
                  )}

                  <div className="min-w-0">
                    <p className="font-headline text-[14px] font-bold text-light-on-surface truncate">
                      {user.name || "Donor"}
                    </p>

                    <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                      {user.email}
                    </p>

                    <div className="flex gap-2 text-xs mt-1">
                      {user.bloodGroup && <span>{user.bloodGroup}</span>}
                      {user.role && (
                        <span className="capitalize">{user.role}</span>
                      )}
                    </div>
                  </div>

                </div>

                {/* Mobile Dashboard */}
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface px-5 py-2.5 font-label text-[15px] font-semibold hover:bg-light-surface-container-low"
                >
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  Dashboard
                </Link>

                {/* Mobile Profile */}
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface px-5 py-2.5 font-label text-[15px] font-semibold hover:bg-light-surface-container-low"
                >
                  <UserRound className="w-4 h-4" aria-hidden="true" />
                  Profile
                </Link>

                {/* Mobile Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-[15px] font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>

              </div>
            ) : (

              /* Mobile Login / Register */
              <div className="flex flex-col sm:hidden gap-2.5">

                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface px-5 py-2.5 font-label text-[15px] font-semibold"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-[15px] font-semibold shadow-sm"
                >
                  Join as a Donor
                </Link>

              </div>
            )}

          </div>
        )}

      </div>
    </header>
  );
}