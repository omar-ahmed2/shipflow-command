-- حذف مستخدم كان بيمسح كل شحناته: shipments.created_by و shipment_events.actor و settlements.admin_id
-- كانت ON DELETE CASCADE، فحذف حساب متجر مسح 36 شحنة في التجربة.
-- دلوقتي الحذف بيسيب السطور وبيسيب مكان المستخدم فاضي (SET NULL)، والواجهة بترفض تحذف حد ليه شغل.
-- التراجع: بعد ما تتأكد إن مفيش null في الأعمدة، رجّع القيود القديمة:
--   alter table public.shipments drop constraint shipments_created_by_fkey;
--   alter table public.shipments add constraint shipments_created_by_fkey foreign key (created_by) references public.users(id) on delete cascade;
--   (ونفس الحاجة للاتنين التانيين)

alter table public.shipment_events alter column actor drop not null;
alter table public.settlements alter column admin_id drop not null;

alter table public.shipments drop constraint if exists shipments_created_by_fkey;
alter table public.shipments
  add constraint shipments_created_by_fkey
  foreign key (created_by) references public.users(id) on delete set null;

alter table public.shipment_events drop constraint if exists shipment_events_actor_fkey;
alter table public.shipment_events
  add constraint shipment_events_actor_fkey
  foreign key (actor) references public.users(id) on delete set null;

alter table public.settlements drop constraint if exists settlements_admin_id_fkey;
alter table public.settlements
  add constraint settlements_admin_id_fkey
  foreign key (admin_id) references public.users(id) on delete set null;
