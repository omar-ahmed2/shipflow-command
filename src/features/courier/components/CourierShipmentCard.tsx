import React from 'react';
import { motion } from 'framer-motion';
import { Phone, MapPin, CheckCircle } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency } from '@/utils/formatters';

interface CourierShipmentCardProps {
  shipment: any;
  onUpdateStatus: () => void;
  onDeliver: () => void;
}

/** كارت الشحنة عند المندوب: العميل، العنوان، المبالغ، وأزرار الحالة والتسليم */
const CourierShipmentCard: React.FC<CourierShipmentCardProps> = ({ shipment, onUpdateStatus, onDeliver }) => {
  const { t } = useTheme();

  return (

  <div className="courier-card overflow-hidden">
    <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b flex-row-reverse">
      <div className="flex flex-col text-right">
        <span className="font-mono-nums font-bold text-sm tracking-tight">{shipment.trackingId}</span>
      </div>
      <StatusBadge status={shipment.status} size="md" />
    </div>
    <div className="p-5 space-y-4 text-right">
      <p className="font-semibold text-lg">{shipment.customerName}</p>
      <a href={`tel:${shipment.customerPhone}`} className="flex items-center gap-2 text-sm text-primary justify-end">
         {shipment.customerPhone} <Phone className="w-4 h-4" />
      </a>
      <div className="flex items-center gap-2 text-sm text-muted-foreground justify-end">
        {shipment.address}, {shipment.city}, {shipment.governorate} <MapPin className="w-4 h-4" />
      </div>
      <div className="space-y-3 bg-muted/50 p-4 rounded-2xl">
        <div className="flex justify-between items-center text-sm flex-row-reverse">
            <span className="text-muted-foreground">سعر الشحنة:</span>
            <span className="font-mono-nums font-bold">{formatCurrency(shipment.price)} {t.egp}</span>
        </div>
        <div className="flex justify-between items-center text-sm flex-row-reverse">
            <span className="text-muted-foreground">سعر التوصيل:</span>
            <span className="font-mono-nums font-bold">{formatCurrency(shipment.shippingFee || 0)} {t.egp}</span>
        </div>
        <div className="pt-2 border-t flex justify-between items-center flex-row-reverse">
            <span className="font-bold text-primary">إجمالي المبلغ المطلوب:</span>
            <span className="text-xl font-black font-mono-nums text-primary">{formatCurrency(shipment.price + (shipment.shippingFee || 0))} {t.egp}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2 justify-end">
        <span className="font-medium text-foreground">{shipment.paymentType === 'COD' ? t.cod : t.paid}</span>
        <span className="text-xs">:{t.payment}</span>
      </div>
      {shipment.notes && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5 text-right">
          <span className="text-amber-600 dark:text-amber-400 text-xs font-bold block mb-1">{t.notes}</span>
          <p className="text-sm whitespace-pre-wrap">{shipment.notes}</p>
        </div>
      )}
      {['assigned', 'out_for_delivery'].includes(shipment.status) && (
        <div className="grid grid-cols-2 gap-2">
          <motion.button whileTap={{ scale: 0.95 }}
            onClick={() => onUpdateStatus()}
            className="py-3 rounded-xl border text-sm font-medium">
            {t.updateStatus}
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }}
            onClick={onDeliver}
            className="py-3 rounded-xl text-sm font-bold text-primary-foreground bg-primary flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4" /> {t.deliver}
          </motion.button>
        </div>
      )}
    </div>
  </div>
  );
};

export default CourierShipmentCard;
