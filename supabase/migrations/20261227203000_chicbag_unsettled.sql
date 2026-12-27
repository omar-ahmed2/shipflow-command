-- 20261227203000_chicbag_unsettled.sql
--
-- Chic Bag's recorded payments (8,260) are less than what its shipments earn
-- (10,670). The shipments were all flagged as settled in bulk by the old app,
-- so the screen said "مسدد" while the ledger said 2,410 still owed. We do not
-- invent a payment: instead the shipments that the recorded money does not
-- cover go back to unsettled, so both sides say the same thing.
--
-- The twelve shipments below are the most recent ones whose value adds up to
-- exactly the 2,410 still owed.
--
-- Undo: update public.shipments set seller_settled = true where id in (...same ids...);

alter table public.shipments disable trigger guard_shipment_update;

update public.shipments
   set seller_settled = false,
       updated_at = now()
 where seller_settled
   and seller_id = '4ad96e60-c6b7-444c-9492-dae2ac262ecc'
   and id in (
     '8781c846-b5cc-4fe5-a37f-cd474c9a41ef',
     'd8461624-e608-400e-b3aa-e4ec0c4aa803',
     '5d7de2e5-d4d3-4c73-a165-a037ce28a430',
     '383af295-041b-48e8-9150-2a575eefab42',
     '61d45436-6c11-45e1-b521-0beaa8ae5a16',
     'fadef09f-5dd3-4c09-95e8-629352413e7a',
     '3a84a66a-d4c2-4d60-a195-50f2f433ceb5',
     'e42246a3-15ad-4b59-96b5-98534b91782c',
     'e7c986f5-c0dd-420a-9889-049718bc433c',
     '5f0c9bad-5652-45d7-9995-c14131cb0b1c',
     'dff7f779-c68f-47b9-b3c9-85e02fcf2817',
     'e2543b3d-2df5-4703-8d6d-66b96d465c46'
   );

alter table public.shipments enable trigger guard_shipment_update;
