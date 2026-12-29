import React from 'react';
import { Package, Phone, MapPin } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FinanceBadge } from '@/components/shared/FinanceBadge';
import { formatCurrency } from '@/utils/formatters';

interface ShipmentInfoCardsProps {
  shipment: any;
  courierName: string;
  senderName: string;
}

/** كارت العميل + كارت تفاصيل الشحنة في صفحة الشحنة */
const ShipmentInfoCards: React.FC<ShipmentInfoCardsProps> = ({ shipment, courierName, senderName }) => {
  const { t } = useTheme();

  return (
    <>
  <div className="admin-card p-6">
    <h3 className="font-semibold text-sm mb-4">{t.customerInfo}</h3>
    <div className="space-y-3">
      <div className="flex items-center gap-2"><Package className="w-4 h-4 text-muted-foreground" /><span>{shipment.customerName}</span></div>
      <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /><span className="font-mono-nums">{shipment.customerPhone}</span></div>
      <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" /><span>{shipment.address}, {shipment.city}, {shipment.governorate}</span></div>
    </div>
  </div>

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
    </>
  );
};

export default ShipmentInfoCards;
