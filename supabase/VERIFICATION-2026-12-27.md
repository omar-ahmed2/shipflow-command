# Verification, 2026-12-27 (security wave)

Applied to project `yomohsutjuniexpzsgzb` (production, branch main) at 14:48 EET.
Every check below was run against the live data by setting the caller's JWT claims
(`request.jwt.claims`) and switching to the `authenticated` role inside a
transaction that was rolled back afterwards, so nothing was left behind.

## After the change

| Role | Check | Result |
| --- | --- | --- |
| admin | shipments visible | 609 |
| admin | users visible | 27 |
| admin | couriers / sellers visible | 7 / 20 |
| admin | notifications / settlements / events | 723 / 77 / 1329 |
| admin | get_dashboard_stats() | returns the full object |
| admin | create_user_complete() | success, new account role = courier |
| courier | own users / couriers rows | 1 / 1 |
| courier | shipments visible | 31 |
| courier | update status + courier_collected on own shipment | applied |
| courier | get_courier_dashboard(own) | returns |
| seller | own users / sellers rows | 1 / 1 |
| seller | shipments visible | 36 |
| seller | create shipment + event | created |
| seller | get_seller_dashboard(own) | returns |

## What is now refused

| Attempt (as a courier) | Result |
| --- | --- |
| change price | refused: protected field |
| set cod_collected | refused: protected field |
| change the delivery PIN | refused: protected field |
| change the seller | refused: protected field |
| reassign to another courier | refused: protected field |
| set status to pending | refused: courier may only set out_for_delivery / delivered / returned |
| update shipments not assigned to them | 0 rows |
| get_dashboard_stats() | refused: admins only |
| get_courier_dashboard(other courier) | refused |
| get_seller_dashboard(any seller) | refused |
| create_user_complete(..., 'admin', ...) | `{success:false, "Only admins can create users"}` |
| insert a notification for another user | refused by RLS |
| read all couriers / all sellers | 1 row / 0 rows |

| Attempt (as a seller) | Result |
| --- | --- |
| read a courier dashboard | refused |
| read another seller's dashboard | refused |
| change a shipment status | 0 rows |
| bulk_update_shipments() | returns false, nothing changed |

`anon` now holds 0 table grants and 0 function grants, and no function is
executable by PUBLIC.

## Data integrity after all the tests

609 shipments, 74 auth users, no test rows, 0 leaked notifications or events.
