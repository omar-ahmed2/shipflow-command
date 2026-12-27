-- 20261227120000_revoke_anon_access.sql
--
-- Take the public internet off the database.
--
-- PostgREST serves a request with no JWT as `anon` and a signed-in request as
-- `authenticated`. This app needs a signed-in user for every table and every
-- RPC, so `anon` needs nothing at all.
--
-- Before this file, `anon` held SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/
-- TRIGGER on all 7 tables (RLS does not cover TRUNCATE) and EXECUTE on all 21
-- functions, including create_user_complete. That is how anyone holding the
-- anon key that ships in the frontend bundle could make themselves an admin.
--
-- Project: yomohsutjuniexpzsgzb (ElmonaShipping). Applied 2026-12-27.

-- Schema access first: without USAGE nothing else matters.
revoke all on schema public from anon;

revoke all on all tables    in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke all on all functions in schema public from anon;

-- Postgres grants EXECUTE on new functions to PUBLIC, and PUBLIC is how anon got
-- in. Drop that default and grant explicitly to the roles that need it.
revoke all on all functions in schema public from public;
grant execute on all functions in schema public to authenticated;
grant execute on all functions in schema public to service_role;

-- Keep the signed-in role exactly as it was.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

-- Same rule for anything created later by the postgres role, so a future table
-- or function does not silently re-open the door.
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on sequences from anon;
alter default privileges for role postgres in schema public revoke execute on functions from public;
alter default privileges for role postgres in schema public revoke execute on functions from anon;
alter default privileges for role postgres in schema public grant execute on functions to authenticated;
alter default privileges for role postgres in schema public grant execute on functions to service_role;
