import React from 'react';
import { motion } from 'framer-motion';
import { Copy, Loader2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SHIPMENT_STATUSES } from '@/domain/shipments/status';

interface UpdateShipmentStatusCardProps {
  verificationCode?: string;
  newStatus: string;
  note: string;
  isUpdating: boolean;
  onStatusChange: (status: string) => void;
  onNoteChange: (note: string) => void;
  onSubmit: () => void;
}

/** كارت تغيير حالة الشحنة + ملاحظة، ورمز التسليم بيتحط في الملاحظة بزرار */
const UpdateShipmentStatusCard: React.FC<UpdateShipmentStatusCardProps> = ({
  verificationCode, newStatus, note, isUpdating, onStatusChange, onNoteChange, onSubmit,
}) => {
  const { t } = useTheme();

  return (
  <div className="admin-card p-6">
    <h3 className="font-semibold text-sm mb-4">{t.updateStatus}</h3>
    <div className="space-y-3">
      <div>
        <Label>{t.newStatus}</Label>
        <Select value={newStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {SHIPMENT_STATUSES.map(s => <SelectItem key={s} value={s}>{t[s]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <Label>{t.addNote}</Label>
          {verificationCode && (
            <Button 
              type="button" 
              variant="ghost" 
              size="sm" 
              className="h-6 text-xs text-primary px-2 hover:bg-primary/10" 
              onClick={() => onNoteChange(note ? `${note}\nرمز التسليم: ${verificationCode}` : `رمز التسليم: ${verificationCode}`)}
            >
              <Copy className="w-3 h-3 me-1" />
              إدراج رمز التسليم
            </Button>
          )}
        </div>
        <Textarea value={note} onChange={e => onNoteChange(e.target.value)} className="rounded-xl" />
      </div>
      <motion.div whileTap={{ scale: 0.97 }}>
        <Button onClick={onSubmit} disabled={(!newStatus && !note.trim()) || isUpdating} className="rounded-xl">
          {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : t.saveUpdate}
        </Button>
      </motion.div>
    </div>
  </div>
  );
};

export default UpdateShipmentStatusCard;
