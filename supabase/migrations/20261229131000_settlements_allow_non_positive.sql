-- 20261229131000_settlements_allow_non_positive.sql
--
-- التسوية لازم تتسجل حتى لو صافيها صفر أو سالب.
--
-- قبل كده: settlements كان عليها check (amount > 0). فتاجر كل شحناته مرتجعة
-- (يبقى عليه رسوم الشحن) أو صافي حسابه صفر مكانش ينفع يتعمل له تسوية خالص.
-- والأسوأ: الشاشة القديمة كانت بتعلّم الشحنات "اتسوّت" الأول وبعدين تفشل في
-- تسجيل التسوية، فالشحنات تفضل مقفولة من غير أي سجل فلوس.
--
-- بعد كده: مفيش قيد على الإشارة. الموجب = اللي اتدفع للتاجر،
-- السالب = اللي اتحصّل منه، والصفر = شحنات اتقفلت من غير حركة فلوس.

alter table public.settlements drop constraint if exists chk_settlements_amount_positive;
alter table public.settlements drop constraint if exists chk_settlements_amount_not_null;
alter table public.settlements alter column amount set not null;
