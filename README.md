# ELMona Shipping — نظام إدارة الشحن

نظام إدارة شحنات لشركة توصيل: الشحنات، المناديب، المتاجر، تحصيل الكاش، التسويات، والتقارير.
واجهة عربية (RTL) مبنية على React + TypeScript + Vite، وكل البيانات على Supabase (Postgres + RLS).

- **التطبيق الحيّ:** https://elmonashipping.vercel.app
- **قاعدة البيانات:** مشروع Supabase `yomohsutjuniexpzsgzb` (فرع `main` = الإنتاج)

## التشغيل السريع

```bash
npm install
cp .env.example .env      # ثم املأ القيم من لوحة Supabase
npm run dev               # http://localhost:8080
npm run build             # بناء للإنتاج في dist/
```

تفاصيل أكثر في [`docs/how-to-run.md`](docs/how-to-run.md).

## الأدوار

| الدور | يشوف | يعمل |
| --- | --- | --- |
| `admin` (المشرف) | كل حاجة | كل حاجة: إنشاء المستخدمين، التسويات، الإعدادات |
| `courier` (المندوب) | شحناته هو بس | تغيير حالة الشحنة، تأكيد تحصيل الكاش |
| `seller` (التاجر) | شحناته هو بس | إنشاء شحنة، متابعة حالتها، حساباته |

التفاصيل الكاملة في [`docs/roles.md`](docs/roles.md).

## الهيكل الحالي

```
src/
  pages/          شاشات لكل دور (admin / courier / seller)
  layouts/        الهيكل العام لكل دور (قائمة، إشعارات، تسجيل خروج)
  components/     مكوّنات مشتركة + مكوّنات shadcn المستخدمة في ui/
  lib/            api.ts (كل نداءات البيانات)، money.ts (تعريفات الأرقام المالية)، supabase.ts، cache.ts
  context/        AuthContext (الجلسة والدور)، ThemeContext (اللغة والترجمة)
  hooks/          use-toast، useConnectionHealth، use-mobile
  i18n/           ملف الترجمة العربية (ar.ts)
  types/          الأنواع المولّدة من Supabase
  db/             بقايا نموذج أولي قديم على localStorage — مطلوب إزالته
supabase/
  migrations/     كل تغيير في قاعدة البيانات، بالترتيب الزمني
  rollback/       تعريفات ما قبل التغييرات، للرجوع
docs/             التوثيق
```

## قاعدة البيانات

كل تغيير في الـ schema بيتعمل من `supabase/migrations/` فقط. لوحة Supabase للقراءة، مش للتعديل.

## التوثيق

| الملف | إيه فيه |
| --- | --- |
| [`docs/overview.md`](docs/overview.md) | النظام بيعمل إيه، ولمين |
| [`docs/how-to-run.md`](docs/how-to-run.md) | التشغيل المحلي، متغيّرات البيئة، النشر |
| [`docs/roles.md`](docs/roles.md) | الأدوار والصلاحيات، وكل دور يقدر يعمل إيه |
| [`docs/data-model.md`](docs/data-model.md) | الجداول والـviews وقواعد الـRLS |
| [`docs/money.md`](docs/money.md) | كل رقم مالي: تعريفه ومن فين بيتحسب |
| [`docs/shipment-lifecycle.md`](docs/shipment-lifecycle.md) | حالات الشحنة والانتقالات المسموحة |

## ملاحظات للمطوّر الجديد

- الأرقام المالية كلها ليها تعريف واحد في [`docs/money.md`](docs/money.md) وفي `src/lib/money.ts`. لو حسبت رقم بنفسك في شاشة، يبقى فيه رقمين في النظام.
- `src/lib/api.ts` هو المكان الوحيد اللي بيتكلم مع قاعدة البيانات حاليًا (ما عدا ثلاث شاشات لسه بتنادي `supabase` مباشرة).
- `src/db/` ملفات قديمة من نسخة كانت بتخزّن في المتصفح؛ لسه بيتستخدم منها `now()` و`generateTrackingId()` بس.
