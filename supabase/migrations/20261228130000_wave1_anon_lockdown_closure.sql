-- Wave 1 (security), closure of the one gap left open.
--
-- 20261227120000_revoke_anon_access.sql removed every anon grant that existed on
-- 2026-12-27 at 12:00. The money migration (20261227150000) then created
-- public.sync_shipment_cash_flags(), a trigger function, and PostgreSQL's default
-- ACL on a new function is EXECUTE to PUBLIC. So that one function was still
-- reachable by anon (and by PUBLIC) after the wave was declared done.
--
-- This migration re-asserts the wave-1 rule over everything in public, including
-- anything added after 12:00: anon gets nothing, PUBLIC gets nothing, and
-- authenticated keeps exactly the grants it already has.
--
-- Safe to run more than once. No data is touched.
--
-- Undo (restores the 2026-12-27 pre-wave state for anon, nothing else):
--   grant execute on all functions in schema public to anon;
--   grant select, insert, update, delete, truncate, references, trigger on all tables in schema public to anon;

begin;

-- The named function, first, so the intent is readable without the loop.
revoke all on function public.sync_shipment_cash_flags() from public;
revoke all on function public.sync_shipment_cash_flags() from anon;

do $$
declare
  r record;
begin
  -- Tables, views, materialized views, sequences: nothing for anon.
  for r in
    select c.oid::regclass as rel
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relkind in ('r', 'v', 'm', 'p', 'S')
  loop
    execute format('revoke all on %s from anon', r.rel);
  end loop;

  -- Functions: nothing for anon, nothing for PUBLIC. authenticated/service_role
  -- grants are left as they are.
  for r in
    select p.oid::regprocedure as fn
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
  loop
    execute format('revoke all on function %s from anon', r.fn);
    execute format('revoke all on function %s from public', r.fn);
  end loop;

  -- TRUNCATE / REFERENCES / TRIGGER are not used by the app and are not covered by
  -- RLS, so an authenticated caller has no reason to hold them.
  for r in
    select c.oid::regclass as rel
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relkind in ('r', 'p')
  loop
    execute format('revoke truncate, references, trigger on %s from authenticated', r.rel);
  end loop;
end $$;

commit;

-- Verification (expected: 0 rows in both, and 0 anon rows for functions):
--   select c.relname, a.privilege_type
--     from pg_class c join pg_namespace n on n.oid = c.relnamespace
--     left join aclexplode(c.relacl) a on true
--    where n.nspname = 'public'
--      and (a.grantee = 0 or a.grantee = (select oid from pg_roles where rolname = 'anon'));
--   select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public'
--      and (has_function_privilege('anon', p.oid, 'EXECUTE')
--           or coalesce(p.proacl::text, '') like '%=X/%');
