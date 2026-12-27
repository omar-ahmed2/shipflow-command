-- 20261227120300_guard_shipment_updates.sql
--
-- "Shipments - Courier can update assigned" pinned only courier_id. A courier
-- could therefore rewrite the price, the shipping fee, the seller, the
-- settlement flag, both cash flags and the delivery PIN on any shipment assigned
-- to them - and the PIN is printed on the label they are holding, so a courier
-- could mark a parcel delivered and keep the cash.
--
-- RLS cannot compare old and new values, so the column rule lives in a trigger.
-- The policy stays as the gate (courier must still be the assigned courier);
-- the trigger enforces what may change.
--
-- The app's courier screens write exactly: status, delivered_at, updated_at,
-- notes and courier_collected (src/pages/courier/CourierShipmentDetailPage.tsx,
-- src/pages/courier/CourierCODPage.tsx). Everything else is admin-only.
--
-- Project: yomohsutjuniexpzsgzb (ElmonaShipping). Applied 2026-12-27.

create or replace function public.guard_shipment_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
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
     or new.cod_collected is distinct from old.cod_collected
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

drop trigger if exists guard_shipment_update on public.shipments;
create trigger guard_shipment_update
  before update on public.shipments
  for each row execute function public.guard_shipment_update();

-- The trigger function itself needs no EXECUTE for anyone: Postgres fires the
-- trigger regardless of the caller's privileges.
revoke all on function public.guard_shipment_update() from public;
revoke all on function public.guard_shipment_update() from anon;
revoke all on function public.guard_shipment_update() from authenticated;
