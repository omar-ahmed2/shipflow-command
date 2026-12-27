import { Variants } from "framer-motion";

// Quiet motion: a short fade and a few pixels, nothing that draws attention
// to itself. Data should arrive, not perform.
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.16, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.1 } }
};

export const cardVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.02, duration: 0.16, ease: "easeOut" }
  })
};

export const menuItemVariants: Variants = {
  initial: { opacity: 0, x: -16 },
  animate: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: i * 0.05, duration: 0.3 }
  })
};

export const modalVariants: Variants = {
  initial: { opacity: 0, scale: 0.92, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.28, ease: [0.34, 1.56, 0.64, 1] } },
  exit: { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.18 } }
};

export const bottomSheetVariants: Variants = {
  initial: { y: "100%" },
  animate: { y: 0, transition: { type: "spring", damping: 28, stiffness: 300 } },
  exit: { y: "100%", transition: { duration: 0.22 } }
};

export const badgePulse = {
  animate: { scale: [1, 1.15, 1], transition: { repeat: Infinity, duration: 2 } }
};

export const staggerContainer: Variants = {
  animate: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } }
};
