/** صندوق التفاصيل اللي بيظهر فوق الرسوم البيانية. */
export const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border/50 bg-background/95 backdrop-blur-md p-3 shadow-2xl text-xs font-medium z-50">
      <p className="text-muted-foreground mb-2 pb-2 border-b border-border/50 uppercase tracking-wider text-xs">{label}</p>
      <div className="space-y-2">
        {payload.map((entry: any, i: number) => (
          <div key={i} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full shadow-sm" style={{ background: entry.color || entry.fill || entry.payload?.fill }} />
              <span className="text-muted-foreground">{entry.name}</span>
            </div>
            <span className="font-mono-nums font-semibold text-foreground tracking-tight">{entry.value}{entry.dataKey === 'rate' ? '%' : ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
