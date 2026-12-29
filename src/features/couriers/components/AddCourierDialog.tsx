import React from 'react';
import { Plus, Loader2, Eye, EyeOff } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface CourierFormState {
  name: string;
  phone: string;
  zone: string;
  vehicleType: string;
  email: string;
  password: string;
}

interface AddCourierDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: CourierFormState;
  onChange: (key: keyof CourierFormState, value: string) => void;
  onCreate: () => void;
  isCreating: boolean;
  showPassword: boolean;
  onTogglePassword: () => void;
  t: any;
}

/** نافذة إضافة مندوب جديد (بيانات المندوب + بيانات الدخول) */
const AddCourierDialog: React.FC<AddCourierDialogProps> = ({
  open, onOpenChange, form, onChange, onCreate, isCreating, showPassword, onTogglePassword, t,
}) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>{t.addCourier}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>{t.courierName} *</Label><Input value={form.name} onChange={e => onChange('name', e.target.value)} disabled={isCreating} className="rounded-xl mt-1" /></div>
          <div><Label>{t.phone} *</Label><Input value={form.phone} onChange={e => onChange('phone', e.target.value)} disabled={isCreating} className="rounded-xl mt-1" /></div>
          <div><Label>{t.zone} *</Label><Input value={form.zone} onChange={e => onChange('zone', e.target.value)} disabled={isCreating} className="rounded-xl mt-1" /></div>
          <div>
            <Label>{t.vehicleType}</Label>
            <Select value={form.vehicleType} onValueChange={v => onChange('vehicleType', v)} disabled={isCreating}>
              <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="motorcycle">{t.motorcycle}</SelectItem>
                <SelectItem value="car">{t.car}</SelectItem>
                <SelectItem value="van">{t.van}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <hr />
          <p className="text-xs text-muted-foreground">{t.loginDesc}</p>
          <div><Label>{t.email} *</Label><Input type="email" value={form.email} onChange={e => onChange('email', e.target.value)} disabled={isCreating} className="rounded-xl mt-1" /></div>
          <div>
            <Label>{t.password} *</Label>
            <div className="relative mt-1">
              <Input 
                type={showPassword ? "text" : "password"} 
                value={form.password} 
                onChange={e => onChange('password', e.target.value)} 
                disabled={isCreating} 
                className="rounded-xl pe-10" 
              />
              <button
                type="button"
                onClick={onTogglePassword}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isCreating}>{t.cancel}</Button>
          <Button onClick={onCreate} disabled={isCreating} className="rounded-xl">
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin me-2" /> : <Plus className="w-4 h-4 me-2" />}
            {t.addCourier}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
);

export default AddCourierDialog;
