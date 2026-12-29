import React from 'react';
import { Printer, X, CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { formatCurrency, formatDate } from '@/utils/formatters';
import type { Shipment } from '@/domain/types';

interface SellerShipmentLabelDialogProps {
  shipment: Shipment;
  sellerProfile: { store_name?: string; phone?: string } | null;
  onClose: () => void;
  onPrint: () => void;
}

/** معاينة بوليصة الشحن للمتجر قبل الطباعة */
const SellerShipmentLabelDialog: React.FC<SellerShipmentLabelDialogProps> = ({ shipment: printShipment, sellerProfile, onClose, onPrint }) => (
      <Dialog open={!!printShipment} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-[420px] p-0 overflow-hidden rounded-[32px] border-none shadow-2xl">
          <div className="flex items-center justify-between p-5 bg-muted/50 border-b">
            <h2 className="font-black text-base flex-1 text-right">معاينة بوليصة الشحن</h2>
            <div className="flex gap-2">
              <Button onClick={onPrint} size="sm" className="rounded-xl gap-2 h-9 px-4 font-bold shadow-lg shadow-primary/20">
                <Printer className="w-3.5 h-3.5" /> طباعة
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onClose()} className="rounded-xl h-9 w-9 p-0">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* AWB Content */}
          <div id="seller-print-section" className="p-6 font-sans bg-white text-black" dir="rtl">
            <div className="border-[4px] border-black p-5 flex flex-col gap-4 min-h-[300px]">
            
              {/* Header */}
              <div className="flex justify-between items-start border-b-[4px] border-black pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center">
                    <Package className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-right">
                    <h1 className="text-2xl font-black leading-none tracking-tighter">ELMona</h1>
                    <p className="text-xs font-bold tracking-[0.2em] opacity-80 mt-1">SHIPPING SERVICES</p>
                  </div>
                </div>
                <div className="text-left border-[2px] border-black p-2 bg-black text-white rounded-md">
                  <p className="text-xs font-bold text-center">
                    {formatDate(printShipment.createdAt, 'ar')}
                  </p>
                  <p className="text-xs font-mono-nums font-black tracking-widest mt-1 text-center">
                    {printShipment.trackingId}
                  </p>
                </div>
              </div>

              {/* Sender */}
              <div className="border-[2px] border-black rounded-lg overflow-hidden">
                <div className="bg-black text-white px-3 py-1 text-xs font-black text-right">الراسل (SENDER)</div>
                <div className="p-3 leading-tight text-right">
                  <p className="text-lg font-black">{sellerProfile?.store_name || 'ShipFlow Merchant'}</p>
                  <p className="text-xs mt-1 font-mono-nums font-bold text-gray-700">{sellerProfile?.phone}</p>
                </div>
              </div>

              {/* Receiver */}
              <div className="border-[4px] border-black rounded-xl overflow-hidden shadow-sm">
                <div className="bg-black text-white px-3 py-1.5 text-xs font-black text-right flex justify-between items-center">
                  <span>المرسَل إليه (RECEIVER)</span>
                  <span className="bg-white text-black px-2 py-0.5 rounded font-black text-xs">{printShipment.governorate}</span>
                </div>
                <div className="p-4 leading-relaxed text-right">
                  <p className="text-2xl font-black mb-1">{printShipment.customerName}</p>
                  <p className="text-base font-bold text-gray-800">{printShipment.address}</p>
                  <p className="text-base font-black border-b border-black/10 pb-2 mb-2">{printShipment.city} — {printShipment.governorate}</p>
                  <div className="pt-1">
                    <span className="text-xs text-gray-500 font-bold block mb-1">رقم هاتف العميل للتواصل:</span>
                    <p className="font-mono-nums text-3xl font-black tracking-widest">{printShipment.customerPhone}</p>
                  </div>
                </div>
              </div>

              {/* COD + Code */}
              <div className="flex gap-3">
                <div className="border-[4px] border-black flex-[2] flex flex-col items-center justify-center py-4 relative rounded-xl overflow-hidden">
                  <span className="absolute top-0 right-0 bg-black text-white text-xs px-2 py-1 font-black">
                    {printShipment.paymentType === 'COD' ? 'المبلغ المستحق (COD)' : 'الحالة (STATUS)'}
                  </span>
                  {printShipment.paymentType === 'COD' ? (
                    <div className="flex items-baseline gap-1 mt-3">
                      <p className="text-4xl font-black tracking-tight font-mono-nums">
                        {formatCurrency(printShipment.price + (printShipment.shippingFee || 0))}
                      </p>
                      <span className="text-xs font-black">EGP</span>
                    </div>
                  ) : (
                    <p className="text-xl font-black mt-3 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      مدفوع مسبقاً
                    </p>
                  )}
                </div>
                {printShipment.verificationCode && (
                  <div className="border-[4px] border-black flex-1 flex flex-col items-center justify-center p-3 text-center rounded-xl bg-muted/5">
                    <p className="text-xs font-black mb-1.5 opacity-60">كود التحقق</p>
                    <p className="text-3xl font-mono-nums font-black tracking-widest text-primary drop-shadow-sm">
                      {printShipment.verificationCode}
                    </p>
                  </div>
                )}
              </div>

              <div className="text-center mt-2 opacity-50">
                <p className="text-[9px] font-mono-nums font-black tracking-tighter uppercase">ELMona Logistics Solutions ™ — Printed via shipflow.app</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
);

export default SellerShipmentLabelDialog;
