-- 20261227_pre_change_definitions.sql  (ROLLBACK SCRIPT - not a migration)
--
-- Exact pre-change definitions, copied out of the live database on 2026-12-27
-- before the security migrations were applied. Run this file to undo all five
-- migrations at once and put production back exactly as it was.
--
-- After running it, also re-apply the grants the database had before:
--   grant usage on schema public to anon;
--   grant all on all tables in schema public to anon;
--   grant all on all functions in schema public to anon;
--   grant execute on all functions in schema public to public;

-- ---------------------------------------------------------------------------
-- handle_new_user (hard-coded admin email + role from user metadata)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
BEGIN
  INSERT INTO public.users (id, name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', 'User'),
    new.email,
    CASE
      WHEN new.email = 'omar@gmail.com' THEN 'admin'::public.user_role
      WHEN (new.raw_user_meta_data->>'role') IS NOT NULL THEN (new.raw_user_meta_data->>'role')::public.user_role
      ELSE 'seller'::public.user_role
    END
  );
  RETURN new;
END;
$$;

-- ---------------------------------------------------------------------------
-- create_user_complete (no caller check)
-- ---------------------------------------------------------------------------
create or replace function public.create_user_complete(
  p_email text, p_password text, p_name text, p_role text, p_phone text, p_meta jsonb
)
returns jsonb
language plpgsql
security definer
as $$
DECLARE
  v_user_id UUID;
  v_zone TEXT;
  v_vehicle_type TEXT;
  v_store_name TEXT;
  v_address TEXT;
  v_notes TEXT;
  v_retry_count INT := 0;
  v_max_retries INT := 5;
  v_profile_error TEXT;
BEGIN
  v_zone := p_meta->>'zone';
  v_vehicle_type := p_meta->>'vehicleType';
  v_store_name := p_meta->>'storeName';
  v_address := p_meta->>'address';
  v_notes := p_meta->>'notes';

  IF EXISTS(SELECT 1 FROM auth.users WHERE email = p_email) THEN
    RETURN jsonb_build_object('success', false, 'error', 'User with this email already exists');
  END IF;

  WHILE v_retry_count < v_max_retries LOOP
    v_user_id := gen_random_uuid();
    BEGIN
      INSERT INTO auth.users (
        id, instance_id, aud, email, encrypted_password, email_confirmed_at,
        raw_user_meta_data, role, raw_app_meta_data, is_super_admin, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change, phone_change,
        email_change_token_current, phone_change_token, reauthentication_token, is_sso_user, is_anonymous
      ) VALUES (
        v_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', p_email,
        crypt(p_password, gen_salt('bf')), NOW(),
        jsonb_build_object('name', p_name, 'role', p_role), 'authenticated', '{}', false,
        NOW(), NOW(), '', '', '', '', '', '', '', '', false, false
      );

      UPDATE public.users SET phone = p_phone, updated_at = NOW() WHERE id = v_user_id;

      IF p_role = 'courier' THEN
        BEGIN
          INSERT INTO public.couriers (user_id, name, phone, zone, vehicle_type, status, notes, join_date, updated_at)
          VALUES (v_user_id, p_name, p_phone, COALESCE(v_zone, 'Default'),
                  COALESCE(v_vehicle_type, 'motorcycle')::vehicle_type, 'active', v_notes, NOW(), NOW());
        EXCEPTION WHEN OTHERS THEN
          v_profile_error := SQLERRM;
          DELETE FROM auth.users WHERE id = v_user_id;
          DELETE FROM public.users WHERE id = v_user_id;
          RETURN jsonb_build_object('success', false, 'error', 'Failed to create courier profile: ' || v_profile_error);
        END;
      ELSIF p_role = 'seller' THEN
        BEGIN
          INSERT INTO public.sellers (user_id, store_name, phone, address, join_date, updated_at)
          VALUES (v_user_id, COALESCE(v_store_name, p_name), p_phone, v_address, NOW(), NOW());
        EXCEPTION WHEN OTHERS THEN
          v_profile_error := SQLERRM;
          DELETE FROM auth.users WHERE id = v_user_id;
          DELETE FROM public.users WHERE id = v_user_id;
          RETURN jsonb_build_object('success', false, 'error', 'Failed to create seller profile: ' || v_profile_error);
        END;
      END IF;

      RETURN jsonb_build_object('success', true, 'userId', v_user_id);
    EXCEPTION
      WHEN unique_violation THEN
        v_retry_count := v_retry_count + 1;
        CONTINUE;
      WHEN OTHERS THEN
        RETURN jsonb_build_object('success', false, 'error', SQLERRM);
    END;
  END LOOP;

  RETURN jsonb_build_object('success', false, 'error', 'Could not generate unique user ID after ' || v_max_retries || ' attempts');
END;
$$;

