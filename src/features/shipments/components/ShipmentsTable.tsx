import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { Loader2, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/shared/EmptyState';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FinanceBadge } from '@/components/shared/FinanceBadge';
import { formatCurrency, formatDate } from '@/utils/formatters';
import type { Lang } from '@/i18n';

interface ShipmentsTableProps {
  rows: any[];
  total: number;
  isLoading: boolean;
  selected: Set<string>;
  lang: Lang;
  sellerName: (id: string | null) => string;
  courierName: (id: string | null) => string;
  onToggleAll: () => void;
  onToggle: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

/** جدول الشحنات في شاشة المشرف */
const ShipmentsTable: React.FC<ShipmentsTableProps> = ({
  rows, total, isLoading, selected, lang, sellerName, courierName, onToggleAll, onToggle, onCreate, onDelete,
}) => {
  const { t } = useTheme();
  const navigate = useNavigate();

  return (
  <div className="admin-card overflow-hidden min-h-[400px] relative">
    {isLoading ? (
      <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    ) : rows.length === 0 ? (
      <EmptyState title={t.noShipments} description={total === 0 ? t.startAddingShipments : t.noResults}
        actionLabel={total === 0 ? t.addFirstShipment : undefined}
        onAction={total === 0 ? onCreate : undefined} />
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="p-3 w-10"><input type="checkbox" checked={selected.size === rows.length && rows.length > 0} onChange={onToggleAll} className="rounded" /></th>
              <th className="p-3 text-start font-medium">{t.tracking}</th>
              <th className="p-3 text-start font-medium">المصدر / المتجر</th>
              <th className="p-3 text-start font-medium">{t.customer}</th>
              <th className="p-3 text-start font-medium">{t.phone}</th>
              <th className="p-3 text-start font-medium">{t.city}</th>
              <th className="p-3 text-start font-medium">{t.price}</th>
              <th className="p-3 text-start font-medium">{t.payment}</th>
              <th className="p-3 text-start font-medium">{t.status}</th>
              <th className="p-3 text-start font-medium">{t.financeStatus}</th>
              <th className="p-3 text-start font-medium">{t.courier}</th>
              <th className="p-3 text-start font-medium">{t.date}</th>
              <th className="p-3 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(s => (
              <tr key={s.id} className="border-b hover:bg-muted/30 transition-colors">
                <td className="p-3"><input type="checkbox" checked={selected.has(s.id)} onChange={() => onToggle(s.id)} className="rounded" /></td>
                <td className="p-3 font-mono-nums text-xs">{s.trackingId}</td>
                <td className="p-3 text-xs font-semibold">
                  {s.sellerId ? (
                    <button 
                      onClick={() => navigate(`/sellers/${s.sellerId}`)}
                      className="text-primary hover:underline"
                    >
                      {sellerName(s.sellerId)}
                    </button>
                  ) : (
                    <span className="text-muted-foreground">{sellerName(s.sellerId)}</span>
                  )}
                </td>
                <td className="p-3">{s.customerName}</td>
                <td className="p-3 font-mono-nums text-xs">{s.customerPhone}</td>
                <td className="p-3">{s.city}</td>
                <td className="p-3 font-mono-nums">{formatCurrency(s.price + (s.shippingFee || 0))} {t.egp}</td>
                <td className="p-3 text-xs">{s.paymentType === 'COD' ? t.cod : t.paid}</td>
                <td className="p-3"><StatusBadge status={s.status} /></td>
                <td className="p-3"><FinanceBadge shipment={s} /></td>
                <td className="p-3">
                  {s.courierId ? (
                    <button 
                      onClick={() => navigate(`/couriers/${s.courierId}`)}
                      className="hover:text-primary hover:underline transition-colors"
                    >
                      {courierName(s.courierId)}
                    </button>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="p-3 text-muted-foreground text-xs">{formatDate(s.createdAt, lang)}</td>
                <td className="p-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7">⋮</Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/shipments/${s.id}`)}><Eye className="w-3 h-3 me-2" /> {t.view}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDelete(s.id)} className="text-destructive"><Trash2 className="w-3 h-3 me-2" /> {t.delete}</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
  );
};

export default ShipmentsTable;
