import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Loader2, MessageSquarePlus } from 'lucide-react';
import { formatDateTime } from '@/utils/formatters';
import { STATUS_LABELS, ACTOR_ROLE_LABELS } from '@/features/seller/statusLabels';
import type { Shipment } from '@/domain/types';

interface SellerShipmentDetailsDialogProps {
  shipment: Shipment;
  events: any[];
  eventsLoading: boolean;
  newNote: string;
  onNoteChange: (value: string) => void;
  isAddingNote: boolean;
  onAddNote: () => void;
  onClose: () => void;
}

/** نافذة تفاصيل الشحنة والملاحظات في بوابة التاجر */
const SellerShipmentDetailsDialog: React.FC<SellerShipmentDetailsDialogProps> = ({
  shipment: detailShipment, events: detailEvents, eventsLoading,
  newNote, onNoteChange, isAddingNote, onAddNote, onClose,
}) => {
  const { lang } = useTheme();

  return (
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto rounded-[28px] p-6" dir="rtl">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h2 className="font-black text-base">تفاصيل الشحنة والملاحظات</h2>
              <p className="text-xs font-mono-nums text-primary font-bold mt-0.5">{detailShipment.trackingId}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-black border ${STATUS_LABELS[detailShipment.status]?.cls || 'bg-muted text-muted-foreground'}`}>
              {STATUS_LABELS[detailShipment.status]?.label || detailShipment.status}
            </span>
          </div>

          <div className="space-y-4 mt-2">
            <div className="bg-muted/30 rounded-2xl p-4 space-y-1.5 text-sm">
              <p className="font-bold">{detailShipment.customerName}</p>
              <p className="text-xs font-mono-nums text-muted-foreground">{detailShipment.customerPhone}</p>
              <p className="text-xs text-muted-foreground">{detailShipment.address} — {detailShipment.city}، {detailShipment.governorate}</p>
            </div>

            {detailShipment.notes && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5">
                <span className="text-amber-600 dark:text-amber-400 text-xs font-bold block mb-1">ملاحظات الشحنة</span>
                <p className="text-sm whitespace-pre-wrap">{detailShipment.notes}</p>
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
              ) : detailEvents.length === 0 ? (
                <p className="text-xs text-muted-foreground">لا توجد تحديثات أو ملاحظات بعد</p>
              ) : (
                <div className="space-y-3">
                  {detailEvents.map((ev: any, i: number) => (
                    <div key={ev.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ${i === 0 ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                        {i < detailEvents.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                      </div>
                      <div className="pb-3 flex-1">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${STATUS_LABELS[ev.status]?.cls || 'bg-muted text-muted-foreground'}`}>
                          {STATUS_LABELS[ev.status]?.label || ev.status}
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
};

export default SellerShipmentDetailsDialog;
