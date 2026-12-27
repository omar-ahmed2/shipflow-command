-- 20261227180000_courier_share_expense.sql
--
-- What this does, in the order the money moves:
--
-- 1. The courier's share stops being a silent deduction and becomes an expense
--    the moment a settlement is saved: the same expenses table the admin types
--    his other costs into, tagged so the two can be told apart and totalled
--    separately.
-- 2. Old deliveries were settled in bulk before per-shipment splits existed, so
--    they are marked as already handed over instead of showing up as cash the
--    couriers still owe. One opening expense carries the courier share of those
--    old settlements, so the profit figure and the cash figure agree from day
--    one instead of drifting.
-- 3. finance_summary now carries the whole chain in one place: fees earned,
--    minus expenses (courier shares plus manual), equals net profit, and net
--    profit equals cash in hand.
--
-- Every number the app shows comes from that one view.

-- ---------------------------------------- 1. expenses: kind + settlement link
alter table public.expenses add column if not exists category text not null default 'manual';
alter table public.expenses drop constraint if exists expenses_category_check;
alter table public.expenses add constraint expenses_category_check
  check (category in ('manual', 'courier_share'));
alter table public.expenses add column if not exists settlement_id uuid
  references public.settlements(id) on delete cascade;

-- one courier-share row per settlement, so re-running a settlement can never
-- double-count the expense
create unique index if not exists expenses_courier_share_settlement_uidx
  on public.expenses (settlement_id) where category = 'courier_share';

create index if not exists expenses_category_idx on public.expenses (category, spent_at desc);

grant select, insert, update, delete on public.expenses to authenticated;
grant all on public.expenses to service_role;

-- --------------------------------- 2. old deliveries were settled in bulk
alter table public.shipments add column if not exists legacy_cash_settled boolean not null default false;

alter table public.shipments disable trigger user;
update public.shipments s
   set legacy_cash_settled = true
 where s.status in ('delivered', 'returned')
   and s.created_at < timestamptz '2026-12-27 00:00:00+02'
   and not exists (select 1 from public.settlement_splits sp where sp.shipment_id = s.id);
alter table public.shipments enable trigger user;

-- --------------------------------- 3. a delivery counts as handed over when
--                                     it has a split, or when it is one of the
--                                     old bulk-settled ones
create or replace view public.shipment_money as
select
  s.id,
  s.tracking_id,
  s.seller_id,
  s.courier_id,
  s.status,
  s.payment_type,
  s.price,
  s.shipping_fee,
  s.cod_collected,
  s.seller_settled,
  case when s.status = 'delivered' and s.payment_type = 'COD'
       then s.price + s.shipping_fee else 0 end as cash_from_customer,
  case when s.status in ('delivered', 'returned')
       then s.shipping_fee else 0 end as company_fee,
  case when s.status = 'delivered' and s.payment_type = 'COD' then s.price
       when s.status = 'delivered' then -s.shipping_fee
       when s.status = 'returned'  then -s.shipping_fee
       else 0 end as merchant_payable,
  (s.legacy_cash_settled
   or exists (select 1 from public.settlement_splits sp where sp.shipment_id = s.id)) as handed_over
from public.shipments s;

alter view public.shipment_money set (security_invoker = true);

