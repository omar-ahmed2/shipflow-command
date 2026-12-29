import React from 'react';
import { Loader2, MessageSquarePlus } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/utils/formatters';
import { ACTOR_ROLE_LABELS } from '@/domain/shipments/labels';
import type { Lang } from '@/i18n';

/** ألوان واسم كل حالة في شاشة التاجر */
export const SELLER_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  pending: { label: 'قيد الانتظار', cls: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  assigned: { label: 'تم التعيين', cls: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  out_for_delivery: { label: 'جاري التوصيل', cls: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
  delivered: { label: 'تم التوصيل', cls: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  returned: { label: 'مرتجع', cls: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  cancelled: { label: 'مُلغاة', cls: 'bg-muted text-muted-foreground border-border' },
};

interface SellerShipmentDetailDialogProps {
  shipment: any;
  events: any[];
  eventsLoading: boolean;
  newNote: string;
  isAddingNote: boolean;
  lang: Lang;
  onNoteChange: (note: string) => void;
  onAddNote: () => void;
  onClose: () => void;
}

/** تفاصيل شحنة التاجر + إضافة ملاحظة + سجل التحديثات */
const SellerShipmentDetailDialog: React.FC<SellerShipmentDetailDialogProps> = ({
  shipment, events, eventsLoading, newNote, isAddingNote, lang, onNoteChange, onAddNote, onClose,
}) => (
  <Dialog open={!!shipment} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto rounded-[28px] p-6" dir="rtl">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="font-black text-base">تفاصيل الشحنة والملاحظات</h2>
          <p className="text-xs font-mono-nums text-primary font-bold mt-0.5">{shipment.trackingId}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-black border ${SELLER_STATUS_LABELS[shipment.status]?.cls || 'bg-muted text-muted-foreground'}`}>
          {SELLER_STATUS_LABELS[shipment.status]?.label || shipment.status}
        </span>
      </div>

      <div className="space-y-4 mt-2">
        <div className="bg-muted/30 rounded-2xl p-4 space-y-1.5 text-sm">
          <p className="font-bold">{shipment.customerName}</p>
          <p className="text-xs font-mono-nums text-muted-foreground">{shipment.customerPhone}</p>
          <p className="text-xs text-muted-foreground">{shipment.address} — {shipment.city}، {shipment.governorate}</p>
        </div>

        {shipment.notes && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5">
            <span className="text-amber-600 dark:text-amber-400 text-xs font-bold block mb-1">ملاحظات الشحنة</span>
            <p className="text-sm whitespace-pre-wrap">{shipment.notes}</p>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-bold block">إضافة ملاحظة جديدة</label>
          <Textarea
            value={newNote}
            onChange={e => onNoteChange(e.target.value)}
            placeholder="اكتب ملاحظة للشركة أو المندوب..."
            className="rounded-xl min-h-[80px]"
          />
          <Button
            onClick={onAddNote}
            disabled={!newNote.trim() || isAddingNote}
            size="sm"
            className="rounded-xl gap-2 font-bold"
          >
            {isAddingNote ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MessageSquarePlus className="w-3.5 h-3.5" />}
            إرسال الملاحظة
          </Button>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-bold text-sm mb-3">سجل التحديثات والملاحظات</h3>
          {eventsLoading ? (
            <div className="flex justify-center p-4">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : events.length === 0 ? (
            <p className="text-xs text-muted-foreground">لا توجد تحديثات أو ملاحظات بعد</p>
          ) : (
            <div className="space-y-3">
              {events.map((ev: any, i: number) => (
                <div key={ev.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ${i === 0 ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                    {i < events.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                  </div>
                  <div className="pb-3 flex-1">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${SELLER_STATUS_LABELS[ev.status]?.cls || 'bg-muted text-muted-foreground'}`}>
                      {SELLER_STATUS_LABELS[ev.status]?.label || ev.status}
                    </span>
                    {ev.notes && (
                      <p className="text-xs text-foreground bg-muted/50 rounded-lg px-2.5 py-1.5 mt-1.5 whitespace-pre-wrap">
                        {ev.notes}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="font-medium">{ACTOR_ROLE_LABELS[ev.actorRole] || ev.actorRole || 'النظام'}</span>
                      <span>•</span>
                      <span>{formatDateTime(ev.timestamp, lang)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DialogContent>
  </Dialog>
);

export default SellerShipmentDetailDialog;
