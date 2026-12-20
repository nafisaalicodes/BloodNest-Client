"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Droplet,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LayoutList,
  Lock,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const DASHBOARD_NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard Home",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Profile",
    href: "/dashboard/profile",
    icon: User,
  },
  {
    label: "My Donation Requests",
    href: "/dashboard/my-donation-requests",
    icon: LayoutList,
  },
  {
    label: "Create Donation Request",
    href: "/dashboard/create-donation-request",
    icon: PlusCircle,
  },
];

const PUBLIC_QUICK_LINKS: NavItem[] = [
  {
    label: "Pending Requests",
    href: "/donation-requests",
    icon: HeartHandshake,
  },
  {
    label: "Search Donors",
    href: "/search",
    icon: Search,
  },
  {
    label: "Funding",
    href: "/funding",
    icon: Wallet,
  },
  {
    label: "Public Home",
    href: "/",
    icon: Home,
    exact: true,
  },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "BN").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function getPageTitle(pathname: string, role?: string | null): string {
  if (pathname === "/dashboard") {
    if (role === "admin") return "Admin Dashboard";
    if (role === "volunteer") return "Volunteer Dashboard";
    return "Donor Dashboard";
  }
  if (pathname.startsWith("/dashboard/profile")) return "My Profile";
  if (pathname.startsWith("/dashboard/all-users")) return "All Users";
  if (pathname.startsWith("/dashboard/all-blood-donation-request")) {
    return "All Blood Donation Requests";
  }
  if (pathname.startsWith("/dashboard/my-donation-requests")) {
    return "My Donation Requests";
  }
  if (pathname.startsWith("/dashboard/create-donation-request")) {
    return "Create Donation Request";
  }
  return "Dashboard";
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen flex bg-light-surface-container-low text-light-on-background">
        <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-light-outline-variant bg-light-surface-container-lowest p-6 animate-pulse space-y-6">
          <div className="h-10 w-40 rounded-lg bg-light-surface-container" />
          <div className="h-24 rounded-2xl bg-light-surface-container-low" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-11 rounded-xl bg-light-surface-container-low"
              />
            ))}
          </div>
        </aside>
        <div className="flex-1 p-6 sm:p-10 animate-pulse space-y-6">
          <div className="h-12 w-72 rounded-xl bg-light-surface-container" />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant"
              />
            ))}
          </div>
          <div className="h-80 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
        </div>
      </div>
    );
  }

  if (!session || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface-container-low px-4 py-16 text-light-on-background">
        <div className="max-w-md w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-[24px] font-bold text-light-on-surface">
            Dashboard Access Required
          </h1>
          <p className="mt-2 font-body text-[15px] leading-[23px] text-light-on-surface-variant">
            Please login to your BloodNest account to open your dashboard,
            manage your profile, and track donation requests.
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
      </div>
    );
  }

  const isNavActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <Link
            href="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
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
            <div>
              <span className="font-headline text-[20px] leading-[24px] font-bold tracking-tight text-light-on-surface block">
                BloodNest
              </span>
              <span className="font-label text-[11px] font-semibold text-light-primary uppercase tracking-wider">
                Dashboard
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-2 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Section Card in Sidebar */}
        <Link
          href="/dashboard/profile"
          onClick={() => setSidebarOpen(false)}
          className="block rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-4 hover:border-light-primary/40 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full border-2 border-light-primary-container bg-light-primary text-light-on-primary flex items-center justify-center overflow-hidden shrink-0">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name || "User avatar"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-headline text-[15px] font-bold">
                  {getInitials(user.name, user.email)}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-headline text-[15px] font-bold text-light-on-surface truncate">
                {user.name || "BloodNest Member"}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                {user.email}
              </p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-container text-light-on-primary-container px-2.5 py-0.5 font-mono text-[12px] font-bold">
              <Droplet className="w-3 h-3" aria-hidden="true" />
              <span>{user.bloodGroup || "Donor"}</span>
            </span>
            <span className="inline-flex items-center rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-0.5 font-label text-[11px] font-semibold capitalize text-light-on-surface-variant">
              {user.role || "donor"}
            </span>
          </div>
        </Link>

        {/* Primary Dashboard Navigation */}
        <nav className="space-y-1.5" aria-label="Dashboard navigation">
          <p className="px-3 font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
            Workspace
          </p>
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-label text-[14px] font-semibold transition-all ${
                  active
                    ? "bg-light-primary text-light-on-primary shadow-sm"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Admin & Volunteer Management Links */}
        {(user.role === "admin" || user.role === "volunteer") && (
          <nav
            className="space-y-1.5 pt-2 border-t border-light-outline-variant"
            aria-label="Management navigation"
          >
            <p className="px-3 font-label text-[11px] font-semibold uppercase tracking-wider text-light-primary flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{user.role === "admin" ? "Admin Controls" : "Volunteer Controls"}</span>
            </p>
            {user.role === "admin" && (
              <Link
                href="/dashboard/all-users"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-label text-[14px] font-semibold transition-all ${
                  pathname.startsWith("/dashboard/all-users")
                    ? "bg-light-primary text-light-on-primary shadow-sm"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
                }`}
              >
                <Users className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
                <span className="truncate">All Users</span>
              </Link>
            )}
            <Link
              href="/dashboard/all-blood-donation-request"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-label text-[14px] font-semibold transition-all ${
                pathname.startsWith("/dashboard/all-blood-donation-request")
                  ? "bg-light-primary text-light-on-primary shadow-sm"
                  : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
              }`}
            >
              <ClipboardList className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
              <span className="truncate">All Donation Requests</span>
            </Link>
          </nav>
        )}

        {/* Quick Platform Links */}
        <nav className="space-y-1.5 pt-2 border-t border-light-outline-variant" aria-label="Platform navigation">
          <p className="px-3 font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
            Explore BloodNest
          </p>
          {PUBLIC_QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2 font-label text-[13.5px] font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary transition-colors"
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout Button */}
      <div className="pt-4 border-t border-light-outline-variant">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-2 rounded-full border border-light-primary/30 bg-light-primary-container/50 text-light-primary px-4 py-2.5 font-label text-[14px] font-semibold hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{loggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full flex bg-light-surface-container-low text-light-on-background">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:sticky lg:top-0 lg:h-screen shrink-0 border-r border-light-outline-variant bg-light-surface-container-lowest p-5 overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile & Tablet Slide-over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-light-surface-container-lowest border-r border-light-outline-variant p-5 overflow-y-auto shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Full-width Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container hover:text-light-primary transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <p className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant hidden sm:block">
                {user.role === "admin"
                  ? "BloodNest Admin Governance"
                  : user.role === "volunteer"
                    ? "BloodNest Volunteer Dispatch"
                    : "BloodNest Donor Portal"}
              </p>
              <h2 className="font-headline text-[16px] sm:text-[18px] font-bold text-light-on-surface truncate">
                {getPageTitle(pathname, user.role)}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/dashboard/create-donation-request"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-[13px] font-semibold shadow-xs hover:bg-light-secondary transition-colors"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>New Request</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-2 font-label text-[13px] font-semibold text-light-on-surface hover:border-light-primary/40 hover:text-light-primary transition-colors"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Home</span>
            </Link>

            <Link
              href="/dashboard/profile"
              title={user.name || "My Profile"}
              className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low pl-1 pr-3 py-1 hover:border-light-primary/40 transition-colors"
            >
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name || "Avatar"}
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary text-light-on-primary font-headline text-[11px] font-bold">
                  {getInitials(user.name, user.email)}
                </span>
              )}
              <span className="hidden md:inline font-label text-[13px] font-semibold text-light-on-surface max-w-[110px] truncate">
                {user.name}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
