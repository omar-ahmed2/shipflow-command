import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatDate } from '@/utils/formatters';

interface LatestShipmentsCardProps {
  latest: any[];
  total: number;
}

/** آخر الشحنات في لوحة التحكم */
const LatestShipmentsCard: React.FC<LatestShipmentsCardProps> = ({ latest, total }) => {
  const { t, lang } = useTheme();
  const navigate = useNavigate();

  return (
  <div className="admin-card">
    <div className="p-4 border-b flex items-center justify-between">
      <h3 className="font-semibold text-sm">{t.latestShipments}</h3>
      {total > 0 && (
        <Button variant="ghost" size="sm" onClick={() => navigate('/shipments')}>{t.view}</Button>
      )}
    </div>
    {latest.length === 0 ? (
      <EmptyState title={t.noShipments} description={t.startAddingShipments} actionLabel={t.addFirstShipment} onAction={() => navigate('/shipments/create')} />
    ) : (
      <div className="overflow-auto max-h-[500px]">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="border-b text-muted-foreground">
              <th className="p-3 text-start font-medium">{t.tracking}</th>
              <th className="p-3 text-start font-medium">{t.customer}</th>
              <th className="p-3 text-start font-medium">{t.city}</th>
              <th className="p-3 text-start font-medium">{t.status}</th>
              <th className="p-3 text-start font-medium">{t.date}</th>
            </tr>
          </thead>
          <tbody>
            {latest.map(s => (
              <tr key={s.id} className="border-b hover:bg-primary/[0.03] cursor-pointer transition-colors" onClick={() => navigate(`/shipments/${s.id}`)}>
                <td className="p-3 font-mono-nums text-xs">{s.trackingId}</td>
                <td className="p-3">{s.customerName}</td>
                <td className="p-3">{s.city}</td>
                <td className="p-3"><StatusBadge status={s.status} /></td>
                <td className="p-3 text-muted-foreground text-xs">{formatDate(s.createdAt, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
  );
};

export default LatestShipmentsCard;
