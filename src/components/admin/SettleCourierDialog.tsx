import React, { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Wallet, Truck, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { money } from '@/lib/money';
import { api } from '@/lib/api';

type Pending = { id: string; trackingId: string; price: number; shippingFee?: number };

type Props = {
  open: boolean;
  courierName: string;
  courierId: string;
  shipments: Pending[];
  onClose: () => void;
  onDone: () => void;
};

/**
 * The admin types the split himself. Nothing is inferred from a rate: the two
 * boxes start empty, and the handover figure is what is left of the cash after
 * both shares. The courier's share is booked as an expense by the settlement.
 */
export const SettleCourierDialog: React.FC<Props> = ({ open, courierName, courierId, shipments, onClose, onDone }) => {
  const [companyShare, setCompanyShare] = useState('');
  const [courierShare, setCourierShare] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cashPer = useMemo(
    () => shipments.map(s => ({ ...s, cash: (s.price || 0) + (s.shippingFee || 0) })),
    [shipments]
  );
  const totalCash = cashPer.reduce((sum, s) => sum + s.cash, 0);
  const company = Number(companyShare || 0);
  const courier = Number(courierShare || 0);
  const perShipment = company + courier;
  // the courier keeps his share out of the cash and hands over the rest; the
  // company's share is the fee it keeps, already inside that cash
  const handover = totalCash - courier * shipments.length;
  const tooMuch = cashPer.some(s => s.cash < courier) || cashPer.some(s => s.cash < perShipment);

  const reset = () => { setCompanyShare(''); setCourierShare(''); setError(null); };

  const submit = async () => {
    setError(null);
    if (shipments.length === 0) { setError('لا توجد شحنات للتسوية'); return; }
    if (tooMuch) { setError('حصة الشركة والمندوب أكبر من نقد إحدى الشحنات'); return; }
    if (handover < 0) { setError('الحصتان أكبر من إجمالي النقد المحصل'); return; }
    setSaving(true);
    try {
      const res = await api.finance.settleCourier(courierId, shipments.map(s => s.id), company, courier);
      if (!res?.success) throw new Error(res?.error || 'تعذر إتمام التسوية');
      reset();
      onDone();
      onClose();
    } catch (e: any) {
      setError(e?.message || 'تعذر إتمام التسوية');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { reset(); onClose(); } }}>
      <DialogContent dir="rtl" className="max-w-lg text-right">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Truck className="w-4 h-4 text-primary" /> تسوية {courierName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-xl bg-muted/40 p-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">عدد الشحنات</span>
              <span className="font-bold font-mono-nums">{shipments.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{money.cashCollected.label}</span>
              <span className="font-bold font-mono-nums">{formatCurrency(totalCash)} ج</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">حصة الشركة لكل شحنة</label>
              <Input
                inputMode="decimal"
                placeholder="0"
                value={companyShare}
                onChange={e => setCompanyShare(e.target.value)}
                className="text-right font-mono-nums"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">{money.courierShareThisSettlement.label} لكل شحنة</label>
              <Input
                inputMode="decimal"
                placeholder="0"
                value={courierShare}
                onChange={e => setCourierShare(e.target.value)}
                className="text-right font-mono-nums"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            تكتب الحصتين بنفسك. {money.courierShareThisSettlement.note}.
          </p>

          <div className="rounded-xl border border-border/60 p-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">إجمالي {money.courierShares.label}</span>
              <span className="font-bold font-mono-nums">{formatCurrency(courier * shipments.length)} ج</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">حصة الشركة</span>
              <span className="font-bold font-mono-nums">{formatCurrency(company * shipments.length)} ج</span>
            </div>
            <div className="flex justify-between text-sm pt-1 border-t border-border/60">
              <span className="font-bold flex items-center gap-1"><Wallet className="w-3.5 h-3.5" /> المطلوب توريده</span>
              <span className="font-black font-mono-nums">{formatCurrency(Math.max(0, handover))} ج</span>
            </div>
            <p className="text-xs text-muted-foreground">الفلوس اللي حصّلها − {money.courierShareThisSettlement.label}</p>
          </div>

          {tooMuch && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> حصة الشركة والمندوب أكبر من نقد إحدى الشحنات
            </p>
          )}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => { reset(); onClose(); }} className="rounded-xl">إلغاء</Button>
          <Button onClick={submit} disabled={saving || tooMuch} className="rounded-xl gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} تأكيد التسوية
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
