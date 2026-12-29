import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ACTOR_ROLE_LABELS } from '@/domain/shipments/labels';
import { formatDateTime } from '@/utils/formatters';
import type { Lang } from '@/i18n';

interface CourierTimelineProps {
  events: any[];
  lang: Lang;
}

/** سجل حركة الشحنة زي ما المندوب بيشوفه */
const CourierTimeline: React.FC<CourierTimelineProps> = ({ events, lang }) => {
  const { t } = useTheme();

  return (
  <div className="courier-card p-5 text-right">
    <h3 className="font-semibold text-sm mb-4">{t.timeline}</h3>
    <div className="space-y-1">
      {events.map((e, i) => (
        <motion.div key={e.id} className="flex gap-3 flex-row-reverse"
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}>
          <div className="flex flex-col items-center">
            <div className={`w-2 h-2 rounded-full mt-1.5 ${i === 0 ? 'bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)]' : 'bg-muted-foreground/30'}`} />
            {i < events.length - 1 && <div className="w-px flex-1 bg-border my-1" />}
          </div>
          <div className="pb-4 flex-1">
            <StatusBadge status={e.status} />
            {e.notes && <p className="text-xs text-foreground bg-muted/50 rounded-lg px-2.5 py-1.5 mt-1.5 whitespace-pre-wrap">{e.notes}</p>}
            <div className="flex items-center justify-end gap-2 mt-1 text-xs text-muted-foreground opacity-80 tracking-tight">
              <span>{formatDateTime(e.timestamp, lang)}</span>
              <span>•</span>
              <span className="font-medium">{ACTOR_ROLE_LABELS[e.actorRole] || e.actorRole || 'النظام'}</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
  );
};

export default CourierTimeline;
