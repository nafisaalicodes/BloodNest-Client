import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "Who can register as a blood donor?",
    answer:
      "Healthy adults aged 18 to 60 weighing at least 50 kg who have not donated blood in the past 90 days can register as verified donors on BloodNest.",
    defaultOpen: true,
  },
  {
    question: "How can I request blood?",
    answer:
      'Click "Search Donors" or visit Donation Requests, enter the patient\'s blood group, hospital name, district, and needed date, and your request is shared with matching donors right away.',
  },
  {
    question: "Is BloodNest free to use?",
    answer:
      "Yes. Registering as a donor, searching for blood, and posting urgent donation requests are completely free for everyone.",
  },
  {
    question: "How do I find donors in my area?",
    answer:
      "Use Search Donors to filter by blood group, district, and upazila. You will see available donors near your hospital with clear contact and availability details.",
  },
  {
    question: "Can I update my donor profile?",
    answer:
      "Yes. Sign in to your BloodNest account anytime to visit your Dashboard and update your district, contact details, or current availability status.",
  },
];

export default function FaqSection() {
  return (
    <section id="faq" className="bg-light-surface py-16 lg:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 flex flex-col gap-3">
          <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-surface text-balance">
            Frequently Asked Questions
          </h2>
          <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-surface-variant text-pretty">
            Everything you need to know about donating or requesting blood on
            BloodNest.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              name="bloodnest-faq"
              open={faq.defaultOpen}
              className="group bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm"
            >
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface">
                <span>{faq.question}</span>
                <ChevronDown
                  className="w-5 h-5 text-light-on-surface-variant shrink-0 group-open:rotate-180 transition-transform duration-200"
                  aria-hidden="true"
                />
              </summary>
              <div className="pt-3 text-light-on-surface-variant font-body text-[16px] leading-[24px]">
                <p>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
