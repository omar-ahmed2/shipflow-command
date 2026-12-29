import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface CourierGridProps {
  couriers: any[];
  getStats: (id: string) => { assigned: number; delivered: number; returned: number; rate: number };
}

/** عرض المناديب ككروت (الوضع الافتراضي) */
const CourierGrid: React.FC<CourierGridProps> = ({ couriers, getStats }) => {
  const { t } = useTheme();
  const navigate = useNavigate();

  return (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {couriers.map(c => {
      const stats = getStats(c.id);
      return (
        <div key={c.id} className="admin-card p-5 hover:-translate-y-1 transition-transform relative">
          <div className="flex justify-between items-start mb-4">
             <div 
              className="flex items-center gap-3 cursor-pointer hover:underline group" 
              onClick={() => navigate(`/couriers/${c.id}`)}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                {c.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="text-xs text-muted-foreground">● {t[c.status as keyof typeof t] || c.status} · {c.zone}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => navigate(`/couriers/${c.id}`)} className="rounded-full w-9 h-9">
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        
          {stats.totalCustody > 0 && (
              <div className="bg-orange-50 dark:bg-orange-950/20 text-orange-600 border border-orange-200 dark:border-orange-900 rounded-lg p-2 mb-3 flex flex-col gap-1 text-sm font-semibold">
                <div className="flex justify-between items-center opacity-70">
                  <span className="text-xs">قيمة بضاعة في الطريق</span>
                  <span>{formatCurrency(stats.goodsInTransitAmount)} ج</span>
                </div>
                <div className="flex justify-between items-center text-primary">
                  <span className="text-xs">كاش حصّله ولسه ما ورّدهوش</span>
                  <span className="font-bold">{formatCurrency(stats.pendingAmount)} ج</span>
                </div>
                <div className="w-full h-px bg-orange-200 dark:bg-orange-800 my-1"/>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-foreground">إجمالي اللي معاه</span>
                  <span className="font-bold text-foreground">{formatCurrency(stats.totalCustody)} ج</span>
                </div>
              </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-center mb-3">
            <div className="p-2 bg-muted/50 rounded-lg">
              <p className="text-sm font-bold font-mono-nums">{stats.assigned}</p>
              <p className="text-xs text-muted-foreground">{t.assignedShipments}</p>
            </div>
            <div className="p-2 bg-muted/50 rounded-lg">
              <p className="text-sm font-bold font-mono-nums text-success">{stats.delivered}</p>
              <p className="text-xs text-muted-foreground">{t.deliveredShipments}</p>
            </div>
            <div className="p-2 bg-muted/50 rounded-lg">
              <p className="text-sm font-bold font-mono-nums text-destructive">{stats.returned}</p>
              <p className="text-xs text-muted-foreground">{t.returnedShipments}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground text-xs">{t.successRate}</span>
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-success rounded-full transition-all" style={{ width: `${stats.rate}%` }} />
            </div>
            <span className="text-xs font-mono-nums font-medium">{stats.rate}%</span>
          </div>
        </div>
      );
    })}
  </div>
  );
};

export default CourierGrid;
