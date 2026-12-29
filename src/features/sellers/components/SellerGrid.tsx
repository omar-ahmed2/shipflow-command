import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/utils/formatters';

interface SellerGridProps {
  sellers: any[];
  dues: Record<string, { earned: number; paid: number; due: number }>;
  getStats: (sellerId: string) => any;
}

/** عرض المتاجر كبطاقات في شاشة المتاجر */
const SellerGrid: React.FC<SellerGridProps> = ({ sellers, dues, getStats }) => {
  const { t } = useTheme();
  const navigate = useNavigate();

  return (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {sellers.map(s => {
      const stats = getStats(s.id);
      const due = dues[s.id]?.due ?? stats.pendingAmount;
      return (
        <div key={s.id} className="admin-card p-5 hover:-translate-y-1 transition-transform relative">
          <div className="flex justify-between items-start mb-4">
            <div 
              className="flex items-center gap-3 cursor-pointer hover:underline group"
              onClick={() => navigate(`/sellers/${s.id}`)}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                {s.storeName.charAt(0)}
              </div>
              <div>
                <p className="font-semibold">{s.storeName}</p>
                <p className="text-xs text-muted-foreground">{s.phone}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => navigate(`/sellers/${s.id}`)} className="rounded-full w-9 h-9">
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        
          {(due !== 0 || stats.pendingAmount !== 0) && (
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3 mb-3 space-y-1">
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>{(dues[s.id]?.earned ?? 0) < 0 ? 'عليه من شحناته:' : 'ليه من شحناته:'}</span>
                  <span className="font-mono-nums">{formatCurrency(Math.abs(dues[s.id]?.earned ?? stats.deliveredValue))} ج</span>
                </div>
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>اللي اتدفع له:</span>
                  <span className="font-mono-nums">{formatCurrency(dues[s.id]?.paid ?? 0)} ج</span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold pt-1 border-t border-emerald-200/50">
                  <span className={due > 0 ? 'text-emerald-600' : 'text-rose-500'}>
                    {due > 0 ? 'الباقي ليه بعد اللي اتدفع:' : due < 0 ? 'الباقي عليه:' : 'متسدد بالكامل:'}
                  </span>
                  <span className={`font-mono-nums ${due > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>{formatCurrency(Math.abs(due))} ج</span>
                </div>
              </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-center mb-1">
            <div className="p-2 bg-muted/50 rounded-lg">
              <p className="text-sm font-bold font-mono-nums">{stats.total}</p>
              <p className="text-xs text-muted-foreground">الكل</p>
            </div>
            <div className="p-2 bg-muted/50 rounded-lg">
              <p className="text-sm font-bold font-mono-nums text-orange-500">{formatCurrency(stats.goodsInTransitValue)}</p>
              <p className="text-xs text-muted-foreground">قيمة اللي في الطريق</p>
            </div>
            <div className="p-2 bg-muted/50 rounded-lg">
              <p className="text-sm font-bold font-mono-nums text-success">{stats.deliveredCount}</p>
              <p className="text-xs text-muted-foreground">مُسلم</p>
            </div>
          </div>
        </div>
      );
    })}
  </div>
  );
};

export default SellerGrid;