-- --------------------------------- 4. settling a courier books his share
create or replace function public.settle_courier(
  p_courier_id uuid,
  p_shipment_ids uuid[],
  p_default_company_share numeric,
  p_default_courier_share numeric,
  p_overrides jsonb default '[]'::jsonb
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_settlement_id uuid;
  v_handover_total numeric := 0;
  v_courier_total numeric := 0;
  v_count int := 0;
  v_splits jsonb := '[]'::jsonb;
  v_courier_name text;
  r record;
  v_company numeric;
  v_courier numeric;
  v_handover numeric;
  v_override jsonb;
begin
  if not public.is_admin() then
    return jsonb_build_object('success', false, 'error', 'Only admins can settle');
  end if;

  -- work out every shipment's split first, so nothing is written until the totals
  -- are known and valid
  for r in
    select id, cash_from_customer
    from public.shipment_money
    where id = any(p_shipment_ids)
      and courier_id = p_courier_id
      and status = 'delivered'
      and payment_type = 'COD'
      and cod_collected
      and not handed_over
  loop
    v_override := (
      select o from jsonb_array_elements(p_overrides) o
      where (o->>'shipment_id')::uuid = r.id limit 1
    );
    v_company := coalesce((v_override->>'company_share')::numeric, p_default_company_share, 0);
    v_courier := coalesce((v_override->>'courier_share')::numeric, p_default_courier_share, 0);
    -- the courier keeps his share out of the cash and hands over the rest.
    -- The company's share is the fee it keeps, which is already inside that
    -- cash, so subtracting it again would leave the company short by its own fee.
    v_handover := r.cash_from_customer - v_courier;

    if v_handover < 0 then
      raise exception 'The courier share is bigger than the cash on shipment %', r.id;
    end if;
    if v_company + v_courier > r.cash_from_customer then
      raise exception 'Company and courier shares exceed the cash on shipment %', r.id;
    end if;

    v_splits := v_splits || jsonb_build_object(
      'shipment_id', r.id, 'company_share', v_company,
      'courier_share', v_courier, 'handover', v_handover);
    v_handover_total := v_handover_total + v_handover;
    v_courier_total := v_courier_total + v_courier;
    v_count := v_count + 1;
  end loop;

  if v_count = 0 then
    return jsonb_build_object('success', false, 'error', 'Nothing to settle');
  end if;

  insert into public.settlements (courier_id, amount, shipment_count, date, admin_id,
                                  default_company_share, default_courier_share)
  values (p_courier_id, v_handover_total, v_count, now(), auth.uid(),
          p_default_company_share, p_default_courier_share)
  returning id into v_settlement_id;

  insert into public.settlement_splits
    (settlement_id, shipment_id, company_share, courier_share, handover_amount)
  select v_settlement_id, (e->>'shipment_id')::uuid, (e->>'company_share')::numeric,
         (e->>'courier_share')::numeric, (e->>'handover')::numeric
  from jsonb_array_elements(v_splits) e;

  update public.shipments
     set cod_collected = true, updated_at = now()
   where id in (select (e->>'shipment_id')::uuid from jsonb_array_elements(v_splits) e);

  -- the courier keeps his share out of the cash he collected, so it leaves the
  -- company's money here, not as a separate payment
  if v_courier_total > 0 then
    select name into v_courier_name from public.couriers where id = p_courier_id;
    insert into public.expenses (amount, description, spent_at, category, settlement_id, created_by)
    values (v_courier_total,
            'حصة المندوب ' || coalesce(v_courier_name, '') || ' في تسوية ' || v_count || ' شحنة',
            current_date, 'courier_share', v_settlement_id, auth.uid())
    on conflict do nothing;
  end if;

  return jsonb_build_object('success', true, 'settlementId', v_settlement_id,
                            'handover', v_handover_total, 'courierShare', v_courier_total,
                            'shipments', v_count);
end;
$$;

revoke all on function public.settle_courier(uuid, uuid[], numeric, numeric, jsonb) from public, anon;
grant execute on function public.settle_courier(uuid, uuid[], numeric, numeric, jsonb) to authenticated, service_role;

-- --------------------------------- 5. the opening courier share of the old
--                                     bulk settlements
insert into public.expenses (amount, description, spent_at, category, created_by)
select round(f.fees - (f.collected - f.paid) - f.already, 2),
       'حصة المناديب في التسويات القديمة (قبل تفعيل التسويات التفصيلية)',
       -- dated with the last old settlement, not today, so it never shows up
       -- as a loss in this month's profit
       coalesce((select max(date)::date from public.settlements where courier_id is not null), date '2026-08-23'),
       'courier_share',
       (select id from public.users where role = 'admin' order by created_at limit 1)
  from (
    select
      coalesce((select sum(shipping_fee) from public.shipments
                 where status in ('delivered','returned')), 0) as fees,
      coalesce((select sum(price + shipping_fee) from public.shipments
                 where cod_collected and status = 'delivered' and payment_type = 'COD'), 0) as collected,
      coalesce((select sum(amount) from public.settlements), 0) as paid,
      coalesce((select sum(courier_share) from public.settlement_splits), 0) as already
  ) f
 where not exists (
   select 1 from public.expenses
    where category = 'courier_share' and settlement_id is null
 )
   and round(f.fees - (f.collected - f.paid) - f.already, 2) > 0;

-- --------------------------------- 6. one place for every money number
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
  -- appended below, in this order, so the existing columns keep their names
  (select coalesce(sum(amount), 0) from public.expenses where category = 'manual') as manual_expenses,
  (select coalesce(sum(amount), 0) from public.expenses where category = 'courier_share') as courier_shares,
  -- His money: the shipping fees that came in, minus the couriers' shares,
  -- minus the expenses he records himself. This is the one figure he keeps in
  -- his head, so every other screen shows this same number and nothing competes
  -- with it. Recording an expense lowers it by exactly that amount.
  (select coalesce(sum(shipping_fee), 0) from public.shipments where status in ('delivered','returned'))
    - (select coalesce(sum(amount), 0) from public.expenses) as cash_in_hand,
  (select coalesce(sum(price + shipping_fee), 0) from public.shipments
     where cod_collected and status = 'delivered' and payment_type = 'COD'
       and not exists (select 1 from public.settlement_splits sp where sp.shipment_id = shipments.id)
       and not legacy_cash_settled) as custody_outstanding,
  -- what the merchants are owed is the ledger, not the flags: everything they
  -- earned minus everything actually paid to them
  (select coalesce(sum(payable_total), 0) from public.merchant_balance)
    - (select coalesce(sum(amount), 0) from public.settlements where seller_id is not null) as merchant_payable,
  (select coalesce(sum(payable_total), 0) from public.merchant_balance) as merchant_earnings,
  (select coalesce(sum(amount), 0) from public.settlements where seller_id is not null) as merchant_paid,
  (select count(*) from public.sellers) as merchant_count;

alter view public.finance_summary set (security_invoker = true);
revoke all on public.finance_summary from anon;
grant select on public.finance_summary to authenticated, service_role;
