import Link from "next/link";

export default function CtaBanner() {
  return (
    <section
      className="relative bg-gradient-to-r from-brand-red to-light-secondary text-light-on-primary py-16 lg:py-20 overflow-hidden"
    >
      {/* Subtle Heart & Blood-Drop Background Pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        aria-hidden="true"
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="bloodnest-pattern"
              width="96"
              height="96"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M24 14C24 14 14 25 14 32C14 37.5 18.5 42 24 42C29.5 42 34 37.5 34 32C34 25 24 14 24 14Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M72 78C72 78 62 71.5 62 65C62 61.5 64.7 59 68 59C70 59 71.4 60 72 61.5C72.6 60 74 59 76 59C79.3 59 82 61.5 82 65C82 71.5 72 78 72 78Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#bloodnest-pattern)" />
        </svg>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center gap-6">
        <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-primary text-balance">
          Be a Hero. Donate Blood. Save Lives.
        </h2>
        <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-primary/95 max-w-2xl text-pretty">
          Someone out there is waiting for a donor like you. Join our community
          today and stand ready to help families in urgent need.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface text-light-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold shadow-md hover:bg-light-surface-container-low hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
          >
            Join as a Donor
          </Link>
          <Link
            href="/donation-requests"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-transparent text-light-on-primary border border-light-on-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold hover:bg-light-on-primary/10 hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
          >
            Explore Blood Requests
          </Link>
        </div>
      </div>
    </section>
  );
}