import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { motion } from 'framer-motion';
import { cardVariants } from '@/animations/variants';
import { EmptyState } from '@/components/shared/EmptyState';

/** بطاقات المناديب أسفل لوحة التحكم: نسبة نجاح كل مندوب */
const DashboardCouriersSummary: React.FC<{ couriers: any[]; shipments: any[] }> = ({ couriers, shipments }) => {
  const { t } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="admin-card">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">{t.couriersSummary}</h3>
      </div>
      {couriers.length === 0 ? (
        <EmptyState title={t.addFirstCourier} actionLabel={t.addCourier} onAction={() => navigate('/couriers')} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {couriers.map((c, i) => {
            const cShipments = shipments.filter(s => s.courierId === c.id);
            const del = cShipments.filter(s => s.status === 'delivered').length;
            const rate = cShipments.length > 0 ? Math.round((del / cShipments.length) * 100) : 0;
            return (
              <motion.div key={c.id} custom={i} variants={cardVariants} initial="initial" animate="animate"
                className="p-4 border rounded-xl hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {c.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.zone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div className="h-full bg-success rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${rate}%` }}
                      transition={{ duration: 1, delay: i * 0.1 }} />
                  </div>
                  <span className="text-xs font-mono-nums">{rate}%</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
  );
};

export default DashboardCouriersSummary;
