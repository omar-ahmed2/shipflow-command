import React, { useState, useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFinanceSummary, money } from '@/lib/money';
import { EmptyState } from '@/components/shared/EmptyState';
import { 
  Download, 
  CircleDollarSign, 
  TrendingUp, 
  Wallet, 
  Loader2, 
  MapPin, 
  Navigation,
  Activity,
  Package,
  Store,
  Receipt
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell,
  Legend 
} from 'recharts';
import { formatCurrency } from '@/utils/formatters';
import { toast } from 'sonner';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, subWeeks, isWithinInterval } from 'date-fns';
import { arSA } from 'date-fns/locale';

const COLORS = ['#4F8EF7', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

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
            <span className="font-mono-nums font-semibold text-foreground tracking-tight">
              {entry.value}{entry.dataKey === 'rate' ? '%' : ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};


/** One line of the company summary: the number, then exactly what it is. */
const MoneyRow: React.FC<{ label: string; note?: string; negNote?: string; value: string | number; negLabel?: string; strong?: boolean; sub?: boolean }> = ({ label, note, negNote, value, negLabel, strong, sub }) => {
  const isNum = typeof value === 'number';
  const neg = isNum && (value as number) < 0;
  const shown = isNum ? formatCurrency(Math.abs(value as number)) : value;
  const noteText = neg && negNote ? negNote : note;
  return (
    <div className={`flex items-start justify-between gap-4 py-2 ${sub ? 'ps-4 border-s border-border/50' : ''}`}>
      <div className="min-w-0">
        <p className={`text-sm ${strong ? 'font-bold text-foreground' : 'font-medium text-foreground/90'}`}>{neg && negLabel ? negLabel : label}</p>
        {noteText && <p className="text-xs text-muted-foreground mt-0.5">{noteText}</p>}
      </div>
      <p className={`shrink-0 font-mono-nums ${strong ? 'text-lg font-black' : 'text-sm font-bold'}`} dir="ltr">{shown}</p>
    </div>
  );
};

const SummaryBlock: React.FC<{ title: string; icon: any; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
  <div className="admin-card p-5">
    <h3 className="text-sm font-bold mb-3 flex items-center gap-2 pb-3 border-b border-border/50">
      <Icon className="w-4 h-4 text-primary" /> {title}
    </h3>
    <div className="divide-y divide-border/40">{children}</div>
  </div>
);

const SummaryCard: React.FC<{ label: string; note: string; value: number; tone: 'primary' | 'emerald' }> = ({ label, note, value, tone }) => (
  <div className={`admin-card p-6 ${tone === 'emerald' ? 'bg-emerald-500/10' : 'bg-primary/10'}`}>
    <p className={`text-sm font-bold ${tone === 'emerald' ? 'text-emerald-700' : 'text-primary'}`}>{label}</p>
    <p className={`text-2xl font-black font-mono-nums mt-1 ${tone === 'emerald' ? 'text-emerald-600' : 'text-primary'}`} dir="ltr">
      {formatCurrency(value)} <span className="text-xs">ج.م</span>
    </p>
    <p className="text-xs text-muted-foreground mt-1">{note}</p>
  </div>
);


// Arabic month names with Latin digits, so every number on the page reads the
// same way
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const weekLabel = (d: Date) => `${d.getDate()} ${AR_MONTHS[d.getMonth()]}`;
const ReportsPage: React.FC = () => {
  const { t } = useTheme();

  const { data: shipments = [], isLoading: shipmentsLoading } = useQuery<any[]>({
    queryKey: ['shipments'],
    queryFn: () => api.shipments.getAll()
  });

  const { data: couriers = [], isLoading: couriersLoading } = useQuery<any[]>({
    queryKey: ['couriers'],
    queryFn: () => api.couriers.getAll()
  });

  // Calculate Governorates Data
  const governorateData = useMemo(() => {
    const counts: Record<string, number> = {};
    shipments.forEach(s => {
      counts[s.governorate] = (counts[s.governorate] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [shipments]);

  // Each bar is named by its real date range, so a week with nothing in it
  // reads as an empty week, not a broken chart
  const weeklyGrowthData = useMemo(() => {
    return [3, 2, 1, 0].map(weekOffset => {
      const start = startOfWeek(subWeeks(new Date(), weekOffset));
      const end = endOfWeek(subWeeks(new Date(), weekOffset));
      const count = shipments.filter(s => {
        const d = new Date(s.createdAt);
        return isWithinInterval(d, { start, end });
      }).length;
      return {
        name: weekLabel(start) + ' – ' + weekLabel(end),
        count
      };
    });
  }, [shipments]);

  // Top Performing Couriers
  const topCouriersData = useMemo(() => {
    return couriers.map(c => {
      const cs = shipments.filter(s => s.courierId === c.id);
      const del = cs.filter(s => s.status === 'delivered').length;
      return { 
        name: c.name, 
        delivered: del,
        rate: cs.length > 0 ? Math.round((del / cs.length) * 100) : 0 
      };
    }).sort((a, b) => b.delivered - a.delivered).slice(0, 5);
  }, [couriers, shipments]);

  const { data: finance } = useFinanceSummary();

  const exportCSV = () => {
    const headers = ['Tracking,Customer,City,Governorate,Price,Status,Date'];
    const rows = shipments.map(s => {
      return `${s.trackingId},${s.customerName},${s.city},${s.governorate},${s.price},${s.status},${s.createdAt}`;
    });
    const csv = [...headers, ...rows].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `elmona-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t.exportCSV);
  };

  if (shipmentsLoading || couriersLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">جاري تحميل التقارير...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in pb-10" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black">{t.reports}</h2>
          <p className="text-muted-foreground text-sm">تحليل شامل لأداء الشحن والنمو الإحصائي</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl border-primary/20 hover:bg-primary/5" onClick={exportCSV}>
            <Download className="w-4 h-4 me-2 text-primary" />
            {t.exportCSV}
          </Button>
        </div>
      </div>

      {shipments.length === 0 ? (
        <EmptyState title={t.noDataYet} />
      ) : (
        <>
          {/* ملخص الشركة: الشحنات، مكسبك، المتاجر — بالترتيب ده */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SummaryCard
                label={money.totalVolume.label}
                note={money.totalVolume.note}
                value={(finance?.feesEarned ?? 0) + (finance?.merchantEarnings ?? 0)}
                tone="primary"
              />
              <SummaryCard
                label={money.merchantEarnings.label}
                note={money.merchantEarnings.note}
                value={finance?.merchantEarnings ?? 0}
                tone="emerald"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <SummaryBlock title="الشحنات" icon={Package}>
                <MoneyRow label={money.shipmentsTotal.label} note={money.shipmentsTotal.note} value={String(shipments.length)} />
                <MoneyRow label={money.shipmentsDelivered.label} note={money.shipmentsDelivered.note} value={String(shipments.filter(s => s.status === 'delivered').length)} />
                <MoneyRow label={money.shipmentsReturned.label} note={money.shipmentsReturned.note} value={String(shipments.filter(s => s.status === 'returned').length)} />
                <MoneyRow label={money.shipmentsInTransit.label} note={money.shipmentsInTransit.note} value={String(shipments.filter(s => ['assigned', 'out_for_delivery'].includes(s.status)).length)} />
                <MoneyRow label={money.shipmentsCancelled.label} note={money.shipmentsCancelled.note} value={String(shipments.filter(s => s.status === 'cancelled').length)} />
                <MoneyRow label={money.cashCollected.label} note={money.cashCollected.note} value={formatCurrency(finance?.cashCollected ?? 0)} />
                <MoneyRow label={money.paidOut.label} note={money.paidOut.note} value={formatCurrency(finance?.paidOut ?? 0)} />
              </SummaryBlock>

              <SummaryBlock title="مكسبك" icon={CircleDollarSign}>
                <MoneyRow label={money.feesEarned.label} note={money.feesEarned.note} value={formatCurrency(finance?.feesEarned ?? 0)} strong />
                <MoneyRow label={money.deliveryFees.label} note={money.deliveryFees.note} value={formatCurrency(finance?.deliveryFees ?? 0)} sub />
                <MoneyRow label={money.returnFees.label} note={money.returnFees.note} value={formatCurrency(finance?.returnFees ?? 0)} sub />
                <MoneyRow label={money.otherIncome.label} note={money.otherIncome.note} value={formatCurrency(finance?.otherIncome ?? 0)} sub />
                <MoneyRow label={money.totalExpenses.label} note={money.totalExpenses.note} value={formatCurrency(finance?.totalExpenses ?? 0)} strong />
                <MoneyRow label={money.courierShares.label} note={money.courierShares.note} value={formatCurrency(finance?.courierShares ?? 0)} sub />
                <MoneyRow label={money.manualExpenses.label} note={money.manualExpenses.note} value={formatCurrency(finance?.manualExpenses ?? 0)} sub />
                {(finance?.openingAdjustments ?? 0) > 0 && (
                  <MoneyRow label={money.openingAdjustment.label} note={money.openingAdjustment.note} value={formatCurrency(finance?.openingAdjustments ?? 0)} sub />
                )}
                <MoneyRow label={money.netProfit.label} negLabel="عليك" note={money.netProfit.note} negNote={money.netProfit.noteNeg} value={finance?.netProfit ?? 0} strong />
                <MoneyRow label="يعني كام في إيدك" negLabel="يعني كام عليك" note="اللي في إيدك دلوقتي: الكاش اللي دخل ناقص اللي طلع" negNote={money.cashInHand.noteNeg} value={finance?.cashInHand ?? 0} />
                <MoneyRow label={money.custodyOutstanding.label} negLabel="المناديب عليهم" note={money.custodyOutstanding.note} negNote={money.custodyOutstanding.noteNeg} value={finance?.custodyOutstanding ?? 0} />
              </SummaryBlock>

              <SummaryBlock title="المتاجر" icon={Store}>
                <MoneyRow label={money.merchantCount.label} note={money.merchantCount.note} value={String(finance?.merchantCount ?? 0)} />
                <MoneyRow label={money.merchantEarnings.label} note={money.merchantEarnings.note} value={formatCurrency(finance?.merchantEarnings ?? 0)} strong />
                <MoneyRow label={money.merchantPaid.label} note={money.merchantPaid.note} value={formatCurrency(finance?.merchantPaid ?? 0)} />
                <MoneyRow label={money.merchantPayable.label} negLabel="المتاجر عليهم" note={money.merchantPayable.note} negNote={money.merchantPayable.noteNeg} value={finance?.merchantPayable ?? 0} strong />
              </SummaryBlock>
            </div>
          </div>

          {/* Main Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Growth Chart */}
            <div className="admin-card p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  {t.weeklyGrowth}
                </h3>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyGrowthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F8EF7" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#4F8EF7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="count" name="عدد الشحنات" stroke="#4F8EF7" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Governorates Chart */}
            <div className="admin-card p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-fuchsia-500" />
                  {t.topGovernorates}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={governorateData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {governorateData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {governorateData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between group">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-sm font-medium">{item.name}</span>
                      </div>
                      <span className="text-xs font-mono-nums font-bold bg-muted px-2 py-1 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">{item.value} شحنة</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row - Couriers */}
          <div className="grid grid-cols-1 gap-6">
            <div className="admin-card p-6">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-emerald-500" />
                  {t.fastestCouriers}
                </h3>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topCouriersData} layout="vertical" margin={{ top: 5, right: 12, left: 8, bottom: 5 }}>
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      orientation="right"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fontWeight: 'bold' }}
                      tickFormatter={(v: string) => (v && v.length > 14 ? v.slice(0, 14) + '…' : v)}
                    />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="delivered" name="تم تسليمه" radius={[0, 8, 8, 0]} maxBarSize={30}>
                      {topCouriersData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} opacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
