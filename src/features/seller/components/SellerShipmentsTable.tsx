import React from 'react';
import { Eye, Printer, Package } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { FinanceBadge } from '@/components/shared/FinanceBadge';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { SELLER_STATUS_LABELS } from '@/features/seller/components/SellerShipmentDetailDialog';
import type { Shipment } from '@/domain/types';
import type { Lang } from '@/i18n';

interface SellerShipmentsTableProps {
  shipments: Shipment[];
  lang: Lang;
  onDetails: (shipment: Shipment) => void;
  onPrint: (shipment: Shipment) => void;
}

/** جدول شحنات التاجر */
const SellerShipmentsTable: React.FC<SellerShipmentsTableProps> = ({ shipments, lang, onDetails, onPrint }) => {
  const { t } = useTheme();

  return (
  <div className="overflow-x-auto">
    <table className="w-full text-right text-sm">
      <thead className="bg-muted/50 text-muted-foreground border-b text-xs uppercase font-bold tracking-wider">
        <tr>
          <th className="p-5 font-bold">رقم التتبع</th>
          <th className="p-5 font-bold text-center">العميل</th>
          <th className="p-5 font-bold text-center">المحافظة / المدينة</th>
          <th className="p-5 font-bold text-center">المبلغ</th>
          <th className="p-5 font-bold text-center">الحالة</th>
          <th className="p-5 font-bold text-center">المالية</th>
          <th className="p-5 font-bold text-center">التاريخ</th>
          <th className="p-5 font-bold"></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-muted/30">
        {shipments.length === 0 ? (
          <tr>
            <td colSpan={8} className="p-20 text-center text-muted-foreground">
              <Package className="w-16 h-16 mx-auto mb-4 opacity-10" />
              <p className="text-lg font-bold">لا توجد شحنات مطابقة للبحث</p>
              <p className="text-xs opacity-60">جرب البحث بكلمات أخرى أو تغيير الفلتر</p>
            </td>
          </tr>
        ) : (
          shipments.map(shipment => {
            const sLabel = SELLER_SELLER_STATUS_LABELS[shipment.status];
            return (
              <tr key={shipment.id} className="hover:bg-muted/30 transition-colors group">
                <td className="p-5 font-black font-mono-nums text-primary text-xs tracking-tight">{shipment.trackingId}</td>
                <td className="p-5 text-center">
                  <div className="font-bold">{shipment.customerName}</div>
                  <div className="text-xs font-mono-nums text-muted-foreground mt-0.5">{shipment.customerPhone}</div>
                </td>
                <td className="p-5 text-center font-medium opacity-80">{shipment.governorate} — {shipment.city}</td>
                <td className="p-5 text-center">
                  <div className="font-black text-primary">{formatCurrency(shipment.price)} {t.egp}</div>
                  <div className="text-xs text-muted-foreground">التوصيل: {formatCurrency(shipment.shippingFee || 0)}</div>
                </td>
                <td className="p-5 text-center">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-black border ${sLabel?.cls || 'bg-muted text-muted-foreground'}`}>
                    {sLabel?.label || shipment.status}
                  </span>
                </td>
                <td className="p-5 text-center">
                  <FinanceBadge shipment={shipment} />
                </td>
                <td className="p-5 text-center text-muted-foreground text-xs font-bold">
                  {formatDate(shipment.createdAt, lang)}
                </td>
                <td className="p-5 text-left">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl gap-1.5 font-bold h-9 px-3"
                      onClick={() => onDetails(shipment)}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      التفاصيل
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="rounded-xl gap-2 font-bold h-9 px-4 hover:shadow-lg transition-all"
                      onClick={() => onPrint(shipment)}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      بوليصة
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>
  );
};

export default SellerShipmentsTable;
