import { HeartHandshake, SearchCheck, UserPlus } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Register as a Donor",
    description:
      "Create your account in minutes with your blood group, district, and upazila so nearby patients can reach you.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Find Blood Fast",
    description:
      "Search verified donors by blood group and location or browse urgent hospital donation requests.",
    icon: SearchCheck,
  },
  {
    step: "03",
    title: "Save a Life",
    description:
      "Coordinate directly with families and hospital coordinators to donate safely when every minute counts.",
    icon: HeartHandshake,
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-light-surface py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-3">
          <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-surface text-balance">
            Saving Lives Is Easier Than You Think
          </h2>
          <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-surface-variant text-pretty">
            Three simple steps to make a life-changing difference.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                className="h-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col gap-5"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="w-14 h-14 rounded-lg bg-light-surface-container-low text-light-primary flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[13px] font-semibold tabular-nums">
                    {item.step}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-headline text-[20px] leading-[28px] font-bold tracking-[-0.2px] text-light-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-[16px] leading-[24px] text-light-on-surface-variant text-pretty">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
