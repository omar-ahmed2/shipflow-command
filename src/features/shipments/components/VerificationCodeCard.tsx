import React from 'react';
import { QrCode, Copy, Printer, Loader2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import QRCode from 'react-qr-code';

interface VerificationCodeCardProps {
  code: string;
  isPrinting: boolean;
  onCopy: () => void;
  onPrint: () => void;
}

/** كارت كود التحقق مع الـ QR وزرار الطباعة */
const VerificationCodeCard: React.FC<VerificationCodeCardProps> = ({ code, isPrinting, onCopy, onPrint }) => {
  const { t } = useTheme();

  return (
    <div className="admin-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <QrCode className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm">{t.verificationCode}</h3>
      </div>
      <div className="flex items-start gap-6">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground mb-2">{t.verificationCodeDesc}</p>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-nums tracking-widest text-primary">
              {code}
            </span>
            <button onClick={onCopy} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground">{t.verificationCodeHint}</p>
        </div>
        <div className="p-3 bg-white rounded-xl">
          <QRCode value={code} size={80} level="M" />
        </div>
      </div>
      <button 
        onClick={onPrint} 
        disabled={isPrinting}
        className="w-full mt-4 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted transition-colors disabled:opacity-50"
      >
        {isPrinting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
        {isPrinting ? 'جاري التجهيز...' : t.printLabel}
      </button>
    </div>
  );
};

export default VerificationCodeCard;
