import { useEffect, useState } from 'react';

const CHECK_INTERVAL_MS = 5 * 60 * 1000;

/** اسم ملف الجافاسكريبت الأساسي اللي التاب شغّال عليه دلوقتي */
const currentBundle = (): string | null => {
  const script = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]');
  return script?.src.split('/').pop() ?? null;
};

/**
 * بيسأل السيرفر كل شوية: هل فيه بناء جديد نزل؟
 *
 * ليه محتاجين ده: الـ service worker بيمسك نسخة الصفحة، فمهما ننشر،
 * التاب المفتوح بيفضل شغّال على الكود القديم لحد ما حد يعمل refresh بنفسه.
 * هنا بنقارن اسم ملف الجافاسكريبت اللي شغّال باسم الملف اللي في index.html الجديد،
 * ولو اختلفوا معناها فيه نسخة أحدث على السيرفر.
 */
export const useAppUpdate = (): boolean => {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const running = currentBundle();
    if (!running) return;

    const check = async () => {
      try {
        // الباراميتر عشان نعدّي الـ precache ونقرأ الـ index.html من الشبكة
        const res = await fetch(`/index.html?v=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const html = await res.text();
        const match = html.match(/assets\/index-[A-Za-z0-9_-]+\.js/);
        if (cancelled || !match) return;
        if (match[0].split('/').pop() !== running) setUpdateAvailable(true);
      } catch {
        // الشبكة قطعت أو السيرفر مش متاح — نجرب تاني في الدورة اللي بعدها
      }
    };

    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    const firstCheck = window.setTimeout(check, 30_000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearTimeout(firstCheck);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return updateAvailable;
};
