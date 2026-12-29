import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, CheckCircle, Loader2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { bottomSheetVariants } from '@/animations/variants';

interface DeliveryVerifySheetProps {
  open: boolean;
  isUpdating: boolean;
  verified: boolean;
  code: string;
  error: string;
  note: string;
  onCodeChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onClose: () => void;
  onVerify: () => void;
  onFinalConfirm: () => void;
}

/**
 * شيت تأكيد التسليم: المندوب بيدخل الكود اللي على البوليصة،
 * والكود بيتقارن على السيرفر. بعد ما يتحقق بيكتب ملاحظة ويأكد.
 */
const DeliveryVerifySheet: React.FC<DeliveryVerifySheetProps> = ({
  open, isUpdating, verified, code, error, note,
  onCodeChange, onNoteChange, onClose, onVerify, onFinalConfirm,
}) => {
  const { t } = useTheme();

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { if (!isUpdating) onClose(); }} />
          <motion.div variants={bottomSheetVariants} initial="initial" animate="animate" exit="exit"
            className="relative w-full max-w-lg bg-card rounded-t-[32px] p-6">
            <div className="w-12 h-1 bg-muted rounded-full mx-auto mb-6 opacity-50" />

            {!verified ? (
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">{t.confirmDelivery}</h3>
                  <p className="text-sm text-muted-foreground text-center px-4">{t.enterVerificationCode}</p>
                </div>
                <div>
                  <Input
                    value={code}
                    onChange={e => onCodeChange(e.target.value.toUpperCase())}
                    placeholder="SH-XXXX"
                    maxLength={7}
                    className="w-full text-center text-3xl font-mono-nums font-black tracking-[0.3em] rounded-2xl py-8 mt-2"
                    style={{ borderColor: error ? 'hsl(var(--destructive))' : undefined }}
                  />
                  {error && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-sm text-destructive mt-3 text-center font-medium">{error}</motion.p>
                  )}
                </div>
                <div className="flex gap-3">
                  <button onClick={onClose} disabled={isUpdating}
                    className="flex-1 py-4 rounded-2xl border font-bold text-sm">{t.cancel}</button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={onVerify}
                    disabled={code.length < 6 || isUpdating}
                    className="flex-1 py-4 rounded-2xl font-bold text-sm text-primary-foreground bg-primary disabled:opacity-50">
                    {t.verifyCode}
                  </motion.button>
                </div>
              </div>
            ) : (
              <motion.div className="space-y-6 text-center"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}>
                <motion.div
                  className="w-20 h-20 rounded-full mx-auto flex items-center justify-center bg-emerald-500/20"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                  <CheckCircle className="w-10 h-10 text-emerald-500" />
                </motion.div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold">{t.codeVerified}</h3>
                  <p className="text-sm text-muted-foreground">{t.verificationSuccess}</p>
                </div>
                <Textarea value={note} onChange={e => onNoteChange(e.target.value)} placeholder={t.addNote} className="rounded-2xl min-h-[100px] text-right" />
                <motion.button whileTap={{ scale: 0.97 }} onClick={onFinalConfirm}
                  disabled={isUpdating}
                  className="w-full py-4 rounded-2xl font-bold text-white shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                  {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
                  {t.finalConfirm}
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DeliveryVerifySheet;
