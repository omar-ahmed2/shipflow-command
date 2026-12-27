import React, { useState, useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { now } from '@/db/helpers';
import { EmptyState } from '@/components/shared/EmptyState';
import { Wallet, CheckCircle, Clock, Package, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/utils/formatters';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cardVariants, pageVariants } from '@/animations/variants';
import CountUp from 'react-countup';

const PaymentsPage: React.FC = () => {
  const { t } = useTheme();
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const { data: shipments = [], isLoading: shipmentsLoading } = useQuery<any[]>({
    queryKey: ['shipments'],
    queryFn: () => api.shipments.getAll()
  });

  const { data: couriers = [], isLoading: couriersLoading } = useQuery<any[]>({
    queryKey: ['couriers'],
    queryFn: () => api.couriers.getAll()
  });

  const codShipments = useMemo(() => 
    shipments.filter(s => s.paymentType === 'COD' && s.status === 'delivered'),
    [shipments]
  );

  const totalExpected = useMemo(() => 
    codShipments.reduce((s, sh) => s + sh.price + (sh.shippingFee || 0), 0),
    [codShipments]
  );

  const totalCollected = useMemo(() => 
    codShipments.filter(s => s.codCollected).reduce((s, sh) => s + sh.price + (sh.shippingFee || 0), 0),
    [codShipments]
  );

  const pending = totalExpected - totalCollected;
  const collectionPercent = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;

  const codByCourier = useMemo(() => 
    couriers.map(c => ({
      name: c.name,
      collected: codShipments.filter(s => s.courierId === c.id && s.codCollected).reduce((sum, s) => sum + s.price + (s.shippingFee || 0), 0),
      pending: codShipments.filter(s => s.courierId === c.id && !s.codCollected).reduce((sum, s) => sum + s.price + (s.shippingFee || 0), 0),
    })).filter(c => c.collected > 0 || c.pending > 0),
    [couriers, codShipments]
  );

  const markCollected = async (id: string) => {
    setIsUpdating(id);
    try {
      await api.shipments.update(id, { codCollected: true, updatedAt: now() });
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success(t.collectionConfirmed);
    } catch (err) {
      toast.error('حدث خطأ أثناء تحديث حالة التحصيل');
    } finally {
      setIsUpdating(null);
    }
  };

  const kpis = [
    { icon: Wallet, label: t.totalCODExpected, note: 'قيمة الشحنات اللي الدفع عند الاستلام واتسلمت', value: totalExpected, color: '#4F8EF7' },
    { icon: CheckCircle, label: t.totalCollected, note: 'اللي اتأكد إن المندوب حصّله من الفلوس دي', value: totalCollected, color: '#10B981' },
    { icon: Clock, label: t.pendingCollection, note: 'اتسلمت ولسه ما اتأكدش إن فلوسها اتحصّلت', value: pending, color: '#F59E0B' },
    { icon: Package, label: t.codShipments, note: 'عدد الشحنات اللي الدفع عند الاستلام واتسلمت', value: codShipments.length, color: '#A78BFA', isCount: true },
  ];

  if (shipmentsLoading || couriersLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">جاري تحميل بيانات المدفوعات...</p>
    </div>
  );

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="space-y-6">
      <h2 className="text-xl font-bold">{t.payments}</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={i} custom={i} variants={cardVariants} initial="initial" animate="animate"
            className="admin-card p-5 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl mb-3 flex items-center justify-center"
              style={{ background: `${kpi.color}15` }}>
              <kpi.icon className="w-5 h-5" style={{ color: kpi.color }} />
            </div>
            <div className="text-2xl font-bold font-mono-nums">
              {(kpi as any).isCount
                ? <CountUp end={kpi.value} duration={1} />
                : <><CountUp end={kpi.value} duration={1.5} separator="," /> <span className="text-sm">{t.egp}</span></>
              }
            </div>
            <p className="text-xs text-muted-foreground mt-1">{kpi.label}</p>
            <p className="text-[11px] text-muted-foreground/80 mt-1 leading-relaxed">{kpi.note}</p>
            <div className="absolute bottom-0 start-0 end-0 h-px"
              style={{ background: `linear-gradient(90deg, ${kpi.color}50, transparent)` }} />
          </motion.div>
        ))}
      </div>

      {/* Collection Progress */}
      {totalExpected > 0 && (
        <div className="admin-card p-6">
          <div className="flex justify-between items-center mb-3">
            <div>
            <h3 className="font-semibold text-sm">{t.collectionRate}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">نسبة اللي اتحصّل من إجمالي اللي كان متوقع</p>
          </div>
            <span className="text-2xl font-bold font-mono-nums" style={{ color: '#10B981' }}>
              {collectionPercent}%
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden bg-muted">
            <motion.div className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${collectionPercent}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              style={{ background: 'linear-gradient(90deg, #10B981, #34D399)' }} />
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>{t.collectedAmount} {formatCurrency(totalCollected)} {t.egp}</span>
            <span>{t.pendingAmount} {formatCurrency(pending)} {t.egp}</span>
          </div>
        </div>
      )}

      {codByCourier.length > 0 && (
        <div className="admin-card p-6">
          <h3 className="font-semibold text-sm">{t.codByCourier}</h3>
          <p className="text-xs text-muted-foreground mb-4">الأخضر اللي حصّله، والأصفر اللي لسه معلق عنده</p>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={codByCourier}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="collected" fill="#10B981" radius={[4, 4, 0, 0]} name={t.collected} />
                <Bar dataKey="pending" fill="#F59E0B" radius={[4, 4, 0, 0]} name={t.pendingCollection} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="p-4 border-b font-semibold text-sm">{t.codShipments}</div>
        {codShipments.length === 0 ? (
          <EmptyState title={t.noDataYet} />
        ) : (
          <div className="overflow-auto max-h-[600px]">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10 bg-card"><tr className="border-b">
                <th className="p-3 text-start font-medium">{t.tracking}</th>
                <th className="p-3 text-start font-medium">{t.customer}</th>
                <th className="p-3 text-start font-medium">{t.price}</th>
                <th className="p-3 text-start font-medium">{t.courier}</th>
                <th className="p-3 text-start font-medium">{t.collectionStatus}</th>
                <th className="p-3 text-start font-medium">{t.actions}</th>
              </tr></thead>
              <tbody>{codShipments.map(s => (
                <tr key={s.id} className="border-b hover:bg-primary/[0.03] transition-colors">
                  <td className="p-3 font-mono-nums text-xs">{s.trackingId}</td>
                  <td className="p-3">{s.customerName}</td>
                  <td className="p-3 font-mono-nums">{formatCurrency(s.price + (s.shippingFee || 0))} {t.egp}</td>
                  <td className="p-3">{couriers.find(c => c.id === s.courierId)?.name || '—'}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                      style={s.codCollected
                        ? { background: 'rgba(16,185,129,0.1)', color: '#10B981' }
                        : { background: 'rgba(245,158,11,0.1)', color: '#F59E0B' }}>
                      {s.codCollected ? t.collected : t.notCollected}
                    </span>
                  </td>
                  <td className="p-3">
                    {!s.codCollected && s.status === 'delivered' && (
                      <motion.div whileTap={{ scale: 0.95 }}>
                        <Button size="sm" variant="ghost" disabled={isUpdating === s.id} onClick={() => markCollected(s.id)}>
                            {isUpdating === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : t.markCollected}
                        </Button>
                      </motion.div>
                    )}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default PaymentsPage;
