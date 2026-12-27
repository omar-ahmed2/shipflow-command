-- الأدمن يحدد كلمة مرور جديدة لحساب: مفيش إيميل ومفيش لينك.
-- نفس قواعد الإنشاء: 6 حروف على الأقل، والأدمن بيكتبها مرتين في الشاشة.
-- التراجع: drop function public.admin_set_user_password(uuid, text);

create extension if not exists pgcrypto with schema extensions;

create or replace function public.admin_set_user_password(p_user_id uuid, p_password text)
returns void
language plpgsql
security definer
set search_path to 'public', 'extensions', 'auth'
as $function$
begin
  if not public.is_admin() then
    raise exception 'مش مسموح' using errcode = '42501';
  end if;

  if p_password is null or length(p_password) < 6 then
    raise exception 'كلمة المرور لازم 6 حروف على الأقل' using errcode = '22023';
  end if;

  update auth.users
     set encrypted_password = crypt(p_password, gen_salt('bf')),
         updated_at = now()
   where id = p_user_id;

  if not found then
    raise exception 'الحساب مش موجود' using errcode = 'P0002';
  end if;
end;
$function$;

revoke all on function public.admin_set_user_password(uuid, text) from public;
grant execute on function public.admin_set_user_password(uuid, text) to authenticated;
