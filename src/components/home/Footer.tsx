import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

function FacebookBrandIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
    </svg>
  );
}

function XBrandIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramBrandIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinBrandIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer id="footer" className="bg-ink-navy text-light-on-primary pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-light-on-surface-variant/30">
          {/* Brand & Description */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2.5 w-fit">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface p-1 overflow-hidden">
                <Image
                  src="/BloodNest Logo.png"
                  alt="BloodNest Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain"
                />
              </span>
              <div>
                <span className="font-headline text-[20px] leading-[28px] font-bold tracking-tight text-light-on-primary block">
                  BloodNest
                </span>
                <span className="font-label text-[12px] leading-[16px] font-semibold text-light-primary-container">
                  Every Drop Builds Hope.
                </span>
              </div>
            </Link>

            <p className="font-body text-[14px] leading-[22px] text-light-outline max-w-sm">
              A trusted blood donation and donor connection platform uniting
              volunteers, hospitals, and families across all 64 districts.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BloodNest on Facebook"
                className="w-9 h-9 rounded-full bg-light-on-primary/10 hover:bg-light-primary flex items-center justify-center transition-colors duration-150"
              >
                <FacebookBrandIcon className="w-4 h-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BloodNest on X"
                className="w-9 h-9 rounded-full bg-light-on-primary/10 hover:bg-light-primary flex items-center justify-center transition-colors duration-150"
              >
                <XBrandIcon className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BloodNest on Instagram"
                className="w-9 h-9 rounded-full bg-light-on-primary/10 hover:bg-light-primary flex items-center justify-center transition-colors duration-150"
              >
                <InstagramBrandIcon className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BloodNest on LinkedIn"
                className="w-9 h-9 rounded-full bg-light-on-primary/10 hover:bg-light-primary flex items-center justify-center transition-colors duration-150"
              >
                <LinkedinBrandIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-primary">
              Quick Links
            </h3>
            <ul className="flex flex-col gap-2.5 font-body text-[14px] leading-[20px] text-light-outline">
              <li>
                <Link
                  href="/"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/donation-requests"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Donation Requests
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Search Donors
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Join as a Donor
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Donor Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-primary">
              Useful Links
            </h3>
            <ul className="flex flex-col gap-2.5 font-body text-[14px] leading-[20px] text-light-outline">
              <li>
                <Link
                  href="/#how-it-works"
                  className="hover:text-light-on-primary transition-colors"
                >
                  How BloodNest Works
                </Link>
              </li>
              <li>
                <Link
                  href="/#awareness"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Donor Eligibility Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/#why-bloodnest"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Blood Compatibility Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-primary">
              Contact Us
            </h3>
            <ul className="flex flex-col gap-3 font-body text-[14px] leading-[20px] text-light-outline">
              <li className="flex items-center gap-2.5">
                <Mail
                  className="w-4 h-4 text-soft-red shrink-0"
                  aria-hidden="true"
                />
                <a
                  href="mailto:support@bloodnest.org"
                  className="hover:text-light-on-primary transition-colors"
                >
                  support@bloodnest.org
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="w-4 h-4 text-soft-red shrink-0"
                  aria-hidden="true"
                />
                <a
                  href="tel:+8801711000123"
                  className="tabular-nums hover:text-light-on-primary transition-colors"
                >
                  +880 1711-000123
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-soft-red shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>House 42, Road 11, Dhanmondi, Dhaka 1209</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-light-outline font-body text-[14px] leading-[20px]">
          <p>© 2026 BloodNest. All rights reserved.</p>
          <p>Built for communities, powered by generous donors.</p>
        </div>
      </div>
    </footer>
  );
}
