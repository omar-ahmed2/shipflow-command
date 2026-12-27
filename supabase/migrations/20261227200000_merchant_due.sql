-- 20261227200000_merchant_due.sql
--
-- المستحق لكل تاجر، من الدفتر: اللي ليه (على شحناته اللي اتسلمت واترجعت) ناقص
-- اللي اتدفع له فعلاً في التسويات. الرقم اللي في الداشبورد هو مجموع العمود ده،
-- وكل تاجر بيشوف رقمه على كارتة، فمفيش رقم مجهول.
--
-- Undo: drop view public.merchant_due;

create or replace view public.merchant_due as
select
  mb.seller_id,
  mb.payable_total as earned,
  coalesce(p.paid, 0) as paid,
  mb.payable_total - coalesce(p.paid, 0) as due
from public.merchant_balance mb
left join (
  select seller_id, sum(amount) as paid
  from public.settlements
  where seller_id is not null
  group by seller_id
) p on p.seller_id = mb.seller_id;

alter view public.merchant_due set (security_invoker = true);
revoke all on public.merchant_due from anon;
grant select on public.merchant_due to authenticated, service_role;
