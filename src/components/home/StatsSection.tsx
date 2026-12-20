import { ClipboardList, Droplet, Map, Users } from "lucide-react";

const STATS = [
  {
    value: "1,200+",
    label: "Registered Donors",
    icon: Users,
  },
  {
    value: "850+",
    label: "Successful Donations",
    icon: Droplet,
  },
  {
    value: "500+",
    label: "Blood Requests",
    icon: ClipboardList,
  },
  {
    value: "64",
    label: "Districts Covered",
    icon: Map,
  },
];

export default function StatsSection() {
  return (
    <section
      className="bg-light-surface-container-low py-14 lg:py-16 border-y border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <article
                key={stat.label}
                className="h-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex items-center gap-4"
              >
                <div
                  className="w-14 h-14 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="font-headline text-[28px] leading-[36px] font-bold tracking-[-0.4px] text-light-on-surface tabular-nums">
                    {stat.value}
                  </h2>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                    {stat.label}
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