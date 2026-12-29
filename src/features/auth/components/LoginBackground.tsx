import React from 'react';
import { motion } from 'framer-motion';

/** خلفية شاشة الدخول المتحركة */
const LoginBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <motion.div
      className="absolute top-1/4 -start-20 w-80 h-80 rounded-full bg-primary/8 blur-3xl"
      animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.div
      className="absolute bottom-1/4 -end-20 w-80 h-80 rounded-full bg-accent/8 blur-3xl"
      animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
      transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.div
      className="absolute top-1/2 start-1/3 w-40 h-40 rounded-full bg-success/5 blur-3xl"
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    />
    <svg className="absolute inset-0 w-full h-full opacity-[0.03]">
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
    {[...Array(6)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1.5 h-1.5 rounded-full bg-primary/20"
        style={{
          top: `${15 + i * 14}%`,
          left: `${10 + (i % 3) * 35}%`,
        }}
        animate={{ opacity: [0.2, 0.6, 0.2], scale: [1, 1.5, 1] }}
        transition={{ duration: 3 + i, repeat: Infinity, delay: i * 0.5 }}
      />
    ))}
  </div>
);

export default LoginBackground;
