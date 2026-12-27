-- app_settings: إعدادات الشركة، صف واحد لكل مفتاح، مشتركة بين كل المستخدمين.
-- قبل كده اسم الشركة كان بيتحفظ في متصفح الأدمن بس (localStorage) ومحدش تاني كان بيشوفه.
-- التراجع: drop table public.app_settings;

create table if not exists public.app_settings (
  key         text primary key,
  value       text not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid
);

alter table public.app_settings enable row level security;

drop policy if exists "app_settings read" on public.app_settings;
create policy "app_settings read" on public.app_settings
  for select to authenticated using (true);

drop policy if exists "app_settings admin write" on public.app_settings;
create policy "app_settings admin write" on public.app_settings
  for all to authenticated using (is_admin()) with check (is_admin());

insert into public.app_settings (key, value)
values ('company_name', 'ELMona Shipping')
on conflict (key) do nothing;
