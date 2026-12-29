import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

/**
 * بعد كل نشر، أسماء ملفات الشاشات بتتغير. تاب مفتوح من قبل النشر بيحاول
 * يجيب ملف قديم مش موجود فيفضل أبيض لحد ما المستخدم يعمل refresh بنفسه.
 * هنا بنعمله refresh مرة واحدة تلقائيًا (وبحاجز دقيقة عشان ما نلفّش في حلقة).
 */
window.addEventListener('vite:preloadError', () => {
  const key = 'elmona:chunk-reload-at';
  const last = Number(sessionStorage.getItem(key) ?? 0);
  if (Date.now() - last > 60_000) {
    sessionStorage.setItem(key, String(Date.now()));
    window.location.reload();
  }
});

createRoot(document.getElementById("root")!).render(<App />);
