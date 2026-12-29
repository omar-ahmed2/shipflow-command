import React from 'react';
import { Phone, MapPin } from 'lucide-react';

interface SellerShipmentCustomerFieldsProps {
  formData: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

/** بيانات العميل والعنوان في نموذج شحنة التاجر */
const SellerShipmentCustomerFields: React.FC<SellerShipmentCustomerFieldsProps> = ({ formData, onChange: handleChange }) => (
  <>
  <div className="space-y-4">
     <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2 justify-end flex-row-reverse">
        <Phone className="w-3 h-3" />
        بيانات التواصل
     </h3>
     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2 text-right">
          <label className="text-sm font-bold opacity-80">اسم العميل <span className="text-destructive">*</span></label>
          <input 
          type="text" name="customerName" 
          value={formData.customerName} onChange={handleChange}
          placeholder="الاسم الكامل للعميل"
          className="w-full p-4 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all font-bold"
          required
          />
      </div>
      <div className="space-y-2 text-right">
          <label className="text-sm font-bold opacity-80">رقم الهاتف <span className="text-destructive">*</span></label>
          <input 
          type="tel" name="customerPhone" 
          value={formData.customerPhone} onChange={handleChange}
          className="w-full p-4 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all font-mono font-bold"
          placeholder="01xxxxxxxxx"
          dir="ltr"
          required
          />
      </div>
    </div>
  </div>

  {/* Address Section */}
  <div className="space-y-4">
     <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2 justify-end flex-row-reverse">
        <MapPin className="w-3 h-3" />
        تفاصيل العنوان
     </h3>
     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2 text-right">
          <label className="text-sm font-bold opacity-80">المحافظة <span className="text-destructive">*</span></label>
          <input 
          type="text" name="governorate" 
          value={formData.governorate} onChange={handleChange}
          className="w-full p-4 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all font-bold"
          required
          />
      </div>
      <div className="space-y-2 text-right">
          <label className="text-sm font-bold opacity-80">المدينة / المنطقة <span className="text-destructive">*</span></label>
          <input 
          type="text" name="city" 
          value={formData.city} onChange={handleChange}
          className="w-full p-4 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all font-bold"
          required
          />
      </div>
    </div>
    <div className="space-y-2 text-right">
      <label className="text-sm font-bold opacity-80">العنوان التفصيلي <span className="text-destructive">*</span></label>
      <input 
        type="text" name="address" 
        value={formData.address} onChange={handleChange}
        className="w-full p-4 bg-muted/20 border-none rounded-2xl focus:ring-2 focus:ring-primary/40 transition-all font-bold"
        placeholder="رقم العمارة، الشقة، أو علامة مميزة..."
        required
      />
    </div>
  </div>
  </>
);

export default SellerShipmentCustomerFields;
