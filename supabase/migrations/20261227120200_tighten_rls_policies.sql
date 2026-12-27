-- 20261227120200_tighten_rls_policies.sql
--
-- RLS was on for all 7 tables, but three policies were wider than the app needs.
--
-- * couriers / sellers SELECT USING true: any signed-in account could read every
--   courier and every merchant row - phone numbers and home addresses included.
--   Only admin screens list them (api.couriers.getAll / api.sellers.getAll are
--   used from src/pages/admin/* only), and a courier or seller only needs its own
--   row to build its session (src/context/AuthContext.tsx).
--
-- * notifications INSERT WITH CHECK true: any signed-in account could insert a
--   notification addressed to any user or any role, with arbitrary text. The app
--   only ever notifies the admins (courier -> target_role 'admin') or, as an
--   admin, a specific user.
--
-- * shipment_events INSERT trusted the caller's actor and actor_role columns, so
--   a courier could write an event that claims it was made by the company.
--
-- Project: yomohsutjuniexpzsgzb (ElmonaShipping). Applied 2026-12-27.

drop policy if exists "Couriers - View all" on public.couriers;
create policy "Couriers - View own or admin"
  on public.couriers for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Sellers - View all" on public.sellers;
create policy "Sellers - View own or admin"
  on public.sellers for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Notifications - Allow insert" on public.notifications;
create policy "Notifications - Insert scoped"
  on public.notifications for insert to authenticated
  with check (
    public.is_admin()
    or target_user_id = auth.uid()
    or (target_user_id is null and target_role = 'admin'::public.user_role)
  );

drop policy if exists "Shipment events - Insert for related" on public.shipment_events;
create policy "Shipment events - Insert for related"
  on public.shipment_events for insert to authenticated
  with check (
    exists (
      select 1 from public.shipments s
      where s.id = shipment_events.shipment_id
        and (
          s.courier_id = public.get_current_courier_id()
          or s.seller_id = public.get_current_seller_id()
          or s.created_by = auth.uid()
          or public.is_admin()
        )
    )
    and (
      public.is_admin()
      or (
        shipment_events.actor = auth.uid()
        and shipment_events.actor_role = (select u.role from public.users u where u.id = auth.uid())
      )
    )
  );
