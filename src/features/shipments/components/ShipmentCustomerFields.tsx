import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GOVERNORATES } from '@/domain/shipments/governorates';

interface ShipmentCustomerFieldsProps {
  form: any;
  update: (key: string, value: string) => void;
}

/** بيانات العميل في نموذج إنشاء الشحنة */
const ShipmentCustomerFields: React.FC<ShipmentCustomerFieldsProps> = ({ form, update }) => {
  const { t } = useTheme();

  return (
  <div className="admin-card p-6 space-y-4">
    <h3 className="font-semibold text-sm mb-2">{t.customerInfo}</h3>
    <div>
      <Label>{t.customerName} *</Label>
      <Input value={form.customerName} onChange={e => update('customerName', e.target.value)} className="rounded-xl mt-1" required />
    </div>
    <div>
      <Label>{t.customerPhone} *</Label>
      <Input value={form.customerPhone} onChange={e => update('customerPhone', e.target.value)} placeholder="01XXXXXXXXX" className="rounded-xl mt-1 font-mono-nums" required />
    </div>
    <div>
      <Label>{t.address} *</Label>
      <Textarea value={form.address} onChange={e => update('address', e.target.value)} className="rounded-xl mt-1" required />
    </div>
    <div>
      <Label>{t.governorate} *</Label>
      <Select value={form.governorate} onValueChange={v => update('governorate', v)}>
        <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
        <SelectContent>
          {GOVERNORATES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
    <div>
      <Label>{t.city} *</Label>
      <Input value={form.city} onChange={e => update('city', e.target.value)} className="rounded-xl mt-1" required />
    </div>
  </div>
  );
};

export default ShipmentCustomerFields;
