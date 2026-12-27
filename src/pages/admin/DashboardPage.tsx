import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFinanceSummary, useDashboardDaily, money, daily } from '@/lib/money';
import { StatusBadge, STATUS_CONFIG } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { Package, Calendar, Truck, CheckCircle, Wallet, Plus, CircleDollarSign, Landmark, Loader2, TrendingUp, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { formatCurrency, formatDate, isToday } from '@/utils/formatters';
import { motion } from 'framer-motion';
import { cardVariants, pageVariants } from '@/animations/variants';
import CountUp from 'react-countup';

const statusColor = (status: string) => (STATUS_CONFIG as any)[status]?.color ?? '#6B7280';

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border/50 bg-background/95 backdrop-blur-md p-3 shadow-2xl text-xs font-medium z-50">
      <p className="text-muted-foreground mb-2 pb-2 border-b border-border/50 uppercase tracking-wider text-xs">{label}</p>
      <div className="space-y-2">
        {payload.map((entry: any, i: number) => (
          <div key={i} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full shadow-sm" style={{ background: entry.color || entry.fill || entry.payload?.fill }} />
              <span className="text-muted-foreground">{entry.name}</span>
            </div>
            <span className="font-mono-nums font-semibold text-foreground tracking-tight">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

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
    // the eight numbers an admin opens the day with, read from dashboard_daily
    today: [
      { icon: Package, label: daily.shipmentsToday.label, value: day?.shipmentsToday ?? 0, color: '#4F8EF7', isAmount: false, description: daily.shipmentsToday.note },
      { icon: Truck, label: daily.outForDelivery.label, value: day?.outForDelivery ?? 0, color: '#F59E0B', isAmount: false, description: daily.outForDelivery.note },
      { icon: CheckCircle, label: daily.deliveredToday.label, value: day?.deliveredToday ?? 0, color: '#10B981', isAmount: false, description: daily.deliveredToday.note },
      { icon: Wallet, label: daily.collectedToday.label, value: day?.collectedToday ?? 0, color: '#06B6D4', isAmount: true, description: daily.collectedToday.note },
    ],
    money: [
      { icon: Landmark, label: daily.merchantPayable.label, value: day?.merchantPayable ?? 0, color: '#F87171', isAmount: true, description: daily.merchantPayable.note },
      { icon: TrendingUp, label: daily.profitThisMonth.label, value: day?.profitThisMonth ?? 0, color: '#8B5CF6', isAmount: true, description: daily.profitThisMonth.note },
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

  const renderKpiCard = (kpi: any, i: number) => (
    <motion.div key={kpi.label} custom={i} variants={cardVariants} initial="initial" animate="animate"
      className="admin-card p-4 relative overflow-hidden flex flex-col h-full">
      <div className="absolute top-0 start-0 w-20 h-20 rounded-full opacity-5"
        style={{ background: kpi.color, filter: 'blur(20px)' }} />
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
        style={{ background: `${kpi.color}15` }}>
        <kpi.icon className="w-5 h-5" style={{ color: kpi.color }} />
      </div>
      <p className="text-2xl font-bold font-mono-nums text-start">
        {kpi.isAmount ? (
          <><CountUp end={kpi.value as number} duration={1.5} separator="," /> <span className="text-sm">{t.egp}</span></>
        ) : (
          <CountUp end={kpi.value as number} duration={1} />
        )}
      </p>
      <p className="text-xs text-muted-foreground mt-1 text-start">{kpi.label}</p>
      {kpi.description && <p className="text-xs text-muted-foreground/70 mt-auto pt-2">{kpi.description}</p>}
      <div className="absolute bottom-0 start-0 end-0 h-px"
        style={{ background: `linear-gradient(90deg, ${kpi.color}50, transparent)` }} />
    </motion.div>
  );

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="space-y-6">
      {/* الرقم الأهم لوحده فوق: فلوسه */}
      <div className="admin-card p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -top-16 -end-16 w-56 h-56 rounded-full bg-primary/10 blur-3xl" />
        <p className="text-sm font-bold text-muted-foreground">{money.cashInHand.label}</p>
        <p className="text-4xl md:text-5xl font-black font-mono-nums mt-2 tracking-tight text-end" dir="ltr">
          <CountUp end={finance?.cashInHand ?? 0} duration={0.6} separator="," />
          <span className="text-base font-bold text-muted-foreground ms-2">ج.م</span>
        </p>
        <p className="text-xs text-muted-foreground mt-2">{money.cashInHand.note}</p>
        <div className={`grid grid-cols-1 ${(finance?.openingAdjustments ?? 0) > 0 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-3 mt-5 pt-5 border-t border-border/50`}>
          <div>
            <p className="text-[11px] text-muted-foreground">{money.feesEarned.label}</p>
            <p className="text-base font-bold font-mono-nums" dir="ltr">{formatCurrency(finance?.feesEarned ?? 0)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">{money.courierShares.label}</p>
            <p className="text-base font-bold font-mono-nums" dir="ltr">− {formatCurrency(finance?.courierShares ?? 0)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">{money.manualExpenses.label}</p>
            <p className="text-base font-bold font-mono-nums" dir="ltr">− {formatCurrency(finance?.manualExpenses ?? 0)}</p>
          </div>
          {(finance?.openingAdjustments ?? 0) > 0 && (
            <div>
              <p className="text-[11px] text-muted-foreground">{money.openingAdjustment.label}</p>
              <p className="text-base font-bold font-mono-nums" dir="ltr">− {formatCurrency(finance?.openingAdjustments ?? 0)}</p>
            </div>
          )}
        </div>
      </div>

      {/* الباقي أصغر تحته */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...kpis.today, ...kpis.money].map((kpi, i) => (
          <motion.div key={kpi.label} custom={i} variants={cardVariants} initial="initial" animate="animate"
            className="admin-card p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <kpi.icon className="w-4 h-4" style={{ color: kpi.color }} />
              <p className="text-xs font-semibold text-muted-foreground">{kpi.label}</p>
            </div>
            <p className="text-xl font-bold font-mono-nums" dir="ltr">
              {kpi.isAmount
                ? <><CountUp end={kpi.value as number} duration={0.6} separator="," /> <span className="text-[10px] text-muted-foreground">ج.م</span></>
                : <CountUp end={kpi.value as number} duration={0.6} />}
            </p>
            <p className="text-[11px] text-muted-foreground/80 mt-1 leading-snug">{kpi.description}</p>
          </motion.div>
        ))}
      </div>

      {shipments.length === 0 && (
        <div className="admin-card p-8 text-center">
          <p className="text-muted-foreground mb-4">{t.startAddingShipments}</p>
          <Button onClick={() => navigate('/shipments/create')}>
            <Plus className="w-4 h-4 me-2" /> {t.addFirstShipment}
          </Button>
        </div>
      )}

      {/* Charts */}
      {shipments.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="admin-card p-6 lg:col-span-3">
            <h3 className="text-sm font-semibold mb-6 flex items-center"><Calendar className="w-4 h-4 me-2 text-primary" /> {t.shipmentsLast30}</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={areaChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F8EF7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4F8EF7" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} dy={10} />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} dx={-10} />
                  <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3', opacity: 0.2 }} />
                  <Area type="monotone" name={t.totalShipments} dataKey="created" stroke="#4F8EF7" strokeWidth={3} fill="url(#colorCreated)" activeDot={{ r: 6, fill: '#4F8EF7', stroke: 'hsl(var(--background))', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="admin-card p-6 lg:col-span-2">
            <h3 className="text-sm font-semibold mb-6 flex items-center"><PieChart className="w-4 h-4 me-2 text-primary" /> {t.statusDistribution}</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={statusData} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={65} 
                    outerRadius={90} 
                    paddingAngle={5}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {statusData.map((entry: any, i) => <Cell key={i} fill={entry.color} className="hover:opacity-80 transition-opacity duration-300" />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span className="text-xs font-medium text-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Latest Shipments */}
      <div className="admin-card">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-sm">{t.latestShipments}</h3>
          {shipments.length > 0 && (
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

      {/* Couriers Summary */}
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
    </motion.div>
  );
};

export default DashboardPage;
