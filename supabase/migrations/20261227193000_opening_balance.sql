-- 20261227193000_opening_balance.sql
--
-- تصفير: Omar asked for the money in his hand to start from zero, so that
-- whatever he enters from now on is the real figure. This is an opening
-- balance adjustment, not a cost: it lowers the cash he has, and it is kept
-- out of the month's profit so the monthly number stays about this month's work.
--
-- Undo: delete the row this migration writes (category = 'opening').
--   delete from public.expenses where category = 'opening';

-- --------------------------------- 1. a third kind of expense line
alter table public.expenses drop constraint if exists expenses_category_check;
alter table public.expenses
  add constraint expenses_category_check
  check (category = any (array['manual'::text, 'courier_share'::text, 'opening'::text]));

-- --------------------------------- 2. finance_summary: the opening line, named
-- Same view, one column appended at the end: what has been reset, so every
-- screen can show the chain fees - courier shares - expenses - reset = cash.
create or replace view public.finance_summary as
select
  (select coalesce(sum(shipping_fee), 0) from public.shipments where status = 'delivered') as delivery_fees,
  (select coalesce(sum(shipping_fee), 0) from public.shipments where status = 'returned')  as return_fees,
  (select coalesce(sum(shipping_fee), 0) from public.shipments where status in ('delivered','returned')) as gross_profit,
  (select coalesce(sum(amount), 0) from public.expenses) as expenses,
  (select coalesce(sum(shipping_fee), 0) from public.shipments where status in ('delivered','returned'))
    - (select coalesce(sum(amount), 0) from public.expenses) as net_profit,
  (select coalesce(sum(price + shipping_fee), 0) from public.shipments
     where cod_collected and status = 'delivered' and payment_type = 'COD') as cash_collected,
  (select coalesce(sum(amount), 0) from public.settlements) as paid_out,
  (select coalesce(sum(amount), 0) from public.expenses where category = 'manual') as manual_expenses,
  (select coalesce(sum(amount), 0) from public.expenses where category = 'courier_share') as courier_shares,
  (select coalesce(sum(shipping_fee), 0) from public.shipments where status in ('delivered','returned'))
    - (select coalesce(sum(amount), 0) from public.expenses) as cash_in_hand,
  (select coalesce(sum(price + shipping_fee), 0) from public.shipments
     where cod_collected and status = 'delivered' and payment_type = 'COD'
       and not exists (select 1 from public.settlement_splits sp where sp.shipment_id = shipments.id)
       and not legacy_cash_settled) as custody_outstanding,
  (select coalesce(sum(payable_total), 0) from public.merchant_balance)
    - (select coalesce(sum(amount), 0) from public.settlements where seller_id is not null) as merchant_payable,
  (select coalesce(sum(payable_total), 0) from public.merchant_balance) as merchant_earnings,
  (select coalesce(sum(amount), 0) from public.settlements where seller_id is not null) as merchant_paid,
  (select count(*) from public.sellers) as merchant_count,
  -- appended: the reset, shown as its own line and not mixed with his expenses
  (select coalesce(sum(amount), 0) from public.expenses where category = 'opening') as opening_adjustments;

alter view public.finance_summary set (security_invoker = true);
revoke all on public.finance_summary from anon;
grant select on public.finance_summary to authenticated, service_role;

-- --------------------------------- 3. the month's profit stays about the month
-- The reset is not a cost of December; it moves the starting point. So the
-- monthly figure counts the month's own expenses only.
create or replace view public.dashboard_daily as
with tz as (
  select date_trunc('day',   now() at time zone 'Africa/Cairo') as day_start,
         date_trunc('month', now() at time zone 'Africa/Cairo') as month_start
)
select
  (select count(*) from public.shipments s, tz
    where (s.created_at at time zone 'Africa/Cairo') >= tz.day_start) as shipments_today,
  (select count(*) from public.shipments where status = 'out_for_delivery') as out_for_delivery,
  (select count(*) from public.shipments s, tz
    where s.status = 'delivered'
      and (s.delivered_at at time zone 'Africa/Cairo') >= tz.day_start) as delivered_today,
  (select coalesce(sum(s.price + s.shipping_fee), 0) from public.shipments s, tz
    where s.cod_collected and s.payment_type = 'COD' and s.status = 'delivered'
      and (s.delivered_at at time zone 'Africa/Cairo') >= tz.day_start) as collected_today,
  (select custody_outstanding from public.finance_summary) as custody_outstanding,
  (select merchant_payable from public.finance_summary) as merchant_payable,
  (
    (select coalesce(sum(s.shipping_fee), 0) from public.shipments s, tz
      where s.status = 'delivered'
        and (s.delivered_at at time zone 'Africa/Cairo') >= tz.month_start)
    +
    (select coalesce(sum(s.shipping_fee), 0) from public.shipments s, tz
      where s.status = 'returned'
        and exists (select 1 from public.shipment_events e
                     where e.shipment_id = s.id and e.status = 'returned'
                       and (e."timestamp" at time zone 'Africa/Cairo') >= tz.month_start))
    -
    (select coalesce(sum(x.amount), 0) from public.expenses x, tz
      where x.spent_at >= tz.month_start::date
        and x.category <> 'opening')
  ) as profit_this_month,
  (select cash_in_hand from public.finance_summary) as cash_in_hand;

alter view public.dashboard_daily set (security_invoker = true);
revoke all on public.dashboard_daily from anon;
grant select on public.dashboard_daily to authenticated, service_role;

-- --------------------------------- 4. the reset itself, dated today
-- The amount is whatever is actually in his hand right now, read from the view,
-- so the result is exactly zero and not a hard-coded guess.
insert into public.expenses (amount, description, spent_at, created_by, category)
select
  v.cash_in_hand,
  'تصفير: الفلوس اللي كانت في إيدك قبل ما نبدأ نحسب من هنا',
  (now() at time zone 'Africa/Cairo')::date,
  '480b251c-fd26-48ac-936e-c2f9a7463269'::uuid,
  'opening'
from public.finance_summary v
where v.cash_in_hand > 0
  and not exists (select 1 from public.expenses where category = 'opening');
