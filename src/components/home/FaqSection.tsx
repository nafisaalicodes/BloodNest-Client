"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Plus,
  Minus,
  HeartHandshake,
  MessageCircleHeart,
  Sparkles,
} from "lucide-react";

const FAQS = [
  {
    id: "01",
    question: "Who can register as a blood donor?",
    answer:
      "Healthy adults aged 18 to 60 weighing at least 50 kg who have not donated blood in the past 90 days can register as verified donors on BloodNest.",
  },
  {
    id: "02",
    question: "How can I request blood?",
    answer:
      'Click "Search Donors" or visit Donation Requests, enter the patient\'s blood group, hospital name, district, and needed date, and your request is shared with matching donors right away.',
  },
  {
    id: "03",
    question: "Is BloodNest free to use?",
    answer:
      "Yes. Registering as a donor, searching for blood, and posting urgent donation requests are completely free for everyone.",
  },
  {
    id: "04",
    question: "How do I find donors in my area?",
    answer:
      "Use Search Donors to filter by blood group, district, and upazila. You will see available donors near your hospital with clear contact and availability details.",
  },
  {
    id: "05",
    question: "Can I update my donor profile?",
    answer:
      "Yes. Sign in to your BloodNest account anytime to visit your Dashboard and update your district, contact details, or current availability status.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      className="relative bg-[#FFF9F7] py-16 sm:py-20 lg:py-24 overflow-hidden"
      aria-label="Frequently Asked Questions"
    >
      {/* Subtle Background Glows (Matches How It Works section) */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 right-0 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(198,40,40,0.06),transparent_70%)]" />
        <div className="absolute bottom-0 left-0 w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(242,160,160,0.16),transparent_70%)]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Side: Header + Support Card (Sticky on Desktop) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 font-label text-[12px] font-bold tracking-[0.18em] uppercase text-[#C62828] bg-[#FFF1F1] border border-[#F7DCDC] px-4 py-1.5 rounded-full"
            >
              <Sparkles className="w-3.5 h-3.5" />
              FAQ
            </motion.span>

            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-5 font-headline text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] font-bold tracking-[-0.5px] text-[#1F2937] text-balance"
            >
              Frequently Asked{" "}
              <span className="text-[#C62828]">Questions</span>
            </motion.h2>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-4 font-body text-[16px] leading-[26px] text-[#6B7280] text-pretty"
            >
              Everything you need to know about donating or requesting blood on
              BloodNest. Clear answers to help you save lives faster.
            </motion.p>

            {/* Support CTA Card */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="mt-8 bg-white rounded-2xl border border-[#F1E4E4] p-6 shadow-[0_10px_30px_rgba(31,41,55,0.05)]"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF1F1] to-[#FFE5E5] border border-[#F7DCDC] flex items-center justify-center text-[#C62828]">
                  <MessageCircleHeart className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-headline text-[17px] font-bold text-[#1F2937]">
                    Still have questions?
                  </h3>
                  <p className="mt-1 font-body text-[14px] leading-[22px] text-[#6B7280]">
                    Can&apos;t find the answer you&apos;re looking for? Our team
                    is here to help with urgent requests.
                  </p>
                  <a
                    href="#contact"
                    className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#C62828] hover:text-[#B71C1C] transition-colors"
                  >
                    <HeartHandshake className="w-4 h-4" />
                    Contact BloodNest Support →
                  </a>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Side: Unique Accordion List */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {FAQS.map((faq, index) => {
              const isOpen = openIndex === index;

              return (
                <motion.div
                  key={faq.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.08 * index }}
                  className={`rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? "bg-white border-[#F2A0A0] shadow-[0_14px_34px_rgba(198,40,40,0.09)]"
                      : "bg-white/80 hover:bg-white border-[#F1E4E4] shadow-[0_4px_14px_rgba(31,41,55,0.03)] hover:border-[#F7DCDC]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      {/* Step Number Badge */}
                      <span
                        className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-label text-[13px] font-bold tabular-nums transition-colors duration-300 ${
                          isOpen
                            ? "bg-[#C62828] text-white shadow-[0_6px_14px_rgba(198,40,40,0.28)]"
                            : "bg-[#FFF1F1] text-[#C62828] border border-[#F7DCDC]"
                        }`}
                      >
                        {faq.id}
                      </span>

                      <span
                        className={`font-headline text-[16px] sm:text-[17px] leading-[24px] font-semibold transition-colors duration-200 ${
                          isOpen ? "text-[#C62828]" : "text-[#1F2937]"
                        }`}
                      >
                        {faq.question}
                      </span>
                    </div>

                    {/* Plus / Minus Animated Toggle Icon */}
                    <span
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center transition-colors duration-300 ${
                        isOpen
                          ? "bg-[#FFF1F1] text-[#C62828]"
                          : "bg-[#F3F4F6] text-[#6B7280]"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {/* Smooth Expanding Answer */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.3,
                          ease: "easeInOut",
                        }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-0 pl-[76px] sm:pl-[80px]">
                          <p className="font-body text-[15px] sm:text-[16px] leading-[25px] text-[#6B7280] text-pretty">
                            {faq.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}