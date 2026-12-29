import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AssignCourierCardProps {
  couriers: any[];
  courierId?: string | null;
  onAssign: (courierId: string) => void;
}

/** كارت تعيين مندوب للشحنة */
const AssignCourierCard: React.FC<AssignCourierCardProps> = ({ couriers, courierId, onAssign }) => (
  <div className="admin-card p-6">
    <h3 className="font-semibold text-sm mb-4">تعيين مندوب التوصيل</h3>
    <div className="space-y-3">
      <div>
        <Label>اختر المندوب</Label>
        <Select value={courierId || ''} onValueChange={onAssign}>
          <SelectTrigger className="rounded-xl mt-1">
            <SelectValue placeholder="تحديد مندوب..." />
          </SelectTrigger>
          <SelectContent>
            {couriers.map(c => (
              <SelectItem key={c.id} value={c.id}>
                {c.name} ({c.zone})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  </div>
);

export default AssignCourierCard;
