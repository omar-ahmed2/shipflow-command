import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppUpdate } from '@/hooks/useAppUpdate';

/**
 * شريط صغير بيظهر لما ينزل بناء جديد على السيرفر والتاب لسه شغّال على القديم.
 * من غيره، أي حد فاتح النظام بيفضل على نسخة قديمة ساعات من غير ما يعرف.
 */
const UpdatePrompt: React.FC = () => {
  const updateAvailable = useAppUpdate();
  if (!updateAvailable) return null;

  return (
    <div className="fixed bottom-24 sm:bottom-6 inset-x-0 z-[100] flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-primary/30 bg-card/95 backdrop-blur px-4 py-2.5 shadow-2xl">
        <span className="text-xs sm:text-sm font-bold">فيه نسخة أحدث من النظام</span>
        <Button size="sm" className="rounded-xl h-8 gap-1.5" onClick={() => window.location.reload()}>
          <RefreshCw className="w-3.5 h-3.5" />
          تحديث
        </Button>
      </div>
    </div>
  );
};

export default UpdatePrompt;
