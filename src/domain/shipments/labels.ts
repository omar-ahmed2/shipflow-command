import type { ShipmentStatus } from '@/domain/types';

/** وصف الحالة بالعربي في الإشعارات والرسائل */
export const STATUS_LABELS_AR: Record<string, string> = {
  assigned: 'تم تعيين مندوب لها',
  out_for_delivery: 'جاري توصيلها الآن',
  delivered: 'تم تسليمها للعميل بنجاح ✓',
  returned: 'تم إرجاعها',
  cancelled: 'تم إلغاؤها',
  pending: 'قيد الانتظار',
};

/** مين اللي عمل الحركة، بشكل مفهوم للعميل */
export const ACTOR_ROLE_LABELS: Record<string, string> = {
  admin: 'الشركة / الإدارة',
  courier: 'المندوب',
  seller: 'المتجر',
};

/** وصف مختصر لحالة الشحنة، وبيرجع الحالة نفسها لو مش معروفة */
export const statusLabel = (status: ShipmentStatus | string): string =>
  STATUS_LABELS_AR[status] ?? status;
