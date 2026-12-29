import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFinanceSummary, useDashboardDaily, money, daily } from '@/lib/money';
import { StatusBadge, STATUS_CONFIG } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { Package, Truck, CheckCircle, Wallet, Plus, CircleDollarSign, Landmark, Loader2, TrendingUp, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate, isToday } from '@/utils/formatters';
import { motion } from 'framer-motion';
import { cardVariants, pageVariants } from '@/animations/variants';
import { ChartTooltip } from '@/features/dashboard/components/ChartTooltip';
import { KpiCard } from '@/features/dashboard/components/KpiCard';
import DashboardCouriersSummary from '@/features/dashboard/components/DashboardCouriersSummary';
import DashboardCharts from '@/features/dashboard/components/DashboardCharts';
import LatestShipmentsCard from '@/features/dashboard/components/LatestShipmentsCard';

const statusColor = (status: string) => (STATUS_CONFIG as any)[status]?.color ?? '#6B7280';

const DashboardPage: React.FC = () => {
  const { t, lang } = useTheme();
  const navigate = useNavigate();

  // Queries
  const { data: shipments = [], isLoading: shipLoading } = useQuery<any[]>({ queryKey: ['shipments'], queryFn: () => api.shipments.getAll() });
  const { data: couriers = [], isLoading: courierLoading } = useQuery<any[]>({ queryKey: ['couriers'], queryFn: () => api.couriers.getAll() });
  const { data: settlements = [], isLoading: settlementLoading } = useQuery<any[]>({ queryKey: ['settlements'], queryFn: api.settlements.getAll });
  const { data: finance, isLoading: financeLoading } = useFinanceSummary();
  const { data: day, isLoading: dayLoading } = useDashboardDaily();

  const isLoading = shipLoading || courierLoading || settlementLoading || financeLoading || dayLoading;

  // Memoized Calculations
  const stats = useMemo(() => {
    const todayShipments = shipments.filter(s => isToday(s.createdAt));
    const onWay = shipments.filter(s => ['assigned', 'out_for_delivery'].includes(s.status));
    const deliveredAll = shipments.filter(s => s.status === 'delivered');
    
    // Debt with couriers (Money they collected but haven't handed over)
    const pendingCod = shipments.filter(s => s.paymentType === 'COD' && !s.codCollected && s.status === 'delivered');
    const codAmount = pendingCod.reduce((s, sh) => s + sh.price + (sh.shippingFee || 0), 0);
    
    // Financials
    const courierCollections = shipments
        .filter(s => s.status === 'delivered' && s.paymentType === 'COD' && s.codCollected)
        .reduce((sum, s) => sum + s.price + (s.shippingFee || 0), 0);

    const sellerPayments = shipments
        .filter(s => s.sellerSettled)
        .reduce((sum, ship) => {
            let amount = 0;
            if (ship.status === 'delivered') {
                if (ship.paymentType === 'COD') amount = ship.price;
                else amount = -(ship.shippingFee || 0);
            } else if (ship.status === 'returned') {
                amount = -(ship.shippingFee || 0);
            }
            return sum + amount;
        }, 0);
        
    const netSafeBalance = courierCollections - sellerPayments;

    // Company Profit: ONLY Shipping fees from Delivered shipments
    const shippingCompanyProfit = shipments.filter(s => s.status === 'delivered')
      .reduce((s, sh) => s + (sh.shippingFee || 0), 0);
    
    // Return Fees Revenue: Fees from Returned shipments
    const returnFees = shipments.filter(s => s.status === 'returned')
      .reduce((s, sh) => s + (sh.shippingFee || 0), 0);
    
    // Align with Settlements logic: Delivered price - Returned shipping fees
    const sellersProfit = shipments.filter(s => !s.sellerSettled).reduce((sum, sh) => {
        if (sh.status === 'delivered') return sum + sh.price;
        if (sh.status === 'returned') return sum - (sh.shippingFee || 0);
        return sum;
    }, 0);

    return { todayShipments, onWay, deliveredAll, codAmount, netSafeBalance, shippingCompanyProfit, sellersProfit, returnFees };
  }, [shipments, settlements]);

  const f = finance;
  const kpis = {
    // فلوسه أول كارت، والوصف بيقول السلسلة بالكلام من غير أي إشارة سالب
    money: [
      { icon: Wallet, label: money.cashInHand.label, negLabel: 'عليك', value: f?.cashInHand ?? 0, color: '#059669', isAmount: true,
        description: 'فلوس الشحن ناقص حصص المناديب ناقص مصروفاتك ناقص التصفير', descriptionNeg: money.cashInHand.noteNeg },
      { icon: Landmark, label: money.feesEarned.label, value: f?.feesEarned ?? 0, color: '#10B981', isAmount: true,
        description: money.feesEarned.note },
      { icon: TrendingUp, label: daily.profitThisMonth.label, negLabel: 'عليك الشهر ده', value: day?.profitThisMonth ?? 0, color: '#8B5CF6', isAmount: true,
        description: daily.profitThisMonth.note, descriptionNeg: daily.profitThisMonth.noteNeg },
    ],
    liabilities: [
      { icon: CircleDollarSign, label: daily.merchantPayable.label, negLabel: 'المتاجر عليهم', value: f?.merchantPayable ?? 0, color: '#F87171', isAmount: true,
        description: daily.merchantPayable.note, descriptionNeg: daily.merchantPayable.noteNeg },
      { icon: Wallet, label: daily.custodyOutstanding.label, negLabel: 'المناديب عليهم', value: f?.custodyOutstanding ?? 0, color: '#A78BFA', isAmount: true,
        description: daily.custodyOutstanding.note, descriptionNeg: daily.custodyOutstanding.noteNeg },
    ],
    today: [
      { icon: Package, label: daily.shipmentsToday.label, value: day?.shipmentsToday ?? 0, color: '#4F8EF7', isAmount: false, description: daily.shipmentsToday.note },
      { icon: Truck, label: daily.outForDelivery.label, value: day?.outForDelivery ?? 0, color: '#F59E0B', isAmount: false, description: daily.outForDelivery.note },
      { icon: CheckCircle, label: daily.deliveredToday.label, value: day?.deliveredToday ?? 0, color: '#10B981', isAmount: false, description: daily.deliveredToday.note },
      { icon: Wallet, label: daily.collectedToday.label, value: day?.collectedToday ?? 0, color: '#06B6D4', isAmount: true, description: daily.collectedToday.note },
    ],
  };

  // one colour per status, taken from the same map the badges use
  const statusData = [
    { key: 'pending', name: t.pending, value: shipments.filter(s => s.status === 'pending').length },
    { key: 'assigned', name: t.assigned, value: shipments.filter(s => s.status === 'assigned').length },
    { key: 'out_for_delivery', name: t.out_for_delivery, value: shipments.filter(s => s.status === 'out_for_delivery').length },
    { key: 'delivered', name: t.delivered, value: shipments.filter(s => s.status === 'delivered').length },
    { key: 'returned', name: t.returned, value: shipments.filter(s => s.status === 'returned').length },
    { key: 'cancelled', name: t.cancelled, value: shipments.filter(s => s.status === 'cancelled').length },
  ].filter(d => d.value > 0).map(d => ({ ...d, color: statusColor(d.key) }));

  const latest = [...shipments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10);

  const areaChartData = Array.from({ length: 30 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    const dayShipments = shipments.filter(s => {
      const sDate = new Date(s.createdAt);
      return sDate.getDate() === d.getDate() && 
             sDate.getMonth() === d.getMonth() && 
             sDate.getFullYear() === d.getFullYear();
    });
    
    return { date: dateStr, created: dayShipments.length };
  });

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">جاري تحميل لفتحات البيانات...</p>
      </div>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="space-y-6">
      {/* الكروت بنفس شكلها القديم، وكل قسم في صف لوحده */}
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-muted-foreground"><Landmark className="w-4 h-4" /> الموقف المالي</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
            {kpis.money.map((kpi, i) => <KpiCard key={kpi.label} kpi={kpi} index={i} currency={t.egp} />)}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-muted-foreground"><Wallet className="w-4 h-4" /> الالتزامات</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            {kpis.liabilities.map((kpi, i) => <KpiCard key={kpi.label} kpi={kpi} index={i} currency={t.egp} />)}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-muted-foreground"><Package className="w-4 h-4" /> النهارده</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {kpis.today.map((kpi, i) => <KpiCard key={kpi.label} kpi={kpi} index={i} currency={t.egp} />)}
          </div>
        </div>
      </div>

      {shipments.length === 0 && (
        <div className="admin-card p-8 text-center">
          <p className="text-muted-foreground mb-4">{t.startAddingShipments}</p>
          <Button onClick={() => navigate('/shipments/create')}>
            <Plus className="w-4 h-4 me-2" /> {t.addFirstShipment}
          </Button>
        </div>
      )}

      <DashboardCharts shipments={shipments} areaChartData={areaChartData} statusData={statusData} />
      <LatestShipmentsCard latest={latest} total={shipments.length} />
      <DashboardCouriersSummary couriers={couriers} shipments={shipments} />
    </motion.div>
  );
};

export default DashboardPage;
