"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Droplet,
  HeartHandshake,
  Lock,
  Navigation,
  Search,
  Zap,
} from "lucide-react";

const FEATURES = [
  {
    title: "Verified Donor Community",
    description:
      "Every donor profile is screened with up-to-date eligibility, blood group, and district verification.",
    icon: BadgeCheck,
  },
  {
    title: "Easy Donor Search",
    description:
      "Filter active donors by blood group, district, and upazila in just a few clicks.",
    icon: Search,
  },
  {
    title: "Fast Blood Request System",
    description:
      "Publish urgent hospital requests and connect with nearby eligible donors immediately.",
    icon: Zap,
  },
  {
    title: "Secure User Accounts",
    description:
      "Privacy-first donor profiles powered by modern authentication that keep personal details protected.",
    icon: Lock,
  },
  {
    title: "Location-Based Search",
    description:
      "Pinpoint available donors across all 64 districts and local upazilas near your hospital.",
    icon: Navigation,
  },
  {
    title: "Community Support",
    description:
      "Dedicated volunteers and coordinators guiding donors and families at every step.",
    icon: HeartHandshake,
  },
];

type BloodType = "O-" | "O+" | "A-" | "A+" | "B-" | "B+" | "AB-" | "AB+";

const COMPATIBILITY: Record<
  BloodType,
  { donateTo: BloodType[]; receiveFrom: BloodType[]; note: string }
> = {
  "O-": {
    donateTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    receiveFrom: ["O-"],
    note: "Universal Red Cell Donor — critically needed in trauma & emergencies.",
  },
  "O+": {
    donateTo: ["O+", "A+", "B+", "AB+"],
    receiveFrom: ["O-", "O+"],
    note: "Most common blood type, helping nearly 80% of hospital recipients.",
  },
  "A-": {
    donateTo: ["A-", "A+", "AB-", "AB+"],
    receiveFrom: ["O-", "A-"],
    note: "Essential for A and AB patients requiring Rh-negative blood.",
  },
  "A+": {
    donateTo: ["A+", "AB+"],
    receiveFrom: ["O-", "O+", "A-", "A+"],
    note: "High daily demand for surgeries and ongoing clinical care.",
  },
  "B-": {
    donateTo: ["B-", "B+", "AB-", "AB+"],
    receiveFrom: ["O-", "B-"],
    note: "Rare Rh-negative group where every registered donor matters.",
  },
  "B+": {
    donateTo: ["B+", "AB+"],
    receiveFrom: ["O-", "O+", "B-", "B+"],
    note: "Widely needed across general wards and maternity care units.",
  },
  "AB-": {
    donateTo: ["AB-", "AB+"],
    receiveFrom: ["O-", "A-", "B-", "AB-"],
    note: "Universal plasma donor and rarest Rh-negative type.",
  },
  "AB+": {
    donateTo: ["AB+"],
    receiveFrom: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    note: "Universal Red Cell Recipient and universal plasma donor.",
  },
};

const BLOOD_GROUPS = Object.keys(COMPATIBILITY) as BloodType[];

export default function FeaturedSection() {
  const [selectedGroup, setSelectedGroup] = useState<BloodType>("O+");
  const info = COMPATIBILITY[selectedGroup];

  return (
    <section id="why-bloodnest" className="bg-light-surface py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-3">
          <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-surface text-balance">
            Why Choose BloodNest?
          </h2>
          <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-surface-variant text-pretty">
            Built for speed, safety, and trust when every minute matters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="h-full bg-light-surface-container-low rounded-xl border border-light-outline-variant p-6 hover:bg-light-surface-container transition-colors duration-200 flex items-start gap-4"
              >
                <div
                  className="w-12 h-12 rounded-lg bg-light-surface-container-lowest text-light-primary flex items-center justify-center shrink-0 shadow-sm"
                  aria-hidden="true"
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    {feature.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                    {feature.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Featured Widget: Blood Group Compatibility Explorer */}
        <div className="mt-12 rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-6 sm:p-8 lg:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold">
                <Droplet className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Featured Compatibility Guide</span>
              </span>
              <h3 className="font-headline text-[24px] leading-[32px] font-bold tracking-[-0.3px] text-light-on-surface">
                Check Blood Group Compatibility
              </h3>
              <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant">
                Select a blood type to immediately view compatible donors and
                recipients, then find matching donors near your hospital.
              </p>

              <div
                className="grid grid-cols-4 gap-2.5 pt-1"
                role="tablist"
                aria-label="Select blood group"
              >
                {BLOOD_GROUPS.map((group) => {
                  const isActive = selectedGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedGroup(group)}
                      className={`rounded-xl py-2.5 font-mono text-[14px] font-bold border transition-all duration-150 cursor-pointer ${
                        isActive
                          ? "bg-light-primary text-light-on-primary border-light-primary shadow-sm"
                          : "bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary/50 hover:text-light-primary"
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-light-primary-container text-light-on-primary-container font-mono text-[18px] font-bold">
                    {selectedGroup}
                  </span>
                  <div>
                    <h4 className="font-headline text-[18px] font-bold text-light-on-surface">
                      Blood Type {selectedGroup}
                    </h4>
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      {info.note}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/search?bloodGroup=${encodeURIComponent(selectedGroup)}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-[13px] font-semibold hover:bg-light-secondary transition-colors"
                >
                  <span>Find {selectedGroup} Donors</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg bg-light-surface-container-low p-4 border border-light-outline-variant">
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant mb-2.5">
                    Can Donate To
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {info.donateTo.map((g) => (
                      <span
                        key={g}
                        className="inline-flex items-center rounded-full bg-light-primary-container text-light-on-primary-container px-2.5 py-0.5 font-mono text-[12px] font-bold"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-light-surface-container-low p-4 border border-light-outline-variant">
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant mb-2.5">
                    Can Receive From
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {info.receiveFrom.map((g) => (
                      <span
                        key={g}
                        className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-2.5 py-0.5 font-mono text-[12px] font-bold"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
