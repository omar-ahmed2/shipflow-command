import React from 'react';
import { Search, X } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SHIPMENT_STATUSES } from '@/domain/shipments/status';

interface ShipmentFiltersProps {
  search: string;
  status: string;
  courier: string;
  seller: string;
  couriers: any[];
  sellers: any[];
  onChange: (patch: { search?: string; status?: string; courier?: string; seller?: string }) => void;
  onClear: () => void;
}

/** فلاتر شاشة الشحنات: بحث، حالة، مندوب، مصدر */
const ShipmentFilters: React.FC<ShipmentFiltersProps> = ({ search, status, courier, seller, couriers, sellers, onChange, onClear }) => {
  const { t } = useTheme();
  const hasFilters = !!search || status !== 'all' || courier !== 'all' || seller !== 'all';

  return (
  <div className="admin-card p-4 flex flex-wrap gap-3 items-center">
    <div className="relative flex-1 min-w-[200px]">
      <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <Input placeholder={t.search} value={search} onChange={e => onChange({ search: e.target.value })} className="ps-9 rounded-xl" />
    </div>
    <Select value={status} onValueChange={v => onChange({ status: v })}>
      <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder={t.allStatuses} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t.allStatuses}</SelectItem>
        {SHIPMENT_STATUSES.map(s => <SelectItem key={s} value={s}>{t[s]}</SelectItem>)}
      </SelectContent>
    </Select>
    <Select value={courier} onValueChange={v => onChange({ courier: v })}>
      <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder={t.allCouriers} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t.allCouriers}</SelectItem>
        {couriers.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
      </SelectContent>
    </Select>
    <Select value={seller} onValueChange={v => onChange({ seller: v })}>
      <SelectTrigger className="w-44 rounded-xl"><SelectValue placeholder="كل المصادر" /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">كل المصادر</SelectItem>
        <SelectItem value="__admin__">شحنات الشركة</SelectItem>
        {sellers.map(s => <SelectItem key={s.id} value={s.id}>{s.storeName}</SelectItem>)}
      </SelectContent>
    </Select>
    {hasFilters && (
      <Button variant="ghost" size="sm" onClick={onClear}>
        <X className="w-3 h-3 me-1" /> {t.clearFilters}
      </Button>
    )}
  </div>
  );
};

export default ShipmentFilters;
