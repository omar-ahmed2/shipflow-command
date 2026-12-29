import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { cardVariants } from '@/animations/variants';

export type Kpi = {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  negLabel?: string;
  value: number;
  color: string;
  isAmount?: boolean;
  description?: string;
  descriptionNeg?: string;
};

/** كارت رقم واحد في لوحة التحكم. */
export const KpiCard = ({ kpi, index, currency }: { kpi: Kpi; index: number; currency: string }) => {
  const negative = kpi.value < 0;
  const description = negative && kpi.descriptionNeg ? kpi.descriptionNeg : kpi.description;

  return (
    <motion.div custom={index} variants={cardVariants} initial="initial" animate="animate"
      className="admin-card p-4 relative overflow-hidden flex flex-col h-full">
      <div className="absolute top-0 start-0 w-20 h-20 rounded-full opacity-5"
        style={{ background: kpi.color, filter: 'blur(20px)' }} />
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
        style={{ background: `${kpi.color}15` }}>
        <kpi.icon className="w-5 h-5" style={{ color: kpi.color }} />
      </div>
      <p className="text-2xl font-bold font-mono-nums text-start">
        {kpi.isAmount ? (
          <><CountUp end={Math.abs(kpi.value)} duration={1.5} separator="," /> <span className="text-sm">{currency}</span></>
        ) : (
          <CountUp end={Math.abs(kpi.value)} duration={1} />
        )}
      </p>
      <p className="text-xs text-muted-foreground mt-1 text-start">
        {negative && kpi.negLabel ? kpi.negLabel : kpi.label}
      </p>
      {description ? <p className="text-xs text-muted-foreground/70 mt-auto pt-2">{description}</p> : null}
      <div className="absolute bottom-0 start-0 end-0 h-px"
        style={{ background: `linear-gradient(90deg, ${kpi.color}50, transparent)` }} />
    </motion.div>
  );
};
