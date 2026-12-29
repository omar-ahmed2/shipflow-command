import React from 'react';
import { formatDateTime, formatCurrency } from '@/utils/formatters';
import type { Lang } from '@/i18n';

interface ShipmentLabelProps {
  shipment: any;
  courierName: string;
  senderName: string;
  senderPhone: string;
  lang: Lang;
}

/**
 * بوليصة الشحن اللي بتطلع من الطابعة.
 * مخفية على الشاشة وبتظهر بس وقت الطباعة.
 * مفيش رمز تسليم هنا بقصد: المندوب هو اللي بياخد الورقة دي، فما ينفعش يشوف الكود.
 */
const ShipmentLabel: React.FC<ShipmentLabelProps> = ({ shipment, courierName, senderName, senderPhone, lang }) => (
  <>
    <style>{`
      @media print {
        body * {
          visibility: hidden;
        }
        #print-section, #print-section * {
          visibility: visible;
        }
        #print-section {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          padding: 0mm !important;
          margin: 0 !important;
          background: white !important;
        }
        #print-section p, #print-section h1, #print-section h2, #print-section h3, #print-section span, #print-section div {
          color: black !important;
        }
        @page {
          margin: 0;
        }
      }
    `}</style>

    {/* --- PRINT ONLY AWB --- */}
    <div id="print-section" className="hidden print:block font-sans absolute top-0 left-0 w-full min-h-screen bg-white z-[9999]" dir="rtl">
      <div className="w-full max-w-[100mm] mx-auto bg-white border-[3px] border-black p-4 flex flex-col gap-3 min-h-[150mm] pb-8">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b-[3px] border-black pb-3">
          <div className="flex items-center gap-2">
            <img src="/ELMona Shipping.jpeg" className="w-14 h-14 object-contain" style={{ mixBlendMode: 'multiply' }} />
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">ELMona</h1>
              <p className="text-xs font-bold tracking-[0.2em] text-primary">SHIPPING</p>
            </div>
          </div>
          <p className="text-xs font-bold text-left italic">شحن قياسي / Standard Delivery</p>
        </div>
        <div className="text-left border-2 border-black p-1">
          <p className="text-xs font-bold text-center">التاريخ ({formatDateTime(shipment.createdAt, lang).split(' ')[0]})</p>
          <div className="flex items-center justify-center p-1 mt-1">
            <p className="text-xs font-mono font-bold tracking-widest">{shipment.trackingId}</p>
          </div>
        </div>

        {/* Seller / Sender */}
        <div className="border-[2px] border-black flex flex-col mt-2">
           <div className="bg-black text-white px-2 py-0.5 text-xs font-bold">الراسل (Sender)</div>
           <div className="p-2 leading-tight">
             <p className="text-sm font-black">{senderName}</p>
             <p className="text-xs mt-1 font-mono font-bold">TEL: {senderPhone}</p>
           </div>
        </div>

        {/* Customer / Receiver */}
        <div className="border-[3px] border-black flex flex-col mt-2">
           <div className="bg-black text-white px-2 py-1 text-xs font-bold leading-none">المرسَل إليه (Receiver) - محافظة {shipment.governorate}</div>
           <div className="p-3 leading-relaxed">
             <p className="text-xl font-black mb-1">{shipment.customerName}</p>
             <p className="text-base font-bold">{shipment.address}</p>
             <p className="text-sm font-bold mt-1 text-gray-800">{shipment.city} — {shipment.governorate}</p>
             <div className="mt-3 border-t-2 border-dashed border-gray-400 pt-2 flex flex-col">
                <span className="text-xs text-gray-600 font-bold">رقم الهاتف للتواصل:</span>
                <span className="font-mono text-2xl font-black tracking-wider leading-none mt-1">{shipment.customerPhone}</span>
             </div>
           </div>
        </div>

        {/* Financials & Courier */}
        <div className="flex gap-2 mt-2">
          <div className="border-[3px] border-black flex-[2] flex flex-col items-center justify-center py-4 relative">
            <span className="absolute top-0 right-0 bg-black text-white text-xs px-2 py-0.5 font-bold">المبلغ المطلوب عند الاستلام</span>
            {shipment.paymentType === 'COD' ? (
              <p className="text-3xl font-black tracking-tight mt-2">{formatCurrency(shipment.price + (shipment.shippingFee || 0))} <span className="text-sm font-bold">EGP</span></p>
            ) : (
              <p className="text-2xl font-black mt-2">خالص (مدفوع مسبقاً)</p>
            )}
          </div>
          
          <div className="border-[3px] border-black flex-1 flex flex-col items-center justify-center p-2 text-center">
            <p className="text-xs font-bold mb-1 border-b border-black pb-1 w-full uppercase">المندوب</p>
            <p className="text-sm font-black leading-tight mt-1">{courierName}</p>
          </div>
        </div>

        {/* no PIN on the printed label: the courier must not see it */}

        <div className="mt-auto pt-6 text-center">
          <p className="text-xs font-bold">يرجى التأكد من استلام الشحنة بحالتها السليمة.</p>
          <p className="text-[9px] font-mono font-bold mt-1">Generated by ELMona Shipping System ™</p>
        </div>
      </div>
    </div>
  </>
);

export default ShipmentLabel;
