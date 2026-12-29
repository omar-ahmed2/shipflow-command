import React from 'react';
import { formatCurrency } from '@/utils/formatters';

export const MoneyRow: React.FC<{ label: string; note?: string; negNote?: string; value: string | number; negLabel?: string; strong?: boolean; sub?: boolean }> = ({ label, note, negNote, value, negLabel, strong, sub }) => {
  const isNum = typeof value === 'number';
  const neg = isNum && (value as number) < 0;
  const shown = isNum ? formatCurrency(Math.abs(value as number)) : value;
  const noteText = neg && negNote ? negNote : note;
  return (
    <div className={`flex items-start justify-between gap-4 py-2 ${sub ? 'ps-4 border-s border-border/50' : ''}`}>
      <div className="min-w-0">
        <p className={`text-sm ${strong ? 'font-bold text-foreground' : 'font-medium text-foreground/90'}`}>{neg && negLabel ? negLabel : label}</p>
        {noteText && <p className="text-xs text-muted-foreground mt-0.5">{noteText}</p>}
      </div>
      <p className={`shrink-0 font-mono-nums ${strong ? 'text-lg font-black' : 'text-sm font-bold'}`} dir="ltr">{shown}</p>
    </div>
  );
};
