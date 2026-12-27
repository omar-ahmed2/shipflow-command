-- 20261227150000_money_unification.sql
--
-- One cash flag, one merchant-payable formula, transactional settlement with a
-- split the admin types in, an expenses table, and one place that every screen
-- reads its money from.
--
-- Decisions from Omar, 27 Dec 2026:
--   * one flag = the courier collected the cash from the customer (shipping included)
--   * the settlement is the moment the courier hands that cash to the company
--   * the courier's cut is typed in, never a rate: a default on the settlement,
--     overridable per shipment
--   * prepaid: the merchant gets the price minus the shipping fee; a return means
--     the merchant pays the shipping fee
--   * net profit is the «أرباح الشركة» figure = delivery fees + return fees,
--     with delivery fees shown separately; expenses come out of it
--
-- Not applied until he has seen the screenshots and the before/after numbers.

-- ---------------------------------------------------------------- 1. one flag
-- cod_collected is the flag. courier_collected is kept as a mirror for the
-- current app build, which still reads and writes it, so nothing breaks while the
-- code catches up. After the code ships, the mirror column can be dropped.
-- the courier update guard protects these columns from couriers; this backfill is
-- a server-side correction, so the guard is lifted for these two statements only
alter table public.shipments disable trigger guard_shipment_update;

update public.shipments
   set cod_collected = true
 where courier_collected = true
   and cod_collected = false;

update public.shipments
   set courier_collected = cod_collected
 where courier_collected is distinct from cod_collected;

alter table public.shipments enable trigger guard_shipment_update;

create or replace function public.sync_shipment_cash_flags()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE' then
    -- whichever flag the caller wrote, the other follows it
    if new.cod_collected is distinct from old.cod_collected
       and new.courier_collected is not distinct from old.courier_collected then
      new.courier_collected := new.cod_collected;
    elsif new.courier_collected is distinct from old.courier_collected
       and new.cod_collected is not distinct from old.cod_collected then
      new.cod_collected := new.courier_collected;
    else
      new.courier_collected := new.cod_collected;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists sync_shipment_cash_flags on public.shipments;
create trigger sync_shipment_cash_flags
  before insert or update on public.shipments
  for each row execute function public.sync_shipment_cash_flags();

-- the flag changed meaning: the courier is the one who collects from the customer,
-- so a courier may set cod_collected on his own shipment. Everything that decides
-- money between the company and the merchant stays admin-only.
create or replace function public.guard_shipment_update()
returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_is_courier boolean;
begin
  if public.is_admin() then
    return new;
  end if;

  v_is_courier := (old.courier_id is not null and old.courier_id = public.get_current_courier_id());

  if not v_is_courier then
    raise exception 'You are not allowed to change this shipment' using errcode = '42501';
  end if;

  if new.price is distinct from old.price
     or new.shipping_fee is distinct from old.shipping_fee
     or new.payment_type is distinct from old.payment_type
     or new.seller_id is distinct from old.seller_id
     or new.seller_settled is distinct from old.seller_settled
     or new.created_by is distinct from old.created_by
     or new.courier_id is distinct from old.courier_id
     or new.tracking_id is distinct from old.tracking_id
     or new.verification_code is distinct from old.verification_code
     or new.customer_name is distinct from old.customer_name
     or new.customer_phone is distinct from old.customer_phone
     or new.address is distinct from old.address
     or new.city is distinct from old.city
     or new.governorate is distinct from old.governorate
     or new.created_at is distinct from old.created_at
  then
    raise exception 'The courier can only change the status, the delivery date, the note and the cash-collected flag'
      using errcode = '42501';
  end if;

  if new.status is distinct from old.status
     and new.status not in ('out_for_delivery', 'delivered', 'returned') then
    raise exception 'The courier can only set: out_for_delivery, delivered, returned'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

-- ------------------------------------------------- 2. one payable formula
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
  -- what the customer hands the courier
  case when s.status = 'delivered' and s.payment_type = 'COD'
       then s.price + s.shipping_fee else 0 end as cash_from_customer,
  -- the company's own fee on this shipment
  case when s.status in ('delivered','returned') then s.shipping_fee else 0 end as company_fee,
  -- what the company owes the merchant (negative = the merchant owes us)
  case when s.status = 'delivered' and s.payment_type = 'COD' then s.price
       when s.status = 'delivered' then -s.shipping_fee
       when s.status = 'returned'  then -s.shipping_fee
       else 0 end as merchant_payable,
  exists (select 1 from public.settlement_splits sp where sp.shipment_id = s.id) as handed_over
from public.shipments s;

create or replace view public.merchant_balance as
select
  seller_id,
  coalesce(sum(merchant_payable) filter (where status in ('delivered','returned') and not seller_settled), 0) as payable_unsettled,
  coalesce(sum(merchant_payable) filter (where status in ('delivered','returned')), 0) as payable_total
