/**
 * --- Reusable Framer Motion Variants ---
 * Used with whileInView for scroll-triggered animations.
 * All variants respect prefers-reduced-motion via Framer Motion's default behavior.
 */

/** Fade in while sliding up - used for sections, headings, paragraphs */
export const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

/** Simple fade in - used for minimal entrance effects */
export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

/** Stagger container - for staggered children animations */
export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: {
        delayChildren: 0.1,
        amount: 0.2,
      },
    },
  },
};