-- Rollback for 20261228132000_courier_cannot_clear_collected.sql
-- Restores guard_shipment_update exactly as it was before that migration.
begin;
create or replace function public.guard_shipment_update()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_is_courier boolean;
begin
  -- فصل الشحنة عن المستخدم اللي اتحذف: مش تعديل في بيانات الشحنة
  if new.created_by is null
     and (to_jsonb(new) - 'created_by') = (to_jsonb(old) - 'created_by') then
    return new;
  end if;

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
$function$;
revoke all on function public.guard_shipment_update() from public;
revoke all on function public.guard_shipment_update() from anon;
commit;
