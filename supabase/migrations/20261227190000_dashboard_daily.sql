-- 20261227190000_dashboard_daily.sql
--
-- The eight numbers an admin wants on the first screen, in one view, so the
-- dashboard reads them instead of doing its own arithmetic. Everything is
-- measured in Cairo time, because "today" means his today.

create or replace view public.dashboard_daily as
with tz as (
  select date_trunc('day',   now() at time zone 'Africa/Cairo') as day_start,
         date_trunc('month', now() at time zone 'Africa/Cairo') as month_start
)
select
  -- شحنات النهارده
  (select count(*) from public.shipments s, tz
    where (s.created_at at time zone 'Africa/Cairo') >= tz.day_start) as shipments_today,

  -- في الطريق
  (select count(*) from public.shipments where status = 'out_for_delivery') as out_for_delivery,

  -- اتسلمت النهارده
  (select count(*) from public.shipments s, tz
    where s.status = 'delivered'
      and (s.delivered_at at time zone 'Africa/Cairo') >= tz.day_start) as delivered_today,

  -- فلوس اتحصّلت النهارده
  (select coalesce(sum(s.price + s.shipping_fee), 0) from public.shipments s, tz
    where s.cod_collected and s.payment_type = 'COD' and s.status = 'delivered'
      and (s.delivered_at at time zone 'Africa/Cairo') >= tz.day_start) as collected_today,

  -- فلوس لسه مع المناديب
  (select custody_outstanding from public.finance_summary) as custody_outstanding,

  -- فلوس لسه للتجار
  (select merchant_payable from public.finance_summary) as merchant_payable,

  -- مكسبك الشهر ده: رسوم الشحن اللي دخلت الشهر ده ناقص مصروفات الشهر ده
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
      where x.spent_at >= tz.month_start::date)
  ) as profit_this_month,

  -- الكاش اللي في إيدك
  (select cash_in_hand from public.finance_summary) as cash_in_hand;

alter view public.dashboard_daily set (security_invoker = true);
revoke all on public.dashboard_daily from anon;
grant select on public.dashboard_daily to authenticated, service_role;
