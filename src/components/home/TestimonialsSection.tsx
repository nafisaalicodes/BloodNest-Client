import Image from "next/image";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Samira Chowdhury",
    role: "Recipient Family, Dhaka",
    quote:
      '"When my father needed urgent O+ blood late at night, BloodNest connected us with two verified donors within twenty minutes. We will always be grateful."',
    avatar: "/images/avatar-samira.jpg",
  },
  {
    name: "Mahmudul Hasan",
    role: "Regular Donor, Chattogram",
    quote:
      '"I have donated four times through BloodNest. Knowing exactly which hospital needs help nearby makes giving blood effortless and deeply rewarding."',
    avatar: "/images/avatar-mahmudul.jpg",
  },
  {
    name: "Dr. Tahmina Akter",
    role: "Volunteer Coordinator, Sylhet",
    quote:
      '"As a community coordinator, BloodNest saves us hours of phone calls. Everything from district search to request status is clear and reliable."',
    avatar: "/images/avatar-tahmina.jpg",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="bg-light-surface-container-low py-16 lg:py-20 border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-3">
          <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-surface text-balance">
            Stories That Inspire Hope
          </h2>
          <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-surface-variant text-pretty">
            Real moments from donors and families connected through BloodNest.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="h-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-7 shadow-sm flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-4">
                <div
                  className="flex items-center gap-1 text-warning"
                  aria-label="5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="font-body text-[16px] leading-[24px] text-light-on-surface-variant text-pretty">
                  {item.quote}
                </p>
              </div>

              <footer className="flex items-center gap-3 pt-4 border-t border-light-outline-variant">
                <Image
                  src={item.avatar}
                  alt={`Portrait of ${item.name}`}
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-full object-cover shrink-0 border border-light-outline-variant"
                />
                <div>
                  <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    {item.name}
                  </h3>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                    {item.role}
                  </p>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