from public.shipment_money
group by seller_id;

create or replace view public.courier_custody as
select
  courier_id,
  coalesce(sum(cash_from_customer) filter (where status = 'delivered' and payment_type = 'COD' and cod_collected and not handed_over), 0) as cash_outstanding,
  coalesce(sum(cash_from_customer) filter (where status = 'delivered' and payment_type = 'COD' and handed_over), 0) as cash_handed_over
from public.shipment_money
group by courier_id;

-- ------------------------------------------- 3. the split he types in
create table if not exists public.settlement_splits (
  id uuid primary key default gen_random_uuid(),
  settlement_id uuid not null references public.settlements(id) on delete cascade,
  shipment_id uuid not null references public.shipments(id),
  company_share numeric not null check (company_share >= 0),
  courier_share numeric not null check (courier_share >= 0),
  handover_amount numeric not null check (handover_amount >= 0),
  created_at timestamptz not null default now(),
  unique (settlement_id, shipment_id)
);

alter table public.settlement_splits enable row level security;
drop policy if exists "Splits - admin only" on public.settlement_splits;
create policy "Splits - admin only" on public.settlement_splits
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

alter table public.settlements
  add column if not exists default_company_share numeric,
  add column if not exists default_courier_share numeric;

-- --------------------------------------------- 4. transactional settlement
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
  v_count int := 0;
  v_splits jsonb := '[]'::jsonb;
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
    v_handover := r.cash_from_customer - v_company - v_courier;

    if v_handover < 0 then
      raise exception 'Company and courier shares exceed the cash on shipment %', r.id;
    end if;

    v_splits := v_splits || jsonb_build_object(
      'shipment_id', r.id, 'company_share', v_company,
      'courier_share', v_courier, 'handover', v_handover);
    v_handover_total := v_handover_total + v_handover;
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

  return jsonb_build_object('success', true, 'settlementId', v_settlement_id,
                            'handover', v_handover_total, 'shipments', v_count);
end;
$$;

create or replace function public.settle_seller(
  p_seller_id uuid,
  p_shipment_ids uuid[]
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_total numeric;
  v_count int;
  v_settlement_id uuid;
begin
  if not public.is_admin() then
    return jsonb_build_object('success', false, 'error', 'Only admins can settle');
  end if;

  select coalesce(sum(merchant_payable), 0), count(*)
    into v_total, v_count
  from public.shipment_money
  where id = any(p_shipment_ids)
    and seller_id = p_seller_id
    and status in ('delivered','returned')
    and not seller_settled;

  if v_count = 0 then
    return jsonb_build_object('success', false, 'error', 'Nothing to settle');
  end if;

  update public.shipments
     set seller_settled = true, updated_at = now()
   where id = any(p_shipment_ids)
     and seller_id = p_seller_id
     and status in ('delivered','returned')
     and not seller_settled;

  insert into public.settlements (seller_id, amount, shipment_count, date, admin_id)
  values (p_seller_id, v_total, v_count, now(), auth.uid())
  returning id into v_settlement_id;

  return jsonb_build_object('success', true, 'settlementId', v_settlement_id,
                            'amount', v_total, 'shipments', v_count);
end;
$$;

-- ------------------------------------------------------- 5. expenses
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  amount numeric not null check (amount > 0),
  description text not null,
  spent_at date not null default current_date,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.expenses enable row level security;
drop policy if exists "Expenses - admin only" on public.expenses;
create policy "Expenses - admin only" on public.expenses
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --------------------------------------- 6. one place for every money number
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
  (select coalesce(sum(amount), 0) from public.settlements) as paid_out;


-- views run with the caller's own row visibility, so a courier reading a balance
-- sees only his own shipments, exactly like the tables underneath
alter view public.shipment_money set (security_invoker = true);
alter view public.merchant_balance set (security_invoker = true);
alter view public.courier_custody set (security_invoker = true);
alter view public.finance_summary set (security_invoker = true);

-- ---------------------------------------------------------------- 7. grants
revoke all on public.shipment_money, public.merchant_balance, public.courier_custody, public.finance_summary from anon;
grant select on public.shipment_money, public.merchant_balance, public.courier_custody, public.finance_summary to authenticated, service_role;
revoke all on function public.settle_courier(uuid, uuid[], numeric, numeric, jsonb) from public, anon;
revoke all on function public.settle_seller(uuid, uuid[]) from public, anon;
grant execute on function public.settle_courier(uuid, uuid[], numeric, numeric, jsonb) to authenticated, service_role;
grant execute on function public.settle_seller(uuid, uuid[]) to authenticated, service_role;
