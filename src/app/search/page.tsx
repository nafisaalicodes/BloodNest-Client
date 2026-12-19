"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Droplet,
  Home,
  Mail,
  MapPin,
  Navigation,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
import { BD_DISTRICTS, BLOOD_GROUPS } from "@/data/bd-locations";

interface DonorItem {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role?: string;
  status?: string;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "BN").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function SearchDonorsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-background">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto animate-pulse space-y-6">
              <div className="h-40 rounded-2xl bg-light-surface-container" />
              <div className="h-32 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant" />
            </div>
          </main>
        }
      >
        <SearchDonorsContent />
      </Suspense>
      <Footer />
    </div>
  );
}

function SearchDonorsContent() {
  const searchParams = useSearchParams();
  const initialBloodGroup = searchParams.get("bloodGroup") || "";
  const validInitialGroup = BLOOD_GROUPS.includes(
    initialBloodGroup as (typeof BLOOD_GROUPS)[number]
  )
    ? initialBloodGroup
    : "";

  const [bloodGroup, setBloodGroup] = useState(validInitialGroup);
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [donors, setDonors] = useState<DonorItem[]>([]);
  const [lastCriteria, setLastCriteria] = useState<{
    bloodGroup: string;
    district: string;
    upazila: string;
  } | null>(null);

  const availableUpazilas = useMemo(() => {
    const found = BD_DISTRICTS.find((d) => d.name === district);
    return found ? found.upazilas : [];
  }, [district]);

  const handleDistrictChange = (selected: string) => {
    setDistrict(selected);
    setUpazila("");
    if (errorMessage) setErrorMessage("");
  };

  const handleSearch = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (!bloodGroup && !district && !upazila) {
      setErrorMessage(
        "Please select at least a Blood Group or District before searching."
      );
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const params = new URLSearchParams();
    if (bloodGroup) params.set("bloodGroup", bloodGroup);
    if (district) params.set("district", district);
    if (upazila) params.set("upazila", upazila);

    setLoading(true);
    setHasSearched(true);
    setLastCriteria({ bloodGroup, district, upazila });

    try {
      const response = await fetch(
        `${apiUrl}/api/users/search-donors?${params.toString()}`,
        { cache: "no-store" }
      );
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to search donors.");
      }

      setDonors(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setDonors([]);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to connect to the BloodNest server."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    setHasSearched(false);
    setDonors([]);
    setLastCriteria(null);
    setErrorMessage("");
  };

  return (
    <main className="flex-1">
      {/* Editorial Hero Banner */}
      <section className="relative bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] text-light-on-primary py-12 lg:py-16 overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden="true"
        >
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="search-hero-pattern"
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
              fill="url(#search-hero-pattern)"
            />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-light-on-primary/15 border border-light-on-primary/25 px-3.5 py-1 font-label text-[12px] font-semibold">
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Public Donor Directory</span>
              </span>
              <h1 className="font-headline text-[30px] leading-[38px] lg:text-[42px] lg:leading-[50px] font-extrabold tracking-[-0.6px] text-light-on-primary text-balance">
                Search Verified Blood Donors
              </h1>
              <p className="font-body text-[16px] lg:text-[17px] leading-[26px] text-light-on-primary/90 text-pretty">
                Filter active donors across all 64 districts by blood group,
                district, and upazila to connect quickly during medical
                emergencies.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/donation-requests"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface text-light-primary px-6 py-3 font-label text-[14px] font-semibold shadow-md hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
              >
                <span>Pending Requests</span>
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

      {/* Search Form Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-20">
        <form
          onSubmit={handleSearch}
          className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-7 shadow-lg space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            {/* Blood Group */}
            <div className="lg:col-span-3 flex flex-col gap-1.5">
              <label
                htmlFor="search-bloodGroup"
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
                  id="search-bloodGroup"
                  value={bloodGroup}
                  onChange={(e) => {
                    setBloodGroup(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                >
                  <option value="">Any blood group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* District */}
            <div className="lg:col-span-3 flex flex-col gap-1.5">
              <label
                htmlFor="search-district"
                className="font-label text-[13px] font-semibold text-light-on-surface"
              >
                District
              </label>
              <div className="relative">
                <MapPin
                  className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="search-district"
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                >
                  <option value="">Any district</option>
                  {BD_DISTRICTS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Upazila */}
            <div className="lg:col-span-3 flex flex-col gap-1.5">
              <label
                htmlFor="search-upazila"
                className="font-label text-[13px] font-semibold text-light-on-surface"
              >
                Upazila
              </label>
              <div className="relative">
                <Navigation
                  className="w-4.5 h-4.5 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="search-upazila"
                  value={upazila}
                  disabled={!district}
                  onChange={(e) => {
                    setUpazila(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 disabled:bg-light-surface-container-low disabled:text-light-outline"
                >
                  <option value="">
                    {district ? "Any upazila" : "Select district first"}
                  </option>
                  {availableUpazilas.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search & Reset Buttons */}
            <div className="lg:col-span-3 flex items-center gap-2.5">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 font-label text-[15px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color] duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Search className="w-4.5 h-4.5" aria-hidden="true" />
                <span>{loading ? "Searching..." : "Search"}</span>
              </button>

              {(hasSearched || bloodGroup || district || upazila) && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset search"
                  aria-label="Reset search"
                  className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary/40 hover:text-light-primary transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4.5 h-4.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl bg-light-primary-container text-light-on-primary-container border border-light-primary/20 px-4 py-3 font-body text-[14px]"
            >
              <AlertCircle
                className="w-4.5 h-4.5 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}
        </form>
      </section>

      {/* Results Area (Hidden before Search Button is clicked) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {!hasSearched ? (
          <div className="rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 sm:p-14 text-center max-w-2xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-5">
              <Users className="w-8 h-8" aria-hidden="true" />
            </div>
            <h2 className="font-headline text-[24px] leading-[32px] font-bold text-light-on-surface">
              Ready to Find a Matching Donor
            </h2>
            <p className="mt-2.5 font-body text-[15px] leading-[24px] text-light-on-surface-variant">
  Select a Blood Group, District, or Upazila above and click{" "}
  <strong className="text-light-primary">Search</strong>{" "}
  to view matching active donors.
</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container text-on-success-container px-3.5 py-1.5 font-label text-[12px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Only Active Donors Shown</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant px-3.5 py-1.5 font-label text-[12px] font-semibold">
                <MapPin className="w-3.5 h-3.5 text-light-primary" />
                <span>64 Districts Supported</span>
              </span>
            </div>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-56 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 animate-pulse flex flex-col justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-light-surface-container" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-2/3 rounded bg-light-surface-container" />
                    <div className="h-3.5 w-1/2 rounded bg-light-surface-container-low" />
                  </div>
                </div>
                <div className="h-12 rounded-xl bg-light-surface-container-low" />
              </div>
            ))}
          </div>
        ) : donors.length === 0 ? (
          <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center max-w-lg mx-auto shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-4">
              <Droplet className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="font-headline text-[22px] font-bold text-light-on-surface">
              No Matching Donors Found
            </h2>
            <p className="mt-2 font-body text-[14px] leading-[22px] text-light-on-surface-variant">
              No active donors matched{" "}
              {lastCriteria?.bloodGroup ? (
                <strong>{lastCriteria.bloodGroup}</strong>
              ) : (
                "your criteria"
              )}
              {lastCriteria?.district ? ` in ${lastCriteria.district}` : ""}
              {lastCriteria?.upazila ? ` (${lastCriteria.upazila})` : ""}. Try
              broadening the upazila or district filter, or post an urgent
              blood request.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Reset Search
              </button>
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-[14px] font-semibold hover:bg-light-secondary transition-colors"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Create Blood Request</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Results Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[24px] font-bold text-light-on-surface">
                  Matching Donors ({donors.length})
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  Showing verified active donors matching{" "}
                  {[
                    lastCriteria?.bloodGroup &&
                      `Blood Group ${lastCriteria.bloodGroup}`,
                    lastCriteria?.district,
                    lastCriteria?.upazila,
                  ]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>

              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex items-center gap-2 rounded-full bg-light-surface border border-light-primary text-light-primary px-5 py-2 font-label text-[13px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Post Urgent Request</span>
              </Link>
            </div>

            {/* Matching Donor Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {donors.map((donor) => (
                <article
                  key={donor._id}
                  className="h-full bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <header className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-14 rounded-full border-2 border-light-primary-container bg-light-primary-container text-light-on-primary-container flex items-center justify-center overflow-hidden shrink-0">
                          {donor.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={donor.avatar}
                              alt={donor.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-headline text-[18px] font-bold">
                              {getInitials(donor.name, donor.email)}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface truncate">
                              {donor.name}
                            </h3>
                            <BadgeCheck
                              className="w-4 h-4 text-light-primary shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-success-container text-on-success-container px-2.5 py-0.5 font-label text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-success" />
                            <span>Active Donor</span>
                          </span>
                        </div>
                      </div>

                      <span className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-mono text-[15px] font-bold shrink-0 shadow-xs">
                        {donor.bloodGroup}
                      </span>
                    </header>

                    <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 space-y-2 text-[14px] text-light-on-surface-variant">
                      <div className="flex items-center gap-2.5">
                        <MapPin
                          className="w-4 h-4 text-light-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {donor.district}, {donor.upazila}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Mail
                          className="w-4 h-4 text-light-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{donor.email}</span>
                      </div>
                    </div>
                  </div>

                  <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <a
                      href={`mailto:${donor.email}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary-container text-light-on-primary-container px-4 py-2 font-label text-[13px] font-semibold hover:bg-light-primary hover:text-light-on-primary transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Contact Donor</span>
                    </a>

                    <Link
                      href="/dashboard/create-donation-request"
                      className="font-label text-[13px] font-semibold text-light-primary hover:text-light-secondary hover:underline"
                    >
                      Request Blood
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
