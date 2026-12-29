import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Package, CheckCircle, XCircle, TrendingUp, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ProfileStatCards from '@/features/profiles/components/ProfileStatCards';
import { formatCurrency } from '@/utils/formatters';

interface CourierStatsSectionProps {
  stats: { total: number; delivered: number; returned: number; successRate: number; cashReady: number; goodsInTransit: number };
}

/** أرقام المندوب وفلوسه في صفحة المندوب */
const CourierStatsSection: React.FC<CourierStatsSectionProps> = ({ stats }) => {
  const { t } = useTheme();

  return (
  <div className="lg:col-span-2 space-y-6">
          <ProfileStatCards items={[
              { label: t.total, value: stats.total, icon: Package, color: 'blue' },
              { label: t.delivered, value: stats.delivered, icon: CheckCircle, color: 'emerald' },
              { label: t.returned, value: stats.returned, icon: XCircle, color: 'rose' },
              { label: t.successRate, value: `${stats.successRate}%`, icon: TrendingUp, color: 'amber' }
          ]} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-none shadow-sm bg-orange-500/5">
              <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold text-orange-600 uppercase flex items-center justify-between">
                      {t.cashReady}
                      <Wallet className="w-4 h-4 opacity-50" />
                  </CardTitle>
              </CardHeader>
              <CardContent>
                  <p className="text-3xl font-black font-mono-nums text-orange-600">
                      {formatCurrency(stats.cashReady)} <span className="text-sm">ج.م</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">فلوس حصّلها ولسه ما ورّدهاش</p>
              </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-primary/5">
              <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold text-primary uppercase flex items-center justify-between">
                      {t.goodsInTransit}
                      <Package className="w-4 h-4 opacity-50" />
                  </CardTitle>
              </CardHeader>
              <CardContent>
                  <p className="text-3xl font-black font-mono-nums text-primary">
                      {formatCurrency(stats.goodsInTransit)} <span className="text-sm">ج.م</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">قيمة شحنات لسه في الطريق</p>
              </CardContent>
          </Card>
      </div>
  </div>
  );
};

export default CourierStatsSection;
