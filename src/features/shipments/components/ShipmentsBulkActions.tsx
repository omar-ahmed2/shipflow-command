import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

interface ShipmentsBulkActionsProps {
  count: number;
  deleteId: string | null;
  bulkConfirm: boolean;
  onDeleteOpenChange: (open: boolean) => void;
  onBulkOpenChange: (open: boolean) => void;
  onAskBulk: () => void;
  onConfirmDelete: () => void;
  onConfirmBulk: () => void;
}

/** شريط الإجراءات الجماعية وتأكيدات الحذف في شاشة الشحنات */
const ShipmentsBulkActions: React.FC<ShipmentsBulkActionsProps> = ({
  count, deleteId, bulkConfirm, onDeleteOpenChange, onBulkOpenChange,
  onAskBulk, onConfirmDelete, onConfirmBulk,
}) => {
  const { t } = useTheme();

  return (
    <>
      {count > 0 && (
        <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-xl border border-primary/20">
          <span className="text-sm font-medium">{count} {t.selected}</span>
          <Button variant="destructive" size="sm" onClick={onAskBulk}>
            <Trash2 className="w-3 h-3 me-1" /> {t.delete}
          </Button>
        </div>
      )}

      <ConfirmDialog open={!!deleteId} onOpenChange={onDeleteOpenChange} title={t.confirmDelete} description={t.deleteWarning} onConfirm={onConfirmDelete} />
      <ConfirmDialog
        open={bulkConfirm}
        onOpenChange={onBulkOpenChange}
        title={`حذف ${count} شحنة`}
        description="الحذف نهائي ومفيش رجوع فيه. الشحنات اللي كاشها اتحصّل أو اتعملت عليها تسوية مش هتتمسح."
        onConfirm={onConfirmBulk}
      />
    </>
  );
};

export default ShipmentsBulkActions;
