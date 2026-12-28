-- Wave 1 (security), item 4: the cash flag on a courier's own shipment.
--
-- The audit found that a courier could rewrite the cash flags on a shipment assigned
-- to them. 20261227120300_guard_shipment_updates.sql closed price, fee, seller,
-- PIN and customer data, and the money migration then deliberately left the
-- collection flag writable, because marking "I collected the cash" is the courier's
-- own action on the courier COD screen (src/pages/courier/CourierCODPage.tsx).
--
-- What stayed open: a courier could also clear a collection that was already
-- recorded, erasing the trace of cash they had taken. This migration keeps the
-- "set it" action and refuses the "clear it" one. The admin is unaffected (the
-- guard returns early for admins), so an admin can still undo a mistaken
-- collection from the admin screens.
--
-- No data is touched. Undo: supabase/rollback/20261228132000_pre_change_guard.sql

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

  -- A courier may record that they collected the cash, never un-record it.
  if (old.cod_collected and new.cod_collected is false)
     or (old.courier_collected and new.courier_collected is false) then
    raise exception 'The cash-collected flag can be set but not cleared by the courier'
      using errcode = '42501';
  end if;

  return new;
end;
$function$;

revoke all on function public.guard_shipment_update() from public;
revoke all on function public.guard_shipment_update() from anon;

commit;

-- Verification (as a courier, in a transaction that is rolled back):
--   set courier_collected = true on an own, not-yet-collected shipment  -> allowed
--   set courier_collected = false on a collected shipment               -> refused 42501
--   set cod_collected = false on a collected shipment                   -> refused 42501
--   as admin: both directions still allowed
