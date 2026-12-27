-- سلسلة الحذف اللي كانت بتمسح الشغل:
-- users -> sellers (CASCADE) -> shipments (CASCADE) و settlements (CASCADE).
-- يعني حذف حساب متجر واحد مسح 36 شحنة. دلوقتي أي حذف بيفصل السطور بدل ما يمسحها.
-- التراجع: رجّع كل قيد زي ما كان (ON DELETE CASCADE) بعد ما تتأكد إن مفيش null في الأعمدة.

alter table public.sellers alter column user_id drop not null;
alter table public.couriers alter column user_id drop not null;

alter table public.sellers drop constraint if exists sellers_user_id_fkey;
alter table public.sellers
  add constraint sellers_user_id_fkey foreign key (user_id) references public.users(id) on delete set null;

alter table public.couriers drop constraint if exists couriers_user_id_fkey;
alter table public.couriers
  add constraint couriers_user_id_fkey foreign key (user_id) references public.users(id) on delete set null;

alter table public.shipments drop constraint if exists shipments_seller_id_fkey;
alter table public.shipments
  add constraint shipments_seller_id_fkey foreign key (seller_id) references public.sellers(id) on delete set null;

alter table public.settlements drop constraint if exists settlements_seller_id_fkey;
alter table public.settlements
  add constraint settlements_seller_id_fkey foreign key (seller_id) references public.sellers(id) on delete set null;

alter table public.settlements drop constraint if exists settlements_courier_id_fkey;
alter table public.settlements
  add constraint settlements_courier_id_fkey foreign key (courier_id) references public.couriers(id) on delete set null;
