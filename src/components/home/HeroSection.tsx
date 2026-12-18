import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  HeartHandshake,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative bg-light-surface pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-low border border-light-primary-container px-4 py-1.5 font-label text-[13px] leading-[18px] font-semibold tracking-[0.1px] text-light-primary">
              <Heart className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span>Be Someone&apos;s Lifeline ❤️</span>
            </span>

            <h1 className="font-display text-[34px] leading-[42px] sm:text-[44px] sm:leading-[52px] lg:text-[56px] lg:leading-[64px] font-extrabold tracking-[-0.6px] lg:tracking-[-1.2px] text-light-on-surface text-balance">
              Your One Drop Can{" "}
              <span className="text-light-primary">Save a Life</span>.
            </h1>

            <p className="font-body text-[17px] sm:text-[18px] leading-[28px] text-light-on-surface-variant max-w-xl text-pretty">
              Join BloodNest and connect with generous blood donors. Your simple
              act of kindness can give someone another chance at life.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold shadow-md hover:bg-light-secondary hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color,box-shadow] duration-150"
              >
                <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                <span>Join as a Donor</span>
              </Link>

              <Link
                href="/search"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface text-light-primary border border-light-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold hover:bg-light-surface-container-low hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color] duration-150"
              >
                <Search className="w-5 h-5" aria-hidden="true" />
                <span>Search Donors</span>
              </Link>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <span
                className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-success-container text-success shrink-0"
                aria-hidden="true"
              >
                <ShieldCheck className="w-4 h-4" />
              </span>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                Join thousands of heroes making a difference across all 64
                districts.
              </p>
            </div>
          </div>

          {/* Right Column: Hero Photo + Floating Stat Cards */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-light-outline-variant bg-light-surface-container-low">
              <Image
                src="/images/hero-donor.jpg"
                alt="A friendly blood donor smiling while donating blood in a clean, bright medical clinic"
                width={760}
                height={520}
                className="w-full h-80 sm:h-96 lg:h-[440px] object-cover"
                priority
              />
            </div>

            {/* Floating Card 1: Active Donors */}
            <div className="hidden sm:flex items-center gap-3 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant px-4 py-3 shadow-lg absolute -top-5 -left-4 lg:-left-6 z-10">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-success-container text-success shrink-0"
                aria-hidden="true"
              >
                <Users className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full bg-success"
                    aria-hidden="true"
                  />
                  <span className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface tabular-nums">
                    1,200+
                  </span>
                </div>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                  Active Donors
                </p>
              </div>
            </div>

            {/* Floating Card 2: Lives Saved */}
            <div className="hidden sm:flex items-center gap-3 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant px-4 py-3 shadow-lg absolute bottom-6 -left-4 lg:-left-8 z-10">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-primary-container text-light-primary shrink-0"
                aria-hidden="true"
              >
                <HeartPulse className="w-5 h-5" />
              </span>
              <div>
                <span className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface tabular-nums block">
                  850+
                </span>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                  Lives Saved
                </p>
              </div>
            </div>

            {/* Floating Card 3: Districts Covered */}
            <div className="hidden sm:flex items-center gap-3 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant px-4 py-3 shadow-lg absolute -bottom-5 right-4 lg:right-6 z-10">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low text-light-primary shrink-0"
                aria-hidden="true"
              >
                <MapPin className="w-5 h-5" />
              </span>
              <div>
                <span className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface tabular-nums block">
                  64
                </span>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                  Districts Covered
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
