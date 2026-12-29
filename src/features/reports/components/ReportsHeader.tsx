import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ReportsHeaderProps {
  onExport: () => void;
}

/** ترويسة شاشة التقارير */
const ReportsHeader: React.FC<ReportsHeaderProps> = ({ onExport }) => {
  const { t } = useTheme();

  return (
  <div className="flex items-center justify-between">
    <div>
      <h2 className="text-2xl font-black">{t.reports}</h2>
      <p className="text-muted-foreground text-sm">تحليل شامل لأداء الشحن والنمو الإحصائي</p>
    </div>
    <div className="flex gap-2">
      <Button variant="outline" className="rounded-xl border-primary/20 hover:bg-primary/5" onClick={onExport}>
        <Download className="w-4 h-4 me-2 text-primary" />
        {t.exportCSV}
      </Button>
    </div>
  </div>
  );
};

export default ReportsHeader;
