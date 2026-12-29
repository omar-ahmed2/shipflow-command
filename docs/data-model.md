# نموذج البيانات

قاعدة البيانات: Postgres على Supabase، كل الجداول في `public`، والـ RLS شغال على كل الجداول.

## الجداول

| الجدول | بيمثّل | أهم الأعمدة |
| --- | --- | --- |
| `users` | حساب أي مستخدم (مشرف/مندوب/تاجر) | `id` (نفس id حساب Auth)، `name`, `email`, `role`, `phone`, `status` |
| `couriers` | بيانات المندوب | `user_id`, `name`, `phone`, `zone`, `vehicle_type`, `status`, `join_date`, `notes` |
| `sellers` | بيانات التاجر | `user_id`, `store_name`, `phone`, `address`, `status`, `join_date` |
| `shipments` | الشحنة (البوليصة) | `tracking_id` (unique)، `verification_code`, بيانات العميل، `price`, `shipping_fee`, `payment_type`, `status`, `courier_id`, `seller_id`, `cod_collected`, `seller_settled`, `created_by`, `delivered_at` |
| `shipment_events` | سجل الشحنة | `shipment_id`, `status`, `note`, `actor`, `actor_role`, `timestamp` |
| `settlements` | تسوية مالية (لمندوب أو تاجر) | `courier_id`, `seller_id`, `amount`, `shipment_count`, `date`, `admin_id` |
| `settlement_splits` | تفصيل تسوية المندوب لكل شحنة | `settlement_id`, `shipment_id`, الحصص |
| `expenses` | مصروفات الشركة + حصص المناديب المسجلة كمصروف | `amount`, `description`, `category`, `spent_at`, `settlement_id` |
| `notifications` | إشعارات داخل التطبيق | `target_role`, `target_user_id`, `type`, `title`, `message`, `read`, `link` |
| `app_settings` | إعدادات على السيرفر (اسم الشركة) | `key`, `value`, `updated_by` |

## الـ views (كل الأرقام المالية بتتقرأ من هنا)

| الـ view | بيدي إيه |
| --- | --- |
| `shipment_money` | الشحنة بمنظور مالي: كاش من العميل، رسم الشركة، المستحق للتاجر، وهل اتسوّت |
| `merchant_balance` | رصيد كل تاجر: استحقاقه ناقص اللي اتدفع |
| `merchant_due` | المستحق لكل تاجر (اللي شاشة المتاجر بتقرأه) |
| `courier_custody` | الكاش اللي لسه مع كل مندوب |
| `finance_summary` | الملخص المالي الكامل (الإيراد، المصروف، الصافي، الكاش في الإيد، مستحقات التجار والمناديب) |
| `dashboard_daily` | أرقام اليوم اللي لوحة التحكم بتفتح بيها |

## قواعد مهمة في الداتابيز

- **`tracking_id` عليه unique index** — مستحيل يتكرر. بيتولّد حاليًا من المتصفح، فالاصطدام بيظهر كخطأ إدخال.
- **`sync_shipment_cash_flags`** (trigger): `cod_collected` و`courier_collected` بيتزامنوا، فأي واحد فيهم بيتكتب، التاني بيتبعه.
- **`guard_shipment_update`** (trigger): بيمنع المندوب من تغيير أي عمود غير الحالة والتاريخ والملاحظة وعلامة التحصيل.
- **`handle_new_user`** (trigger على `auth.users`): بيعمل صف في `public.users` لما يتعمل حساب.
- **`create_user_complete`**: إنشاء حساب مندوب/تاجر — بتتحقق جوه إن اللي بينادي أدمن.

## دوال موجودة مش مستخدمة

`delete_user_rpc`, `create_new_user`, `update_shipment_status_rpc` (غير موجودة في الواجهة)، و`get_dashboard_stats` / `get_courier_dashboard` / `get_seller_dashboard` / `bulk_update_shipments` (ملفوفة في `api.batch` اللي مش بيناديها حد)، بالإضافة إلى `search_shipments` و`get_*_dashboard_stats`. إما تتوصّل أو تتشال.

## تغيير الـ schema

كل تغيير بيتكتب migration في `supabase/migrations/`، ومفيش تعديل من لوحة Supabase غير للقراءة.
