import React from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '@/animations/variants';

export interface ProfileStat {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

/**
 * صف أرقام سريع في أعلى صفحة المندوب أو التاجر.
 * الصفحة بتجهّز الأرقام، والمكوّن ده بيعرضها بس.
 */
const ProfileStatCards: React.FC<{ items: ProfileStat[] }> = ({ items }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    {items.map((stat, i) => (
      <motion.div
        key={i}
        variants={cardVariants}
        className="bg-card p-4 rounded-2xl border flex flex-col items-center text-center"
      >
        <div className={`p-2 rounded-xl bg-${stat.color}-500/10 text-${stat.color}-500 mb-2`}>
          <stat.icon className="w-5 h-5" />
        </div>
        <p className="text-2xl font-bold font-mono-nums">{stat.value}</p>
        <p className="text-xs text-muted-foreground uppercase font-bold">{stat.label}</p>
      </motion.div>
    ))}
  </div>
);

export default ProfileStatCards;
