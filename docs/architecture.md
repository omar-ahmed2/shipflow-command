# شكل الكود — دليل سريع

الملف ده بيقول **فين تحط أي حاجة جديدة** وليه الكود متقسّم كده. لو داخل على المشروع جديد، اقرأه قبل ما تكتب أول سطر.

## الفكرة في سطر

الصفحة بتركّب، والمكوّن بيعرض، والـ data بتكلّم السيرفر، والـ domain بيقول القواعد. مفيش طبقة بتعمل شغل طبقة تانية.

```
الصفحة (pages)  →  المكوّنات (features, components)  →  الداتا (data)  →  Supabase
        ↘____________________ domain (قواعد بس، من غير React) ____________________↙
```

## الفولدرات

| المسار | إيه اللي بيتحط فيه | إيه اللي ممنوع فيه |
| --- | --- | --- |
| `src/domain/` | الأنواع، الحالات والانتقالات المسموحة، تسميات الحالات، قواعد الفلوس | أي React، أي `supabase`، أي `fetch` |
| `src/data/` | كل نداء لـ Supabase، ملف لكل كيان (`shipments.ts`, `sellers.ts` …) | أي JSX، أي `toast`، أي تنسيق |
| `src/lib/` | أدوات عامة: `dates`, `money`, `supabase` client, `api` المركّب | منطق خاص بشاشة معيّنة |
| `src/features/<مجال>/` | مكوّنات المجال (`components/`) وأدواته (`lib/`) — مثل `shipments`, `seller`, `reports`, `dashboard` | نداءات Supabase مباشرة |
| `src/components/shared/` | مكوّنات مشتركة بين أكتر من شاشة (`StatusBadge`, `TablePagination`, `UpdatePrompt` …) | منطق بيزنس |
| `src/components/ui/` | مكوّنات shadcn الأساسية | تعديل يدوي على سلوكها |
| `src/pages/<دور>/` | شاشة لكل ملف، بتركّب مكوّنات وبتوصل الحالة | حسابات مالية، نداءات Supabase، JSX ضخم |
| `src/layouts/` | الهيكل العام لكل دور (سايدبار، هيدر، تنقل سفلي) | منطق الشاشات |
| `src/hooks/` | هوكس مشتركة (`useAppUpdate`, `useConnectionHealth`) | JSX |

## القواعد اللي بنمشي عليها

1. **ملف واحد = مسؤولية واحدة.** أي ملف بيعدّي 200 سطر بيتقسّم. الاستثناءات: `src/integrations/supabase/types.ts` (مولّد) و`index.css` (متغيرات التصميم).
2. **الصفحة بتركّب، مش بتحسب.** لو الصفحة فيها جزء عرض كبير، يطلع مكوّن في `features/<المجال>/components/`.
3. **مفيش نداء Supabase بره `src/data`.** الشاشة بتنادي `api.…` وبس.
4. **الصلاحيات والقواعد في السيرفر.** الواجهة بتخفي وبتوجّه، لكن القرار في الداتابيز (RLS + triggers + RPCs). راجع `roles.md`.
5. **أي رقم مالي من view في الداتابيز.** ممنوع شاشة تجمع فلوس بنفسها — ده بيعمل حقيقة تانية غير اللي في التقارير. راجع `money.md`.
6. **`src/domain` من غير React.** القواعد لازم تتقرأ وتتختبر من غير ما تشغّل شاشة.
7. **الملفات اللي بتتنقل بتتنقل بكل حاجة معاها.** لو نقلت كود من صفحة لمكوّن ونسيت أيقونة أو دالة، البيلد بيعدّي والغلط بيظهر وقت الفتح (صفحة بيضا). قبل أي دفع شغّل:
   ```bash
   npm run check:names
   ```
8. **كل نشر بيتأكد على الشاشة الحقيقية.** البيلد الناجح مش دليل إن الشاشة شغالة.

## المسار الكامل لشحنة واحدة (مثال بيوضّح الطبقات)

```
CourierShipmentDetailPage  (pages/courier)
  └─ api.shipments.deliver(id, code)        (lib/api → data/shipments)
        └─ supabase.rpc('deliver_shipment')  ← السيرفر بيقارن الكود ويكتب الحدث
  └─ StatusBadge / ShipmentTimeline          (components/shared, features/shipments)
```

الصفحة ما بتعرفش حاجة عن جدول الشحنات، والداتابيز هي اللي بتقرر إذا كان الكود صح.

## خريطة سريعة للشاشات

| الدور | المسارات |
| --- | --- |
| المشرف | `/dashboard`, `/shipments`, `/couriers`, `/sellers`, `/users`, `/settlements`, `/payments`, `/expenses`, `/reports`, `/settings` |
| التاجر | `/seller`, `/seller/shipments`, `/seller/financials` |
| المندوب | `/courier`, `/courier/shipments`, `/courier/cod`, `/courier/profile` |

أي مسار مش تبع دور المستخدم بيوديه على صفحته الرئيسية (`App.tsx`).
