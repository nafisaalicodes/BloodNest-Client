"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Droplet,
  HeartHandshake,
  Search,
  Heart,
  Users,
  Building2,
} from "lucide-react";


export default function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  // Animation variants
  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.12,
        delayChildren: prefersReducedMotion ? 0 : 0.1,
      },
    },
  };

  const dropVariants = {
    hidden: { opacity: 0, scale: 0.85, y: 24 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 140, damping: 16 },
    },
  };

  return (
    <section
      id="home"
      className="relative bg-[#FFF9F6] overflow-hidden"
      aria-label="Hero section"
    >
      {/* Concentric circular outlines behind the blood drop */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }}
            whileInView={{ opacity: 0.5 - i * 0.1, scale: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.9,
              delay: prefersReducedMotion ? 0 : 0.2 + i * 0.12,
              ease: "easeOut",
            }}
            className="absolute rounded-full border border-[#F2C9C9]"
            style={{
              width: `${180 + i * 130}px`,
              height: `${180 + i * 130}px`,
            }}
          />
        ))}
      </div>

      {/* Heartbeat waveform extending across the hero section */}
      <div
        className="absolute inset-0 flex items-center pointer-events-none"
        aria-hidden="true"
      >
        <svg
          className="w-full h-[160px]"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.path
            d="M0 80 L200 80 L230 80 L260 40 L300 120 L330 60 L370 100 L400 80 L1440 80"
            fill="none"
            stroke="#F2A0A0"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 2.4,
              delay: prefersReducedMotion ? 0 : 0.6,
              ease: "easeInOut",
            }}
          />
        </svg>
      </div>

      {/* Main content */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16 flex flex-col items-center text-center"
      >
        {/* Top label */}
       <motion.span
  variants={fadeUp}
  transition={{
    duration: prefersReducedMotion ? 0 : 0.6,
    ease: "easeOut",
  }}
  className="inline-flex items-center gap-2 font-label text-[12px] sm:text-[13px] font-bold tracking-[0.18em] uppercase text-[#C62828]"
>
  <Droplet
    className="w-3.5 h-3.5 text-[#C62828]"
    aria-hidden="true"
  />
  Be Someone &apos;s Lifeline
</motion.span>

        {/* Main heading */}
       <motion.h1
  variants={fadeUp}
  transition={{
    duration: prefersReducedMotion ? 0 : 0.7,
    ease: "easeOut",
  }}
 className="mt-3 font-display text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] lg:text-[44px] lg:leading-[54px] font-extrabold uppercase tracking-[-0.5px] lg:tracking-[-1px] text-[#1F2937] text-balance"
>
  Your One Drop
  <br />
  can {" "}
  <span className="text-[#C62828]">save a life.</span>
</motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={fadeUp}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: "easeOut" }}
          className="mt-4 font-body text-[15px] sm:text-[16px] leading-[24px] sm:leading-[26px] text-[#6B7280] max-w-xl text-pretty"
        >
          Somewhere, someone is waiting for a drop of hope. Your decision to
          donate can become their reason to live.
        </motion.p>

        {/* Central blood drop illustration */}
        <motion.div
          variants={dropVariants}
          transition={{ type: "spring", stiffness: 140, damping: 16, delay: prefersReducedMotion ? 0 : 0.3 }}
          className="mt-7 relative"
          aria-label="Blood drop illustration"
        >
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -12, 0] }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <svg
              width="160"
              height="220"
              viewBox="0 0 160 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_20px_40px_rgba(198,40,40,0.3)]"
              aria-hidden="true"
            >
              {/* Blood drop shape */}
              <path
                d="M80 10 C80 10 150 100 150 145 C150 185 118 215 80 215 C42 215 10 185 10 145 C10 100 80 10 80 10 Z"
                fill="url(#dropGradient)"
                stroke="none"
              />
              {/* Heartbeat / ECG line inside drop */}
              <motion.path
                d="M35 150 L60 150 L72 150 L80 128 L88 172 L96 140 L104 160 L112 150 L125 150"
                fill="none"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.4,
                  delay: prefersReducedMotion ? 0 : 1.2,
                  ease: "easeInOut",
                }}
              />
              {/* Gradient definition */}
              <defs>
                <linearGradient
                  id="dropGradient"
                  x1="80"
                  y1="10"
                  x2="80"
                  y2="215"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#E03B3B" />
                  <stop offset="50%" stopColor="#C62828" />
                  <stop offset="100%" stopColor="#A31F1F" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        </motion.div>

        

        {/* Call-to-Action Buttons */}
        <motion.div
          variants={fadeUp}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: "easeOut" }}
          className="mt-6 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            href="/search"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C62828] text-white px-8 py-4 font-label text-[15px] leading-[20px] font-semibold shadow-[0_4px_16px_rgba(198,40,40,0.3)] hover:bg-[#A31F1F] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C62828] focus-visible:ring-offset-2 transition-[transform,background-color,box-shadow] duration-150"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
            <span>Search Donors</span>
            <span aria-hidden="true">→</span>
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#1F2937] border border-[#E5E7EB] px-8 py-4 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-[#FFF5F5] hover:text-[#C62828] hover:border-[#F2C9C9] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C62828] focus-visible:ring-offset-2 transition-[transform,background-color,border-color,color] duration-150"
          >
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
            <span>Join as a donor</span>
          </Link>
        </motion.div>

        {/* Thin horizontal divider */}
        <motion.div
          variants={fadeUp}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: "easeOut" }}
          className="mt-8 w-full max-w-md mx-auto border-t border-[#E5E7EB]"
          aria-hidden="true"
        />

        {/* Bottom Information Row */}
        <motion.div
          variants={fadeUp}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: "easeOut" }}
          className="mt-6 flex flex-col items-center gap-6"
        >
          <p className="font-body text-[14px] leading-[22px] text-[#9CA3AF] italic">
            &quot;One decision. One donation. A lifetime of hope.&quot;
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
           {/* Every Drop Matters */}
<div className="flex items-center gap-2">
  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FFF1F1] shrink-0">
    <Heart className="w-4 h-4 text-[#C62828]" aria-hidden="true" />
  </span>
  <span className="font-label text-[12px] font-semibold text-[#6B7280]">
    Every Drop Matters
  </span>
</div>

            {/* Caring Donors */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FFF1F1] shrink-0">
                <Users className="w-4 h-4 text-[#C62828]" aria-hidden="true" />
              </span>
              <span className="font-label text-[12px] font-semibold text-[#6B7280]">
                Caring Donors
              </span>
            </div>

            {/* Stronger Communities */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FFF1F1] shrink-0">
                <Building2 className="w-4 h-4 text-[#C62828]" aria-hidden="true" />
              </span>
              <span className="font-label text-[12px] font-semibold text-[#6B7280]">
                Stronger Communities
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}