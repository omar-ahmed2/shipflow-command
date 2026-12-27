# ElmonaShipping database (shipflow-command)

Project ref: `yomohsutjuniexpzsgzb` (eu-central-2), branch `main` = production.

Until 2026-12-27 the database existed only in the Supabase dashboard: there was
no `supabase/` folder, no migrations, no way to review a policy or roll a change
back. Every schema change now goes in here as a migration, and the dashboard is
for reading only.

## Files

| File | What it does |
| --- | --- |
| `migrations/20261227120000_revoke_anon_access.sql` | Removes every `anon` grant on the schema, the tables and the functions. `anon` had TRUNCATE on all tables and EXECUTE on every function. |
| `migrations/20261227120100_close_account_creation_hole.sql` | `create_user_complete` now requires an admin caller and only creates courier/seller accounts. `handle_new_user` no longer takes the role from user metadata and no longer has the hard-coded `omar@gmail.com -> admin` branch. |
| `migrations/20261227120200_tighten_rls_policies.sql` | `couriers`/`sellers` SELECT limited to your own row plus admin; notification inserts limited to admins/yourself; shipment events must carry the caller's own actor and role. |
| `migrations/20261227120300_guard_shipment_updates.sql` | Trigger on `shipments`: a courier can change status, delivery date, note and `courier_collected` only. Price, fee, seller, settlement flag, `cod_collected`, PIN and customer data are admin-only. |
| `migrations/20261227120400_rpc_role_checks.sql` | Role checks on `get_dashboard_stats`, `get_courier_dashboard`, `get_seller_dashboard`, `bulk_update_shipments`. Fixes the `bulk_update_shipments` enum cast and makes `delete_user_rpc` remove the `auth.users` row too. |

## How these were applied

By hand in the dashboard SQL Editor on 2026-12-27 (there is no `supabase link`
in this repo yet), one file at a time, with each file's verification queries run
afterwards. From here on the intent is `supabase db push` from a linked checkout,
so the dashboard stops being the source of truth.

## Roles the app has

| Role | Reads | Writes |
| --- | --- | --- |
| admin | everything | everything, creates users, settles couriers and merchants |
| courier | own `users`/`couriers` row, shipments assigned to them, their events and settlements | status, delivery date, note, `courier_collected` on their own shipments |
| seller | own `users`/`sellers` row, own shipments, own events and settlements | creates shipments, adds events |

Anything a role needs beyond that is a migration away, not a dashboard edit.
