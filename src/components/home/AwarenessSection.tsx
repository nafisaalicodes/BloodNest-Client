import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  Clock,
  HeartPulse,
  ShieldPlus,
} from "lucide-react";

const AWARENESS_PILLARS = [
  {
    title: "1 Donation = 3 Lives",
    description:
      "A single unit of whole blood can be separated into red cells, plasma, and platelets to help up to three patients.",
    icon: HeartPulse,
  },
  {
    title: "Just 10–15 Minutes",
    description:
      "The actual blood draw takes around 10 minutes, and your body naturally replenishes fluid volume within 24–48 hours.",
    icon: Clock,
  },
  {
    title: "Free Mini Health Check",
    description:
      "Every donation includes a quick screening for hemoglobin, blood pressure, and pulse before you give.",
    icon: Activity,
  },
  {
    title: "Safe 90-Day Interval",
    description:
      "Healthy adults can safely donate whole blood every 3 months, helping maintain steady hospital reserves year-round.",
    icon: ShieldPlus,
  },
];

const ELIGIBILITY_TIPS = [
  "Aged between 18 and 60 years old",
  "Minimum body weight of 50 kg (110 lbs)",
  "At least 90 days since your previous blood donation",
  "Well-rested, hydrated, and eaten a healthy meal beforehand",
];

export default function AwarenessSection() {
  return (
    <section
      id="awareness"
      className="bg-light-surface-container-low py-16 lg:py-20 border-t border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-3">
          <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-surface text-balance">
            Blood Donation Awareness
          </h2>
          <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-surface-variant text-pretty">
            Blood cannot be manufactured — it only comes from generous people
            like you. Know the facts and prepare for your next safe donation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {AWARENESS_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="h-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col gap-4"
              >
                <div
                  className="w-12 h-12 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-headline text-[18px] leading-[26px] font-bold text-light-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Readiness Checklist Card */}
        <div className="mt-10 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
          <div className="flex flex-col gap-3 max-w-2xl">
            <h3 className="font-headline text-[20px] leading-[28px] font-bold text-light-on-surface">
              Quick Donor Readiness Checklist
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              {ELIGIBILITY_TIPS.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-2.5 font-body text-[14px] leading-[20px] text-light-on-surface-variant"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-success shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="shrink-0">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
            >
              Join as a Donor
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