-- ---------------------------------------------------------------------------
-- dashboard / bulk / delete RPCs (no caller checks, old casts)
-- ---------------------------------------------------------------------------
create or replace function public.get_dashboard_stats()
returns jsonb language plpgsql security definer as $$
DECLARE result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'totalShipments', (SELECT COUNT(*) FROM shipments),
    'pendingShipments', (SELECT COUNT(*) FROM shipments WHERE status = 'pending'),
    'deliveredToday', (SELECT COUNT(*) FROM shipments WHERE status = 'delivered' AND delivered_at >= CURRENT_DATE),
    'activeCouriers', (SELECT COUNT(*) FROM couriers WHERE status = 'active'),
    'activeSellers', (SELECT COUNT(*) FROM sellers WHERE status = 'active'),
    'codPending', (SELECT COUNT(*) FROM shipments WHERE payment_type = 'COD' AND status = 'delivered' AND NOT courier_collected)
  ) INTO result;
  RETURN result;
END; $$;

create or replace function public.get_courier_dashboard(p_courier_id uuid)
returns jsonb language plpgsql security definer as $$
DECLARE result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'assignedCount', (SELECT COUNT(*) FROM shipments WHERE courier_id = p_courier_id AND status IN ('assigned', 'out_for_delivery')),
    'todayDelivered', (SELECT COUNT(*) FROM shipments WHERE courier_id = p_courier_id AND status = 'delivered' AND delivered_at >= CURRENT_DATE),
    'todayCOD', (SELECT COALESCE(SUM(price + shipping_fee), 0) FROM shipments WHERE courier_id = p_courier_id AND payment_type = 'COD' AND status = 'delivered' AND delivered_at >= CURRENT_DATE),
    'pendingCOD', (SELECT COALESCE(SUM(price + shipping_fee), 0) FROM shipments WHERE courier_id = p_courier_id AND payment_type = 'COD' AND status = 'delivered' AND NOT courier_collected)
  ) INTO result;
  RETURN result;
END; $$;

create or replace function public.get_seller_dashboard(p_seller_id uuid)
returns jsonb language plpgsql security definer as $$
DECLARE result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'totalShipments', (SELECT COUNT(*) FROM shipments WHERE seller_id = p_seller_id),
    'pendingShipments', (SELECT COUNT(*) FROM shipments WHERE seller_id = p_seller_id AND status = 'pending'),
    'deliveredShipments', (SELECT COUNT(*) FROM shipments WHERE seller_id = p_seller_id AND status = 'delivered'),
    'totalRevenue', (SELECT COALESCE(SUM(price), 0) FROM shipments WHERE seller_id = p_seller_id AND status = 'delivered')
  ) INTO result;
  RETURN result;
END; $$;

create or replace function public.bulk_update_shipments(
  p_shipment_ids uuid[], p_status text, p_actor uuid, p_actor_role text, p_note text
)
returns boolean language plpgsql security definer as $$
BEGIN
  UPDATE shipments SET status = p_status::shipment_status, updated_at = NOW(),
    delivered_at = CASE WHEN p_status = 'delivered' THEN NOW() ELSE delivered_at END
  WHERE id = ANY(p_shipment_ids);

  INSERT INTO shipment_events (shipment_id, status, actor, actor_role, note, timestamp)
  SELECT id, p_status::shipment_status, p_actor, p_actor_role::shipment_status, p_note, NOW()
  FROM unnest(p_shipment_ids) AS id;

  RETURN true;
EXCEPTION WHEN OTHERS THEN
  RETURN false;
END; $$;

create or replace function public.delete_user_rpc(p_user_id uuid, p_delete_related boolean)
returns jsonb language plpgsql security definer as $$
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Only admins can delete users');
  END IF;
  IF p_user_id = auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Cannot delete yourself');
  END IF;
  IF p_delete_related THEN
    DELETE FROM public.couriers WHERE user_id = p_user_id;
    DELETE FROM public.sellers WHERE user_id = p_user_id;
  END IF;
  DELETE FROM public.users WHERE id = p_user_id;
  RETURN jsonb_build_object('success', true, 'userId', p_user_id, 'note', 'Auth user must be deleted separately via admin panel');
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END; $$;

-- ---------------------------------------------------------------------------
-- policies and the update guard
-- ---------------------------------------------------------------------------
drop trigger if exists guard_shipment_update on public.shipments;
drop function if exists public.guard_shipment_update();

drop policy if exists "Couriers - View own or admin" on public.couriers;
create policy "Couriers - View all" on public.couriers for select to authenticated using (true);

drop policy if exists "Sellers - View own or admin" on public.sellers;
create policy "Sellers - View all" on public.sellers for select to authenticated using (true);

drop policy if exists "Notifications - Insert scoped" on public.notifications;
create policy "Notifications - Allow insert" on public.notifications for insert to authenticated with check (true);

drop policy if exists "Shipment events - Insert for related" on public.shipment_events;
create policy "Shipment events - Insert for related" on public.shipment_events for insert to authenticated
  with check (
    exists (
      select 1 from public.shipments s
      where s.id = shipment_events.shipment_id
        and (s.courier_id = public.get_current_courier_id()
             or s.seller_id = public.get_current_seller_id()
             or public.is_admin())
    )
  );

alter default privileges for role postgres in schema public grant all on tables to anon;
alter default privileges for role postgres in schema public grant execute on functions to public;
alter default privileges for role postgres in schema public grant execute on functions to anon;
