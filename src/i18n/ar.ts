import { root } from './sections/root';
import { login } from './sections/login';
import { system } from './sections/system';
import { sidebar } from './sections/sidebar';
import { dashboard } from './sections/dashboard';
import { shipments } from './sections/shipments';
import { create_shipment } from './sections/create-shipment';
import { shipment_details } from './sections/shipment-details';
import { verification } from './sections/verification';
import { statuses } from './sections/statuses';
import { couriers } from './sections/couriers';
import { users } from './sections/users';
import { payments } from './sections/payments';
import { reports } from './sections/reports';
import { settings } from './sections/settings';
import { courier_portal } from './sections/courier-portal';
import { notifications } from './sections/notifications';
import { misc } from './sections/misc';

/**
 * كل نصوص الواجهة بالعربي، مقسّمة على ملفات صغيرة حسب الشاشة.
 * الملف ده بيجمّعها في كائن واحد عشان الاستخدام يفضل زي ما هو: t.dashboard وهكذا.
 */
export const ar = {
  ...root,
  ...login,
  ...system,
  ...sidebar,
  ...dashboard,
  ...shipments,
  ...create_shipment,
  ...shipment_details,
  ...verification,
  ...statuses,
  ...couriers,
  ...users,
  ...payments,
  ...reports,
  ...settings,
  ...courier_portal,
  ...notifications,
  ...misc,
};
