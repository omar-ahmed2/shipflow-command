-- 20261229133000_verification_code_default.sql
--
-- كود التسليم بقى بيتولّد في الداتابيز.
--
-- قبل كده: المتصفح كان بيولّده ويبعته. أي حد يقدر يبعت أي كود، والكود
-- كان بيتحسب من عشوائية المتصفح.
--
-- بعد كده: العمود ليه default بيولّد الكود، والشاشات مبقتش تبعته.

create or replace function public.generate_verification_code()
returns text
language plpgsql
volatile
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := 'SH-';
  i int;
begin
  for i in 1..4 loop
    result := result || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
  end loop;
  return result;
end;
$$;

alter table public.shipments
  alter column verification_code set default public.generate_verification_code();

revoke all on function public.generate_verification_code() from public;
revoke all on function public.generate_verification_code() from anon;
grant execute on function public.generate_verification_code() to authenticated, service_role;
