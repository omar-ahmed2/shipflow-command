import type { ShipmentStatus, UserRole } from '@/domain/types';

/**
 * قواعد حالة الشحنة — مصدر واحد للحقيقة في الواجهة.
 *
 * نفس القواعد مفروضة في الداتابيز بـ trigger اسمه guard_shipment_update.
 * أي تغيير هنا لازم يتعمل معاه migration، وإلا الواجهة هتعرض حاجة السيرفر بيرفضها.
 */

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  'pending',
  'assigned',
  'out_for_delivery',
  'delivered',
  'returned',
  'cancelled',
];

/** المندوب مسموح له بالثلاثة دول بس — والباقي للمشرف. */
export const COURIER_STATUSES: ShipmentStatus[] = ['out_for_delivery', 'delivered', 'returned'];

/** من حالة لإيه، لكل دور. */
export const ALLOWED_TRANSITIONS: Record<UserRole, Partial<Record<ShipmentStatus, ShipmentStatus[]>>> = {
  courier: {
    assigned: ['out_for_delivery', 'delivered', 'returned'],
    out_for_delivery: ['delivered', 'returned'],
  },
  // المشرف مسموح له بأي انتقال حاليًا — مفيش state machine مفروضة عليه.
  admin: {},
  // التاجر بيعمل شحنة وبس، ومش بيغيّر حالة.
  seller: {},
};

export const canTransition = (role: UserRole, from: ShipmentStatus, to: ShipmentStatus): boolean => {
  if (role === 'admin') return true;
  return ALLOWED_TRANSITIONS[role]?.[from]?.includes(to) ?? false;
};

/** الحالات اللي دور معيّن يقدر يحوّل لها من الحالة الحالية. */
export const nextStatusesFor = (role: UserRole, from: ShipmentStatus): ShipmentStatus[] => {
  if (role === 'admin') return SHIPMENT_STATUSES.filter((s) => s !== from);
  return ALLOWED_TRANSITIONS[role]?.[from] ?? [];
};
