import React, { useState, useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFinanceSummary, money } from '@/lib/money';
import { EmptyState } from '@/components/shared/EmptyState';
import { ChartTooltip } from '@/features/dashboard/components/ChartTooltip';
import CompanySummary from '@/features/reports/components/CompanySummary';
import ReportsCharts from '@/features/reports/components/ReportsCharts';
import ReportsHeader from '@/features/reports/components/ReportsHeader';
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
import { toast } from 'sonner';
import { startOfWeek, endOfWeek, subWeeks, isWithinInterval } from 'date-fns';

const COLORS = ['#4F8EF7', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];



/** One line of the company summary: the number, then exactly what it is. */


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
      <ReportsHeader onExport={exportCSV} />

      {shipments.length === 0 ? (
        <EmptyState title={t.noDataYet} />
      ) : (
        <>
          <CompanySummary money={money} finance={finance} shipments={shipments} />

          {/* Main Charts Row */}
          <ReportsCharts weeklyGrowthData={weeklyGrowthData} governorateData={governorateData} />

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
