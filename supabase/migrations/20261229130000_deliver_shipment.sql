-- 20261229130000_deliver_shipment.sql
--
-- التسليم بقى بيتحقق منه على السيرفر.
--
-- قبل كده: شاشة المندوب كانت بتقارن كود التحقق في المتصفح، والكود نفسه كان
-- معروض على نفس الشاشة بزرار نسخ. يعني أي مندوب يقدر يسجّل أي شحنة "تم التسليم".
--
-- بعد كده: المندوب بينادي الدالة دي بالكود اللي معاه من العميل، والدالة بتتأكد
-- إن الشحنة معاه، وإن الكود صح، وبتحوّل الحالة وتكتب الحدث في معاملة واحدة.
-- الكود مبقاش بيتبعت لشاشة المندوب ولا بيتطبع على البوليصة.

create or replace function public.deliver_shipment(
  p_shipment_id uuid,
  p_code text,
  p_note text default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shipment public.shipments%rowtype;
  v_is_admin boolean;
  v_courier_id uuid;
  v_note text;
begin
  v_is_admin := public.is_admin();
  v_courier_id := public.get_current_courier_id();

  select * into v_shipment from public.shipments where id = p_shipment_id for update;
  if not found then
    return jsonb_build_object('success', false, 'error', 'الشحنة مش موجودة');
  end if;

  if not v_is_admin and (v_shipment.courier_id is null or v_shipment.courier_id is distinct from v_courier_id) then
    return jsonb_build_object('success', false, 'error', 'الشحنة دي مش معاك');
  end if;

  if v_shipment.status not in ('assigned', 'out_for_delivery') then
    return jsonb_build_object('success', false, 'error', 'الشحنة مش في حالة تسمح بالتسليم');
  end if;

  if upper(coalesce(btrim(p_code), '')) is distinct from upper(coalesce(v_shipment.verification_code, '')) then
    return jsonb_build_object('success', false, 'error', 'كود التحقق غلط');
  end if;

  update public.shipments
     set status = 'delivered',
         delivered_at = now(),
         updated_at = now()
   where id = p_shipment_id;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  insert into public.shipment_events (shipment_id, status, actor, actor_role, note)
  values (p_shipment_id, 'delivered', auth.uid(),
          (case when v_is_admin then 'admin' else 'courier' end)::public.user_role, v_note);

  return jsonb_build_object('success', true, 'shipmentId', p_shipment_id);
end;
$$;

revoke all on function public.deliver_shipment(uuid, text, text) from public;
revoke all on function public.deliver_shipment(uuid, text, text) from anon;
grant execute on function public.deliver_shipment(uuid, text, text) to authenticated, service_role;
