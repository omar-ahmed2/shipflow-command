import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { now } from '@/lib/dates';
import { SHIPMENT_STATUSES, isStandardTransition } from '@/domain/shipments/status';
import { STATUS_LABELS_AR } from '@/domain/shipments/labels';
import ShipmentLabel from '@/features/shipments/components/ShipmentLabel';
import ShipmentTimeline from '@/features/shipments/components/ShipmentTimeline';
import type { ShipmentStatus } from '@/domain/types';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FinanceBadge } from '@/components/shared/FinanceBadge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Phone, MapPin, Package, Copy, QrCode, Printer, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/utils/formatters';
import { motion } from 'framer-motion';
import { pageVariants } from '@/animations/variants';
import QRCode from 'react-qr-code';


const ShipmentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [newStatus, setNewStatus] = useState<string>('');
  const [note, setNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // Queries
  const { data: shipment, isLoading: shipmentLoading } = useQuery({
    queryKey: ['shipment', id],
    queryFn: () => api.shipments.getById(id!),
    enabled: !!id
  });

  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['shipment-events', id],
    queryFn: () => api.shipments.getEvents(id!),
    enabled: !!id
  });

  const { data: couriers = [] } = useQuery<any[]>({
    queryKey: ['couriers'],
    queryFn: () => api.couriers.getAll()
  });

  const { data: sellers = [] } = useQuery<any[]>({
    queryKey: ['sellers'],
    queryFn: () => api.sellers.getAll()
  });

  if (shipmentLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">جاري تحميل تفاصيل الشحنة...</p>
    </div>
  );

  if (!shipment) return <div className="p-8 text-center text-muted-foreground">الشحنة غير موجودة</div>;

  const courierName = shipment.courierId ? couriers.find(c => c.id === shipment.courierId)?.name || '—' : '—';
  const seller = shipment.sellerId ? sellers.find(s => s.id === shipment.sellerId) : null;
  const senderName = seller?.storeName || 'شركة ELMona Shipping - المركز الرئيسي';
  const senderPhone = seller?.phone || '+201012345678';


  const handleUpdateStatus = async () => {
    const trimmedNote = note.trim();
    if (!newStatus && !trimmedNote) return;
    setIsUpdating(true);
    
    try {
      const targetStatus = (newStatus || shipment.status) as ShipmentStatus;

      if (newStatus) {
        const updates: Record<string, any> = { status: newStatus, updatedAt: now() };
        if (newStatus === 'delivered') updates.deliveredAt = now();
        await api.shipments.update(shipment.id, updates);
      }

      // تغيير بره المسار المعتاد مسموح للمشرف، بس بيتكتب صريح في السجل
      const overrideNote =
        newStatus && newStatus !== shipment.status && !isStandardTransition(shipment.status as any, newStatus as any)
          ? `تغيير إداري خارج المسار المعتاد (${shipment.status} ← ${newStatus})`
          : undefined;

      await api.shipments.addEvent({
        shipmentId: shipment.id, 
        status: targetStatus,
        notes: [overrideNote, trimmedNote].filter(Boolean).join(' — ') || undefined, 
        actor: user?.id || null, 
        actorRole: 'admin'
      });

      // Notify seller if this shipment belongs to one
      if (seller?.userId) {
        await api.notifications.create({
          targetRole: 'seller',
          targetUserId: seller.userId,
          type: newStatus === 'delivered' ? 'success' : newStatus === 'returned' ? 'warning' : 'info',
          title: newStatus ? `تحديث شحنة #${shipment.trackingId}` : `ملاحظة جديدة على شحنة #${shipment.trackingId}`,
          message: newStatus
            ? `شحنتك إلى ${shipment.customerName} — ${STATUS_LABELS_AR[newStatus] || newStatus}${trimmedNote ? ` (${trimmedNote})` : ''}`
            : trimmedNote
        });
      }

      toast.success(newStatus ? t.statusUpdated : 'تمت إضافة الملاحظة بنجاح');
      setNewStatus('');
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['shipment', id] });
      queryClient.invalidateQueries({ queryKey: ['shipment-events', id] });
    } catch (err) {
      toast.error('حدث خطأ أثناء التحديث');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAssignCourier = async (selectedCourierId: string) => {
    setIsUpdating(true);
    try {
      await api.shipments.update(shipment.id, { 
        courierId: selectedCourierId, 
        status: 'assigned', 
        updatedAt: now() 
      });

      const c = couriers.find(x => x.id === selectedCourierId);

      await api.shipments.addEvent({ 
        shipmentId: shipment.id, 
        status: 'assigned',
        notes: `تم تعيين المندوب: ${c?.name}`, 
        actor: user?.id || null, 
        actorRole: 'admin'
      });

      if (c?.userId) {
        await api.notifications.create({
          targetRole: 'courier',
          targetUserId: c.userId,
          type: 'info',
          title: 'شحنة جديدة',
          message: `تم تعيين شحنة جديدة لك برقم ${shipment.trackingId}`,
          link: `/courier/shipments/view/${shipment.id}`
        });
      }

      toast.success('تم تعيين المندوب بنجاح');
      queryClient.invalidateQueries({ queryKey: ['shipment', id] });
      queryClient.invalidateQueries({ queryKey: ['shipment-events', id] });
    } catch (err) {
      toast.error('حدث خطأ أثناء تعيين المندوب');
    } finally {
      setIsUpdating(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(shipment.verificationCode || '');
      toast.success(t.copied);
    } catch {
      toast.error('المتصفح منع النسخ، اكتب الكود بإيدك: ' + (shipment.verificationCode || ''));
    }
  };

  const handlePrintLabel = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="max-w-5xl mx-auto">
      
      <ShipmentLabel
        shipment={shipment}
        courierName={courierName}
        senderName={senderName}
        senderPhone={senderPhone}
        lang={lang}
      />
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/shipments')}>← {t.shipments}</Button>
        <span className="text-muted-foreground">/</span>
        <span className="font-mono-nums text-sm">{shipment.trackingId}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left */}
        <div className="lg:col-span-3 space-y-4">
          {/* Customer Card */}
          <div className="admin-card p-6">
            <h3 className="font-semibold text-sm mb-4">{t.customerInfo}</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2"><Package className="w-4 h-4 text-muted-foreground" /><span>{shipment.customerName}</span></div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /><span className="font-mono-nums">{shipment.customerPhone}</span></div>
              <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" /><span>{shipment.address}, {shipment.city}, {shipment.governorate}</span></div>
            </div>
          </div>

          {/* Shipment Card */}
          <div className="admin-card p-6">
            <h3 className="font-semibold text-sm mb-4">{t.shipmentInfo}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="col-span-2 border-b pb-2 mb-2"><span className="text-muted-foreground block mb-1">المصدر / المتجر</span><p className="font-bold text-primary">{senderName}</p></div>
              <div className="col-span-2 grid grid-cols-3 gap-4 border-b pb-4 mb-2">
                <div><span className="text-muted-foreground text-xs block mb-1">سعر الشحنة</span><p className="font-mono-nums font-bold text-sm">{formatCurrency(shipment.price)} {t.egp}</p></div>
                <div><span className="text-muted-foreground text-xs block mb-1">سعر التوصيل</span><p className="font-mono-nums font-bold text-sm">{formatCurrency(shipment.shippingFee || 0)} {t.egp}</p></div>
                <div className="bg-primary/5 p-2 rounded-lg"><span className="text-primary text-xs font-bold block mb-1">إجمالي السعر</span><p className="font-mono-nums font-bold text-sm text-primary">{formatCurrency(shipment.price + (shipment.shippingFee || 0))} {t.egp}</p></div>
              </div>
              <div><span className="text-muted-foreground">{t.payment}</span><p>{shipment.paymentType === 'COD' ? t.cod : t.paid}</p></div>
              <div><span className="text-muted-foreground">{t.status}</span><div className="mt-1 flex flex-wrap gap-2"><StatusBadge status={shipment.status} /></div></div>
              <div><span className="text-muted-foreground">الفلوس</span><div className="mt-1 flex flex-wrap gap-2"><FinanceBadge shipment={shipment} /></div></div>
              <div><span className="text-muted-foreground">{t.courier}</span><p>{courierName}</p></div>
              {shipment.notes && (
                <div className="col-span-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mt-1">
                  <span className="text-amber-600 dark:text-amber-400 text-xs font-bold block mb-1">{t.notes}</span>
                  <p className="text-sm whitespace-pre-wrap">{shipment.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Verification Code Card */}
          {shipment.verificationCode && (
            <div className="admin-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <QrCode className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">{t.verificationCode}</h3>
              </div>
              <div className="flex items-start gap-6">
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-2">{t.verificationCodeDesc}</p>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl font-bold font-mono-nums tracking-widest text-primary">
                      {shipment.verificationCode}
                    </span>
                    <button onClick={copyCode} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">{t.verificationCodeHint}</p>
                </div>
                <div className="p-3 bg-white rounded-xl">
                  <QRCode value={shipment.verificationCode} size={80} level="M" />
                </div>
              </div>
              <button 
                onClick={handlePrintLabel} 
                disabled={isPrinting}
                className="w-full mt-4 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted transition-colors disabled:opacity-50"
              >
                {isPrinting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
                {isPrinting ? 'جاري التجهيز...' : t.printLabel}
              </button>
            </div>
          )}

          {/* Assign Courier */}
          <div className="admin-card p-6">
            <h3 className="font-semibold text-sm mb-4">تعيين مندوب التوصيل</h3>
            <div className="space-y-3">
              <div>
                <Label>اختر المندوب</Label>
                <Select value={shipment.courierId || ''} onValueChange={handleAssignCourier}>
                  <SelectTrigger className="rounded-xl mt-1">
                    <SelectValue placeholder="تحديد مندوب..." />
                  </SelectTrigger>
                  <SelectContent>
                    {couriers.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} ({c.zone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Update Status */}
          <div className="admin-card p-6">
            <h3 className="font-semibold text-sm mb-4">{t.updateStatus}</h3>
            <div className="space-y-3">
              <div>
                <Label>{t.newStatus}</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SHIPMENT_STATUSES.map(s => <SelectItem key={s} value={s}>{t[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>{t.addNote}</Label>
                  {shipment.verificationCode && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 text-xs text-primary px-2 hover:bg-primary/10" 
                      onClick={() => setNote(prev => prev ? `${prev}\nرمز التسليم: ${shipment.verificationCode}` : `رمز التسليم: ${shipment.verificationCode}`)}
                    >
                      <Copy className="w-3 h-3 me-1" />
                      إدراج رمز التسليم
                    </Button>
                  )}
                </div>
                <Textarea value={note} onChange={e => setNote(e.target.value)} className="rounded-xl" />
              </div>
              <motion.div whileTap={{ scale: 0.97 }}>
                <Button onClick={handleUpdateStatus} disabled={(!newStatus && !note.trim()) || isUpdating} className="rounded-xl">
                  {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : t.saveUpdate}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Right - Timeline */}
        <ShipmentTimeline events={events} loading={eventsLoading} lang={lang} />
      </div>
    </motion.div>
  );
};

export default ShipmentDetailsPage;
