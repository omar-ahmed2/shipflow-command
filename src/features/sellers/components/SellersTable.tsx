import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface SellersTableProps {
  sellers: any[];
  getStats: (id: string) => { total: number; pendingAmount: number };
}

/** جدول المتاجر في شاشة المشرف */
const SellersTable: React.FC<SellersTableProps> = ({ sellers, getStats }) => {
  const { t } = useTheme();
  const navigate = useNavigate();

  return (
  <div className="admin-card overflow-x-auto">
    <table className="w-full text-sm">
      <thead><tr className="border-b bg-muted/30">
        <th className="p-3 text-start font-medium">{t.sellerName || 'اسم المتجر'}</th>
        <th className="p-3 text-start font-medium">{t.phone}</th>
        <th className="p-3 text-start font-medium">الشحنات</th>
        <th className="p-3 text-start font-medium">فلوس شحناته اللي اتسلمت</th>
        <th className="p-3"></th>
      </tr></thead>
      <tbody>{sellers.map(s => {
        const stats = getStats(s.id);
        return (
          <tr key={s.id} className="border-b hover:bg-muted/30">
            <td className="p-3">
              <button 
                className="font-medium hover:text-primary hover:underline transition-colors"
                onClick={() => navigate(`/sellers/${s.id}`)}
              >
                {s.storeName}
              </button>
            </td>
            <td className="p-3 font-mono-nums">{s.phone}</td>
            <td className="p-3 font-mono-nums">{stats.total}</td>
            <td className="p-3 font-bold text-emerald-600">{formatCurrency(stats.pendingAmount)} ج</td>
            <td className="p-3 text-end">
              <Button variant="outline" size="sm" onClick={() => navigate(`/sellers/${s.id}`)}>
                <ExternalLink className="w-4 h-4 me-2"/> {t.viewProfile}
              </Button>
            </td>
          </tr>
        );
      })}</tbody>
    </table>
  </div>
  );
};

export default SellersTable;
