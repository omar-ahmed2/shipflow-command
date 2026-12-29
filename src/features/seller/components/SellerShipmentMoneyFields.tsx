import React from 'react';
import { BadgeDollarSign, MessageSquare } from 'lucide-react';

interface SellerShipmentMoneyFieldsProps {
  formData: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

/** المبالغ والملاحظات في نموذج شحنة التاجر */
const SellerShipmentMoneyFields: React.FC<SellerShipmentMoneyFieldsProps> = ({ formData, onChange: handleChange }) => (
  <>
  <div className="space-y-4">
     <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2 justify-end flex-row-reverse">
        <BadgeDollarSign className="w-3 h-3" />
        المبالغ المالية
     </h3>
     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2 text-right">
          <label className="text-sm font-bold opacity-80">قيمة الأوردر (للتاجر) <span className="text-destructive">*</span></label>
          <div className="relative">
          <input 
              type="number" name="price" 
              value={formData.price} onChange={handleChange}
              className="w-full p-4 pr-14 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all font-mono-nums font-black"
              dir="ltr"
              required
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-bold">ج.م</span>
          </div>
      </div>

      <div className="space-y-2 text-right">
          <label className="text-sm font-bold opacity-80">توصيل المندوب (عمولتنا) <span className="text-destructive">*</span></label>
          <div className="relative">
          <input 
              type="number" name="shippingFee" 
              value={formData.shippingFee} onChange={handleChange}
              className="w-full p-4 pr-14 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all font-mono-nums font-black"
              dir="ltr"
              required
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-bold">ج.م</span>
          </div>
      </div>
    </div>
  </div>

  {/* Notes Section */}
  <div className="space-y-4">
     <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2 justify-end flex-row-reverse">
        <MessageSquare className="w-3 h-3" />
        ملاحظات
     </h3>
    <div className="space-y-2 text-right">
      <label className="text-sm font-bold opacity-80">ملاحظات تسليم الشحنة</label>
      <textarea 
        name="notes" 
        value={formData.notes} onChange={handleChange}
        className="w-full p-4 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all min-h-[120px] font-medium resize-none"
        placeholder="مثال: يرجى تسليم الشحنة بعد الساعة 4 عصراً..."
      ></textarea>
    </div>
  </div>
  </>
);

export default SellerShipmentMoneyFields;
