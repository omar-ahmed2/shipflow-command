-- 20261227120400_rpc_role_checks.sql
--
-- Four SECURITY DEFINER functions answered anyone, signed in or not, with any
-- id passed in: they are the other half of the anon hole. Each now checks who is
-- calling, and each one's answer is limited to the caller's own data.
--
-- Also fixes two existing bugs found while reading them:
--   * bulk_update_shipments cast p_actor_role to shipment_status, so every call
--     raised and rolled back - the admin bulk action in SettlementsPage never
--     worked;
--   * delete_user_rpc removed the public rows but left the auth.users row, so a
--     "deleted" person could still sign in.
--
-- Project: yomohsutjuniexpzsgzb (ElmonaShipping). Applied 2026-12-27.

create or replace function public.get_dashboard_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Only admins can read company-wide stats' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'totalShipments', (select count(*) from public.shipments),
    'pendingShipments', (select count(*) from public.shipments where status = 'pending'),
    'deliveredToday', (select count(*) from public.shipments where status = 'delivered' and delivered_at >= current_date),
    'activeCouriers', (select count(*) from public.couriers where status = 'active'),
    'activeSellers', (select count(*) from public.sellers where status = 'active'),
    'codPending', (select count(*) from public.shipments where payment_type = 'COD' and status = 'delivered' and not courier_collected)
  ) into result;

  return result;
end;
$$;

create or replace function public.get_courier_dashboard(p_courier_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not (public.is_admin() or p_courier_id is not distinct from public.get_current_courier_id()) then
    raise exception 'Not allowed to read this courier dashboard' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'assignedCount', (select count(*) from public.shipments where courier_id = p_courier_id and status in ('assigned', 'out_for_delivery')),
    'todayDelivered', (select count(*) from public.shipments where courier_id = p_courier_id and status = 'delivered' and delivered_at >= current_date),
    'todayCOD', (select coalesce(sum(price + shipping_fee), 0) from public.shipments where courier_id = p_courier_id and payment_type = 'COD' and status = 'delivered' and delivered_at >= current_date),
    'pendingCOD', (select coalesce(sum(price + shipping_fee), 0) from public.shipments where courier_id = p_courier_id and payment_type = 'COD' and status = 'delivered' and not courier_collected)
  ) into result;

  return result;
end;
$$;

create or replace function public.get_seller_dashboard(p_seller_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not (public.is_admin() or p_seller_id is not distinct from public.get_current_seller_id()) then
    raise exception 'Not allowed to read this seller dashboard' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'totalShipments', (select count(*) from public.shipments where seller_id = p_seller_id),
    'pendingShipments', (select count(*) from public.shipments where seller_id = p_seller_id and status = 'pending'),
    'deliveredShipments', (select count(*) from public.shipments where seller_id = p_seller_id and status = 'delivered'),
    'totalRevenue', (select coalesce(sum(price), 0) from public.shipments where seller_id = p_seller_id and status = 'delivered')
  ) into result;

  return result;
end;
$$;

create or replace function public.bulk_update_shipments(
  p_shipment_ids uuid[],
  p_status text,
  p_actor uuid,
  p_actor_role text,
  p_note text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can bulk update shipments' using errcode = '42501';
  end if;

  update public.shipments
     set status = p_status::public.shipment_status,
         updated_at = now(),
         delivered_at = case when p_status = 'delivered' then now() else delivered_at end
   where id = any(p_shipment_ids);

  insert into public.shipment_events (shipment_id, status, actor, actor_role, note, timestamp)
  select id, p_status::public.shipment_status, auth.uid(),
         coalesce(p_actor_role, 'admin')::public.user_role, p_note, now()
  from unnest(p_shipment_ids) as id;

  return true;
exception when others then
  return false;
end;
$$;

create or replace function public.delete_user_rpc(p_user_id uuid, p_delete_related boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    return jsonb_build_object('success', false, 'error', 'Only admins can delete users');
  end if;

  if p_user_id = auth.uid() then
    return jsonb_build_object('success', false, 'error', 'Cannot delete yourself');
  end if;

  if p_delete_related then
    delete from public.couriers where user_id = p_user_id;
    delete from public.sellers where user_id = p_user_id;
  end if;

  delete from public.users where id = p_user_id;
  -- Without this the person keeps a working login.
  delete from auth.users where id = p_user_id;

  return jsonb_build_object('success', true, 'userId', p_user_id);
exception when others then
  return jsonb_build_object('success', false, 'error', sqlerrm);
end;
$$;

revoke all on function public.get_dashboard_stats() from public;
revoke all on function public.get_dashboard_stats() from anon;
revoke all on function public.get_courier_dashboard(uuid) from public;
revoke all on function public.get_courier_dashboard(uuid) from anon;
revoke all on function public.get_seller_dashboard(uuid) from public;
revoke all on function public.get_seller_dashboard(uuid) from anon;
revoke all on function public.bulk_update_shipments(uuid[], text, uuid, text, text) from public;
revoke all on function public.bulk_update_shipments(uuid[], text, uuid, text, text) from anon;
revoke all on function public.delete_user_rpc(uuid, boolean) from public;
revoke all on function public.delete_user_rpc(uuid, boolean) from anon;

grant execute on function public.get_dashboard_stats() to authenticated, service_role;
grant execute on function public.get_courier_dashboard(uuid) to authenticated, service_role;
grant execute on function public.get_seller_dashboard(uuid) to authenticated, service_role;
grant execute on function public.bulk_update_shipments(uuid[], text, uuid, text, text) to authenticated, service_role;
grant execute on function public.delete_user_rpc(uuid, boolean) to authenticated, service_role;
