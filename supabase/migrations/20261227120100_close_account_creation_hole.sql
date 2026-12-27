-- 20261227120100_close_account_creation_hole.sql
--
-- Two ways to become an admin without owning the account:
--
-- 1. create_user_complete had no role check at all. It is SECURITY DEFINER and
--    was reachable by anon, so anyone with the public anon key could call it
--    with p_role = 'admin' and get a confirmed auth user (it sets
--    email_confirmed_at = NOW()) whose public.users row says admin. is_admin()
--    then opens every admin policy and admin RPC.
--
-- 2. handle_new_user (the on_auth_user_created trigger) copied the role out of
--    raw_user_meta_data, which the client controls on signUp, and had a
--    hard-coded branch: email = 'omar@gmail.com' -> admin. So a plain
--    supabase.auth.signUp with metadata role=admin, or with that email, made an
--    admin too.
--
-- After this file: the trigger always writes the default role, and only a
-- signed-in admin can create an account, only as courier or seller. The role is
-- written explicitly by the function afterwards, not carried in metadata.
--
-- Project: yomohsutjuniexpzsgzb (ElmonaShipping). Applied 2026-12-27.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- No metadata role, no special email. New auth users start as sellers with no
  -- privileges; public.create_user_complete sets the real role, as an admin.
  insert into public.users (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'User'),
    new.email,
    'seller'::public.user_role
  );
  return new;
end;
$$;

create or replace function public.create_user_complete(
  p_email text,
  p_password text,
  p_name text,
  p_role text,
  p_phone text default null,
  p_meta jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
declare
  v_user_id uuid;
  v_zone text;
  v_vehicle_type text;
  v_store_name text;
  v_address text;
  v_notes text;
  v_retry_count int := 0;
  v_max_retries int := 5;
  v_profile_error text;
  v_role public.user_role;
begin
  -- The check this function never had.
  if not public.is_admin() then
    return jsonb_build_object('success', false, 'error', 'Only admins can create users');
  end if;

  -- Staff accounts only. Admins are made in the database, never through the app.
  if p_role is null or p_role not in ('courier', 'seller') then
    return jsonb_build_object('success', false, 'error', 'Role must be courier or seller');
  end if;
  v_role := p_role::public.user_role;

  v_zone := p_meta->>'zone';
  v_vehicle_type := p_meta->>'vehicleType';
  v_store_name := p_meta->>'storeName';
  v_address := p_meta->>'address';
  v_notes := p_meta->>'notes';

  if exists (select 1 from auth.users where email = p_email) then
    return jsonb_build_object('success', false, 'error', 'User with this email already exists');
  end if;

  while v_retry_count < v_max_retries loop
    v_user_id := gen_random_uuid();
    begin
      insert into auth.users (
        id, instance_id, aud, email, encrypted_password, email_confirmed_at,
        raw_user_meta_data, role, raw_app_meta_data, is_super_admin,
        created_at, updated_at, confirmation_token, recovery_token,
        email_change_token_new, email_change, phone_change,
        email_change_token_current, phone_change_token, reauthentication_token,
        is_sso_user, is_anonymous
      ) values (
        v_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated',
        p_email, crypt(p_password, gen_salt('bf')), now(),
        jsonb_build_object('name', p_name), 'authenticated', '{}', false,
        now(), now(), '', '', '', '', '', '', '', '', false, false
      );

      -- The trigger created the public.users row with the default role.
      -- Set the real role and phone here, where an admin has been checked.
      update public.users
         set phone = p_phone,
             role = v_role,
             updated_at = now()
       where id = v_user_id;

      if v_role = 'courier' then
        begin
          insert into public.couriers (user_id, name, phone, zone, vehicle_type, status, notes, join_date, updated_at)
          values (v_user_id, p_name, p_phone, coalesce(v_zone, 'Default'),
                  coalesce(v_vehicle_type, 'motorcycle')::public.vehicle_type,
                  'active', v_notes, now(), now());
        exception when others then
          v_profile_error := sqlerrm;
          delete from public.users where id = v_user_id;
          delete from auth.users where id = v_user_id;
          return jsonb_build_object('success', false, 'error', 'Failed to create courier profile: ' || v_profile_error);
        end;
      elsif v_role = 'seller' then
        begin
          insert into public.sellers (user_id, store_name, phone, address, join_date, updated_at)
          values (v_user_id, coalesce(v_store_name, p_name), p_phone, v_address, now(), now());
        exception when others then
          v_profile_error := sqlerrm;
          delete from public.users where id = v_user_id;
          delete from auth.users where id = v_user_id;
          return jsonb_build_object('success', false, 'error', 'Failed to create seller profile: ' || v_profile_error);
        end;
      end if;

      return jsonb_build_object('success', true, 'userId', v_user_id);
    exception
      when unique_violation then
        v_retry_count := v_retry_count + 1;
        continue;
      when others then
        return jsonb_build_object('success', false, 'error', sqlerrm);
    end;
  end loop;

  return jsonb_build_object('success', false, 'error', 'Could not generate unique user ID after ' || v_max_retries || ' attempts');
end;
$$;

-- Belt and braces: only signed-in users may call it at all.
revoke all on function public.create_user_complete(text, text, text, text, text, jsonb) from public;
revoke all on function public.create_user_complete(text, text, text, text, text, jsonb) from anon;
grant execute on function public.create_user_complete(text, text, text, text, text, jsonb) to authenticated;
grant execute on function public.create_user_complete(text, text, text, text, text, jsonb) to service_role;
