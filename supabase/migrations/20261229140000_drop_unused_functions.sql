-- حذف الدوال اللي مفيش أي حاجة بتستخدمها.
-- اتأكدنا قبل الحذف إن: مفيش نداء ليها من الكود، ولا من trigger، ولا من policy،
-- ولا من جوه دالة تانية. التعريفات محفوظة في docs/db/removed-functions.sql للرجوع.
--
-- اللي اتحذف:
--   get_admin_dashboard_stats    — الشاشة بتقرأ من dashboard_daily بدلها
--   get_courier_dashboard_stats  — الشاشة بتحسب من شحنات المندوب
--   get_seller_dashboard_stats   — نفس الحكاية
--   get_my_role                  — مش مستخدمة؛ is_admin/is_courier/is_seller هي المستخدمة
--   search_shipments             — البحث اتعمل في الواجهة على القائمة
--   update_updated_at_column     — نسخة قديمة؛ update_updated_at هي اللي مربوطة بالـ triggers
--
-- اللي اتساب: rls_auto_enable (مستخدمة في event trigger ensure_rls)،
-- update_updated_at (مربوطة بـ 4 triggers)، وكل الدوال اللي بتستخدمها الواجهة.

drop function if exists public.get_admin_dashboard_stats();
drop function if exists public.get_courier_dashboard_stats(uuid);
drop function if exists public.get_seller_dashboard_stats(uuid);
drop function if exists public.get_my_role();
drop function if exists public.search_shipments(text, shipment_status, date, date, integer);
drop function if exists public.update_updated_at_column();
