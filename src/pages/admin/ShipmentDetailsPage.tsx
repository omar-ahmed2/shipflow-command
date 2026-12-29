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
import ShipmentInfoCards from '@/features/shipments/components/ShipmentInfoCards';
import UpdateShipmentStatusCard from '@/features/shipments/components/UpdateShipmentStatusCard';
import VerificationCodeCard from '@/features/shipments/components/VerificationCodeCard';
import AssignCourierCard from '@/features/shipments/components/AssignCourierCard';
import { useShipmentActions } from '@/features/shipments/hooks/useShipmentActions';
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

  // الحسابات والهوك بيتنادوا قبل أي return، لأن الهوكس لازم تتنداه في كل render
  const courierName = shipment?.courierId ? couriers.find(c => c.id === shipment.courierId)?.name || '—' : '—';
  const seller = shipment?.sellerId ? sellers.find(s => s.id === shipment.sellerId) : null;
  const senderName = seller?.storeName || 'شركة ELMona Shipping - المركز الرئيسي';
  const senderPhone = seller?.phone || '+201012345678';

  const { isUpdating, updateStatus, assignCourier } = useShipmentActions({
    shipment,
    seller,
    couriers,
    actorId: user?.id,
    statusUpdatedMessage: t.statusUpdated,
  });

  if (shipmentLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">جاري تحميل تفاصيل الشحنة...</p>
    </div>
  );

  if (!shipment) return <div className="p-8 text-center text-muted-foreground">الشحنة غير موجودة</div>;

  const handleUpdateStatus = () =>
    updateStatus(newStatus, note, () => { setNewStatus(''); setNote(''); });

  const handleAssignCourier = (courierId: string) => assignCourier(courierId);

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
          <ShipmentInfoCards shipment={shipment} courierName={courierName} senderName={senderName} />

          {shipment.verificationCode && (
            <VerificationCodeCard code={shipment.verificationCode} isPrinting={isPrinting} onCopy={copyCode} onPrint={handlePrintLabel} />
          )}

          <AssignCourierCard couriers={couriers} courierId={shipment.courierId} onAssign={handleAssignCourier} />

          <UpdateShipmentStatusCard
            verificationCode={shipment.verificationCode}
            newStatus={newStatus}
            note={note}
            isUpdating={isUpdating}
            onStatusChange={setNewStatus}
            onNoteChange={setNote}
            onSubmit={handleUpdateStatus}
          />
        </div>

        {/* Right - Timeline */}
        <ShipmentTimeline events={events} loading={eventsLoading} lang={lang} />
      </div>
    </motion.div>
  );
};

export default ShipmentDetailsPage;
