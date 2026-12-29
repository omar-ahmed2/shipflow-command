import React from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ACTOR_ROLE_LABELS } from '@/domain/shipments/labels';
import { formatDateTime } from '@/utils/formatters';
import type { Lang } from '@/i18n';

interface ShipmentTimelineProps {
  events: any[];
  loading: boolean;
  lang: Lang;
}

/** سجل حركة الشحنة: كل حدث بوقته واللي عمله */
const ShipmentTimeline: React.FC<ShipmentTimelineProps> = ({ events, loading, lang }) => {
  const { t } = useTheme();

  return (
        <div className="lg:col-span-2">
          <div className="admin-card p-6">
            <h3 className="font-semibold text-sm mb-4">{t.timeline}</h3>
            {loading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : events.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t.noDataYet}</p>
            ) : (
              <div className="space-y-4">
                {events.map((event, i) => (
                  <motion.div key={event.id} className="flex gap-3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}>
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                      {i < events.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                    </div>
                    <div className="pb-4">
                      <StatusBadge status={event.status as any} />
                      {event.notes && <p className="text-xs text-foreground bg-muted/50 rounded-lg px-2.5 py-1.5 mt-1.5 whitespace-pre-wrap">{event.notes}</p>}
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span className="font-medium">{ACTOR_ROLE_LABELS[event.actorRole] || event.actorRole || 'النظام'}</span>
                        <span>•</span>
                        <span>{formatDateTime(event.timestamp, lang)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
  );
};

export default ShipmentTimeline;
