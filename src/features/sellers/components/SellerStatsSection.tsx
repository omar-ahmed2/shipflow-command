import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Package, CheckCircle, Clock, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ProfileStatCards from '@/features/profiles/components/ProfileStatCards';
import { formatCurrency } from '@/utils/formatters';

interface SellerStatsSectionProps {
  stats: { total: number; pending: number; delivered: number; returned: number; goodsInTransit: number };
  netDue: number;
}

/** أرقام المتجر وماله في صفحة المتجر */
const SellerStatsSection: React.FC<SellerStatsSectionProps> = ({ stats, netDue }) => {
  const { t } = useTheme();

  return (
  <div className="lg:col-span-2 space-y-6">
          <ProfileStatCards items={[
              { label: t.total, value: stats.total, icon: Package, color: 'blue' },
              { label: t.delivered, value: stats.delivered, icon: CheckCircle, color: 'emerald' },
              { label: t.pending, value: stats.pending, icon: Clock, color: 'amber' },
              { label: t.returned, value: stats.returned, icon: Package, color: 'rose' }
          ]} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className={`border-none shadow-sm ${netDue >= 0 ? 'bg-emerald-500/5' : 'bg-destructive/5'}`}>
              <CardHeader className="pb-2">
                  <CardTitle className={`text-xs font-bold uppercase flex items-center justify-between ${netDue >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                      {netDue >= 0 ? t.sellerWallet : 'الباقي عليه'}
                      <Wallet className="w-4 h-4 opacity-50" />
                  </CardTitle>
              </CardHeader>
              <CardContent>
                  <p className={`text-3xl font-black font-mono-nums ${netDue >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                      {formatCurrency(Math.abs(netDue))} <span className="text-sm">ج.م</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                      {netDue >= 0 ? 'فلوس شحناته اللي اتسلمت ناقص اللي اتدفع له' : 'دفعت له أكتر من فلوس شحناته، والفرق عليه'}
                  </p>
              </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-primary/5">
              <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold text-primary uppercase flex items-center justify-between">
                      بضاعة بالطريق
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

export default SellerStatsSection;
