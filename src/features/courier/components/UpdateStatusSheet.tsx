import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { COURIER_STATUSES } from '@/domain/shipments/status';
import { bottomSheetVariants } from '@/animations/variants';

interface UpdateStatusSheetProps {
  open: boolean;
  isUpdating: boolean;
  status: string;
  note: string;
  onStatusChange: (status: string) => void;
  onNoteChange: (note: string) => void;
  onClose: () => void;
  /** لو الحالة «تم التسليم» الشاشة بتفتح شيت الكود بدل ما تحدّث على طول */
  onSubmit: () => void;
}

/** شيت تحديث الحالة عند المندوب: في الطريق / تم التسليم / مرتجع + ملاحظة */
const UpdateStatusSheet: React.FC<UpdateStatusSheetProps> = ({
  open, isUpdating, status, note, onStatusChange, onNoteChange, onClose, onSubmit,
}) => {
  const { t } = useTheme();

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div variants={bottomSheetVariants} initial="initial" animate="animate" exit="exit"
            className="relative w-full max-w-lg bg-card rounded-t-[32px] p-6 space-y-4">
            <div className="w-12 h-1 bg-muted rounded-full mx-auto mb-2 opacity-50" />
            <h3 className="text-xl font-bold text-center tracking-tight">{t.updateStatusTitle}</h3>
            <RadioGroup value={status} onValueChange={onStatusChange} className="space-y-2">
              {COURIER_STATUSES.map(s => (
                <div key={s} className="flex items-center gap-3 p-4 rounded-2xl border bg-muted/20 flex-row-reverse">
                  <RadioGroupItem value={s} id={`st-${s}`} />
                  <Label htmlFor={`st-${s}`} className="flex-1 text-right">
                    {s === 'delivered' ? '✓ ' : s === 'returned' ? '✗ ' : ''}{t[s]}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <Textarea value={note} onChange={e => onNoteChange(e.target.value)} placeholder={t.addNote} className="rounded-2xl min-h-[100px] text-right" />
            <motion.button whileTap={{ scale: 0.97 }}
              onClick={onSubmit}
              disabled={(!status && !note.trim()) || isUpdating}
              className="w-full py-4 rounded-2xl font-bold text-primary-foreground bg-primary disabled:opacity-50 flex items-center justify-center gap-2">
              {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
              {t.confirmUpdate}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UpdateStatusSheet;
