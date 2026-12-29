-- 20261229132000_next_tracking_id.sql
--
-- رقم البوليصة بقى بيتولّد في الداتابيز.
--
-- قبل كده: المتصفح كان بيبني الرقم من "عدد شحنات النهارده + 1" + أربع حروف
-- عشوائية. الرقم عليه unique index فمستحيل يتكرر، لكن لو اتنين أنشأوا في نفس
-- اللحظة التاني كان بياخد خطأ إدخال بدل ما ياخد الرقم اللي بعده.
--
-- بعد كده: الدالة دي بتدي رقم مش مستخدم، وبتلف لحد ما تلاقي واحد فاضي.

create or replace function public.next_tracking_id()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seq int;
  v_try int := 0;
  v_candidate text;
begin
  select count(*) + 1 into v_seq
    from public.shipments
   where created_at::date = current_date;

  loop
    v_try := v_try + 1;
    v_candidate := 'Elmona-' || to_char(current_date, 'DDMMYYYY') || '-'
      || lpad((v_seq + v_try - 1)::text, 2, '0') || '-'
      || upper(substr(md5(random()::text), 1, 4));

    if not exists (select 1 from public.shipments where tracking_id = v_candidate) then
      return v_candidate;
    end if;

    if v_try >= 50 then
      raise exception 'could not generate a unique tracking id after 50 tries';
    end if;
  end loop;
end;
$$;

revoke all on function public.next_tracking_id() from public;
revoke all on function public.next_tracking_id() from anon;
grant execute on function public.next_tracking_id() to authenticated, service_role;
