import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DeliveryVerifySheet from '@/features/courier/components/DeliveryVerifySheet';
import UpdateStatusSheet from '@/features/courier/components/UpdateStatusSheet';
import CourierTimeline from '@/features/courier/components/CourierTimeline';
import CourierShipmentCard from '@/features/courier/components/CourierShipmentCard';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { now } from '@/lib/dates';
import { COURIER_STATUSES } from '@/domain/shipments/status';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Phone, MapPin, ArrowLeft, CheckCircle, Shield, Loader2 } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { formatDateTime, formatCurrency } from '@/utils/formatters';
import { motion, AnimatePresence } from 'framer-motion';
import { pageVariants, bottomSheetVariants } from '@/animations/variants';

const CourierShipmentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { t, lang } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [updateOpen, setUpdateOpen] = useState(false);
  const [deliveryConfirmOpen, setDeliveryConfirmOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('');
  const [note, setNote] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verified, setVerified] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Queries
  const { data: shipment, isLoading: shipLoading } = useQuery({
    queryKey: ['shipment', id],
    queryFn: () => id ? api.shipments.getById(id) : Promise.reject('No ID'),
    enabled: !!id
  });

  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['shipment_events', id],
    queryFn: () => id ? api.shipments.getEvents(id) : Promise.resolve([]),
    enabled: !!id
  });

  if (shipLoading || eventsLoading) {
    return (
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">جاري تحميل تفاصيل الشحنة...</p>
        </div>
    );
  }

  if (!shipment) return <div className="p-8 text-center">{t.noResults}</div>;

  const ACTOR_ROLE_LABELS: Record<string, string> = {
    admin: 'الشركة / الإدارة',
    courier: 'المندوب',
    seller: 'المتجر',
  };

  const handleUpdate = async (statusOverride?: string) => {
    const trimmedNote = note.trim();
    const finalStatus = statusOverride || newStatus;
    if (!finalStatus && !trimmedNote) return;
    
    setIsUpdating(true);
    try {
      const targetStatus = finalStatus || shipment.status;

      if (finalStatus) {
        const updates: any = { status: finalStatus, updatedAt: now() };
        if (finalStatus === 'delivered') updates.deliveredAt = now();
        await api.shipments.update(shipment.id, updates);
      }

      await api.shipments.addEvent({
        shipmentId: shipment.id,
        status: targetStatus,
        notes: trimmedNote || undefined,
        actor: user?.id || null,
        actorRole: 'courier'
      });

      await api.notifications.create({
        targetRole: 'admin',
        type: finalStatus === 'delivered' ? 'success' : finalStatus ? 'warning' : 'info',
        title: finalStatus ? t.statusUpdated : 'ملاحظة جديدة من المندوب',
        message: finalStatus
          ? `${shipment.trackingId} ← ${t[finalStatus as keyof typeof t]}${trimmedNote ? ` (${trimmedNote})` : ''}`
          : `${shipment.trackingId}: ${trimmedNote}`,
        link: `/shipments/${shipment.id}`,
      });

      toast.success(finalStatus ? t.statusUpdated : 'تمت إضافة الملاحظة بنجاح');
      setUpdateOpen(false);
      setDeliveryConfirmOpen(false);
      setNewStatus('');
      setNote('');
      setVerifyCode('');
      setVerified(false);
      queryClient.invalidateQueries({ queryKey: ['shipment', id] });
      queryClient.invalidateQueries({ queryKey: ['shipment_events', id] });
    } catch (err: any) {
      toast.error(err.message || 'حدث خطأ أثناء التحديث');
    } finally {
      setIsUpdating(false);
    }
  };

  // الكود بيتقارن على السيرفر: الشاشة بتبعت الكود بس، والدالة هي اللي
  // بتتأكد وبتغيّر الحالة وتكتب الحدث.
  const handleVerify = async () => {
    setIsUpdating(true);
    setVerifyError('');
    try {
      await api.shipments.deliver(shipment.id, verifyCode.trim(), note.trim() || undefined);
      toast.success('تم تسجيل التسليم');
      setDeliveryConfirmOpen(false);
      setVerifyCode('');
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['shipment', id] });
      queryClient.invalidateQueries({ queryKey: ['shipment_events', id] });
      // المفتاح من غير id عشان يلغي قائمة شحنات المندوب كلها (الشاشة دي معهاش بروفايل المندوب)
      queryClient.invalidateQueries({ queryKey: ['courier_shipments'] });
    } catch (err: any) {
      setVerifyError(err?.message || t.wrongCode);
    } finally {
      setIsUpdating(false);
    }
  };

  const openDeliveryFlow = () => {
    setDeliveryConfirmOpen(true);
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="space-y-4" dir="rtl">
      <div className="flex justify-start">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1 flex-row-reverse">
            <ArrowLeft className="w-4 h-4" /> {t.myShipments}
        </Button>
      </div>
      <CourierShipmentCard shipment={shipment} onUpdateStatus={() => setUpdateOpen(true)} onDeliver={openDeliveryFlow} />

      <CourierTimeline events={events} lang={lang} />

      <UpdateStatusSheet
        open={updateOpen}
        isUpdating={isUpdating}
        status={newStatus}
        note={note}
        onStatusChange={setNewStatus}
        onNoteChange={setNote}
        onClose={() => setUpdateOpen(false)}
        onSubmit={() => {
          if (newStatus === 'delivered') {
            setUpdateOpen(false);
            setDeliveryConfirmOpen(true);
          } else {
            handleUpdate();
          }
        }}
      />

      <DeliveryVerifySheet
        open={deliveryConfirmOpen}
        isUpdating={isUpdating}
        verified={verified}
        code={verifyCode}
        error={verifyError}
        note={note}
        onCodeChange={(v) => { setVerifyCode(v); setVerifyError(''); }}
        onNoteChange={setNote}
        onClose={() => { setDeliveryConfirmOpen(false); setVerified(false); setVerifyCode(''); setVerifyError(''); }}
        onVerify={handleVerify}
        onFinalConfirm={() => handleUpdate('delivered')}
      />
    </motion.div>
  );
};

export default CourierShipmentDetailPage;
