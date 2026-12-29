import React from 'react';
import { formatCurrency } from '@/utils/formatters';

export const SummaryCard: React.FC<{ label: string; note: string; value: number; tone: 'primary' | 'emerald' }> = ({ label, note, value, tone }) => (
  <div className={`admin-card p-6 ${tone === 'emerald' ? 'bg-emerald-500/10' : 'bg-primary/10'}`}>
    <p className={`text-sm font-bold ${tone === 'emerald' ? 'text-emerald-700' : 'text-primary'}`}>{label}</p>
    <p className={`text-2xl font-black font-mono-nums mt-1 ${tone === 'emerald' ? 'text-emerald-600' : 'text-primary'}`} dir="ltr">
      {formatCurrency(value)} <span className="text-xs">ج.م</span>
    </p>
    <p className="text-xs text-muted-foreground mt-1">{note}</p>
  </div>
);
