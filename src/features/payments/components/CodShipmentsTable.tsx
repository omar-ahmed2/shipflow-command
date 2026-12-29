import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Loader2 } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/utils/formatters';

interface CodShipmentsTableProps {
  codShipments: any[];
  couriers: any[];
  isUpdating: string | null;
  onMarkCollected: (id: string) => void;
}

/** جدول شحنات الدفع عند الاستلام في شاشة المدفوعات */
const CodShipmentsTable: React.FC<CodShipmentsTableProps> = ({ codShipments, couriers, isUpdating, onMarkCollected }) => {
  const { t } = useTheme();

  return (
    <div className="admin-card">
      <div className="p-4 border-b font-semibold text-sm">{t.codShipments}</div>
      {codShipments.length === 0 ? (
        <EmptyState title={t.noDataYet} />
      ) : (
        <div className="overflow-auto max-h-[600px]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-card"><tr className="border-b">
              <th className="p-3 text-start font-medium">{t.tracking}</th>
              <th className="p-3 text-start font-medium">{t.customer}</th>
              <th className="p-3 text-start font-medium">{t.price}</th>
              <th className="p-3 text-start font-medium">{t.courier}</th>
              <th className="p-3 text-start font-medium">{t.collectionStatus}</th>
              <th className="p-3 text-start font-medium">{t.actions}</th>
            </tr></thead>
            <tbody>{codShipments.map(s => (
              <tr key={s.id} className="border-b hover:bg-primary/[0.03] transition-colors">
                <td className="p-3 font-mono-nums text-xs">{s.trackingId}</td>
                <td className="p-3">{s.customerName}</td>
                <td className="p-3 font-mono-nums">{formatCurrency(s.price + (s.shippingFee || 0))} {t.egp}</td>
                <td className="p-3">{couriers.find(c => c.id === s.courierId)?.name || '—'}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={s.codCollected
                      ? { background: 'rgba(16,185,129,0.1)', color: '#10B981' }
                      : { background: 'rgba(245,158,11,0.1)', color: '#F59E0B' }}>
                    {s.codCollected ? t.collected : t.notCollected}
                  </span>
                </td>
                <td className="p-3">
                  {!s.codCollected && s.status === 'delivered' && (
                    <motion.div whileTap={{ scale: 0.95 }}>
                      <Button size="sm" variant="ghost" disabled={isUpdating === s.id} onClick={() => onMarkCollected(s.id)}>
                          {isUpdating === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : t.markCollected}
                      </Button>
                    </motion.div>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CodShipmentsTable;
