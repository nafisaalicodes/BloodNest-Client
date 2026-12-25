"use client";

import { motion, useReducedMotion } from "framer-motion";
import { UserPlus, ClipboardCheck, HeartPulse } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Register & Schedule",
    description: "Create your account and find an opportunity to donate blood.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Health Screening & Donation",
    description: "Complete the health screening and donate blood safely.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Save Lives",
    description: "Your donation gives someone hope and helps save a life.",
    icon: HeartPulse,
  },
];

export default function HowItWorksSection() {
  const prefersReducedMotion = useReducedMotion();
  const duration = prefersReducedMotion ? 0 : 0.6;

  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section
      id="how-it-works"
      className="relative bg-[#FFF9F7] py-16 sm:py-20 lg:py-24 overflow-hidden"
      aria-label="How it works section"
    >
      {/* Soft pink glow blobs */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(198,40,40,0.06),transparent_70%)]" />
        <div className="absolute -bottom-24 left-10 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(242,160,160,0.18),transparent_70%)]" />
      </div>

      {/* Header */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.span
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          transition={{ duration, ease: "easeOut" }}
          className="inline-flex items-center gap-2 font-label text-[12px] sm:text-[13px] font-bold tracking-[0.18em] uppercase text-[#C62828] bg-[#FFF1F1] border border-[#F7DCDC] px-4 py-1.5 rounded-full"
        >
          How It Works
        </motion.span>

        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          transition={{
            duration,
            delay: prefersReducedMotion ? 0 : 0.1,
            ease: "easeOut",
          }}
          className="mt-5 font-headline text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] lg:text-[44px] lg:leading-[54px] font-bold tracking-[-0.4px] lg:tracking-[-0.8px] text-[#1F2937] text-balance"
        >
          Saving Lives Is Easier Than You Think
        </motion.h2>

        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          transition={{
            duration,
            delay: prefersReducedMotion ? 0 : 0.2,
            ease: "easeOut",
          }}
          className="mt-4 font-body text-[16px] sm:text-[18px] leading-[26px] text-[#6B7280] text-pretty"
        >
          Three simple steps to make a life-changing difference.
        </motion.p>
      </div>

      {/* Timeline + Steps */}
      <div className="relative z-10 mt-12 sm:mt-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop Blood Flow & Droplet Trail (behind badges) */}
        <div
          className="hidden lg:block absolute left-0 right-0 -top-4 h-[130px] pointer-events-none"
          aria-hidden="true"
        >
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 1200 130"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Liquid Blood Gradient */}
              <linearGradient id="bloodFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#EF5350" stopOpacity="0.8" />
                <stop offset="30%" stopColor="#C62828" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#E53935" stopOpacity="0.85" />
                <stop offset="75%" stopColor="#B71C1C" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#EF5350" stopOpacity="0.8" />
              </linearGradient>

              {/* Soft Splash Gradient */}
              <linearGradient id="bloodSoftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F8BBD0" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#EF9A9A" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#F8BBD0" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* Secondary Soft Outer Wave (gives liquid ribbon depth) */}
            <motion.path
              d="M200 50 C290 15, 340 95, 600 52 C740 28, 820 88, 1000 50"
              stroke="url(#bloodSoftGrad)"
              strokeWidth="18"
              strokeLinecap="round"
              fill="none"
              initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.4, delay: 0.2, ease: "easeInOut" }}
            />

            {/* Main Blood Flow Wave */}
            <motion.path
              d="M200 52 C295 10, 355 98, 600 52 C755 15, 835 90, 1000 50"
              stroke="url(#bloodFlowGrad)"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
              initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.6, delay: 0.3, ease: "easeInOut" }}
            />

            {/* Inner White Glossy Highlight (for wet/liquid look) */}
            <motion.path
              d="M200 50 C295 8, 355 96, 600 50 C755 13, 835 88, 1000 48"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.6, delay: 0.35, ease: "easeInOut" }}
            />

            {/* Thin directional trailing arrow 1 */}
            <motion.path
              d="M360 72 C400 84, 430 88, 465 88"
              stroke="#E53935"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.7 }}
              viewport={{ once: true }}
              transition={{ delay: 1.1 }}
            />
            <motion.polygon
              points="465,83 475,88 465,93"
              fill="#E53935"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.7 }}
              viewport={{ once: true }}
              transition={{ delay: 1.1 }}
            />

            {/* Thin directional trailing arrow 2 */}
            <motion.path
              d="M780 35 C815 32, 845 34, 875 40"
              stroke="#E53935"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.7 }}
              viewport={{ once: true }}
              transition={{ delay: 1.3 }}
            />
            <motion.polygon
              points="874,35 883,42 872,44"
              fill="#E53935"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.7 }}
              viewport={{ once: true }}
              transition={{ delay: 1.3 }}
            />

            {/* Floating Blood Droplet 1 (between 01 & 02) */}
            <motion.g
              initial={{ opacity: 0, y: -6, scale: 0.6 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.9 }}
            >
              <path
                d="M412 18 C412 18, 404 30, 404 36 C404 40.4 407.6 44 412 44 C416.4 44 420 40.4 420 36 C420 30 412 18 412 18 Z"
                fill="#C62828"
              />
              <ellipse cx="409" cy="35" rx="2" ry="3.5" fill="#FFFFFF" fillOpacity="0.45" />
            </motion.g>

            {/* Floating Blood Droplet 2 (between 02 & 03) */}
            <motion.g
              initial={{ opacity: 0, y: 6, scale: 0.6 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 1.2 }}
            >
              <path
                d="M745 58 C745 58, 739 67, 739 72 C739 75.3 741.7 78 745 78 C748.3 78 751 75.3 751 72 C751 67 745 58 745 58 Z"
                fill="#C62828"
              />
              <ellipse cx="743" cy="71" rx="1.5" ry="2.5" fill="#FFFFFF" fillOpacity="0.45" />
            </motion.g>

            {/* Small splash dots */}
            <motion.circle cx="330" cy="68" r="5" fill="#EF9A9A" initial={{ opacity: 0 }} whileInView={{ opacity: 0.8 }} transition={{ delay: 0.8 }} />
            <motion.circle cx="342" cy="75" r="2.5" fill="#C62828" initial={{ opacity: 0 }} whileInView={{ opacity: 0.6 }} transition={{ delay: 0.85 }} />
            <motion.circle cx="490" cy="64" r="4" fill="#EF9A9A" initial={{ opacity: 0 }} whileInView={{ opacity: 0.8 }} transition={{ delay: 1.0 }} />
            <motion.circle cx="715" cy="24" r="4.5" fill="#EF9A9A" initial={{ opacity: 0 }} whileInView={{ opacity: 0.8 }} transition={{ delay: 1.15 }} />
            <motion.circle cx="848" cy="70" r="3.5" fill="#C62828" initial={{ opacity: 0 }} whileInView={{ opacity: 0.7 }} transition={{ delay: 1.3 }} />
          </svg>
        </div>

        {/* Steps */}
        <div className="relative flex flex-col gap-10 lg:flex-row lg:gap-8 lg:items-stretch">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                variants={fadeUp}
                transition={{
                  duration,
                  delay: prefersReducedMotion ? 0 : 0.15 * index,
                  ease: "easeOut",
                }}
                className="relative flex-1 flex flex-col items-center text-center"
              >
                {/* Numbered badge */}
                <span className="relative z-10 inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#C62828] text-white font-label text-[15px] font-bold tabular-nums shadow-[0_8px_20px_rgba(198,40,40,0.3)] ring-4 ring-[#FFF1F1]">
                  {item.step}
                </span>

                {/* Card (added flex-1 / h-full so all cards align evenly) */}
                <div className="mt-6 w-full flex-1 flex flex-col bg-white rounded-2xl border border-[#F1E4E4] p-6 sm:p-7 shadow-[0_10px_30px_rgba(31,41,55,0.06)] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(198,40,40,0.12)] transition-[transform,box-shadow] duration-300">
                  {/* Icon container */}
                  <motion.div
                    whileHover={
                      prefersReducedMotion ? undefined : { scale: 1.08, rotate: -4 }
                    }
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                    className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#FFF1F1] to-[#FFE5E5] border border-[#F7DCDC] flex items-center justify-center text-[#C62828] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                  >
                    <Icon className="w-7 h-7" aria-hidden="true" />
                  </motion.div>

                  <h3 className="mt-5 font-headline text-[20px] sm:text-[22px] leading-[28px] font-bold tracking-[-0.2px] text-[#1F2937]">
                    {item.title}
                  </h3>

                  <p className="mt-3 font-body text-[15px] sm:text-[16px] leading-[25px] text-[#6B7280] text-pretty">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Mobile / tablet vertical timeline */}
        <div
          className="lg:hidden absolute left-[31px] top-8 bottom-8 pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 1.2,
              delay: prefersReducedMotion ? 0 : 0.2,
              ease: "easeInOut",
            }}
            style={{ transformOrigin: "top" }}
            className="w-[3px] h-full rounded-full bg-gradient-to-b from-[#C62828] via-[#EF5350] to-[#F7DCDC]"
          />
        </div>
      </div>
    </section>
  );
}