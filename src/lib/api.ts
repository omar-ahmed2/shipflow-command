/**
 * واجهة البيانات الوحيدة للتطبيق.
 *
 * كل نداء لقاعدة البيانات بيتجمّع هنا من src/data/ — الشاشات بتنادي api.*
 * وممنوع أي شاشة تنادي supabase مباشرة.
 */

import { shipments } from '@/data/shipments';
import { couriers } from '@/data/couriers';
import { sellers } from '@/data/sellers';
import { expenses } from '@/data/expenses';
import { finance } from '@/data/cash';
import { settlements } from '@/data/settlements';
import { users } from '@/data/users';
import { notifications } from '@/data/notifications';
import { settings } from '@/data/settings';
import { batch } from '@/data/batch';
import { auth } from '@/data/auth';
import { stats } from '@/data/stats';

export { invalidateCache } from '@/data/http';

export const api = {
  shipments,
  couriers,
  sellers,
  expenses,
  finance,
  settlements,
  users,
  notifications,
  settings,
  batch,
  auth,
  stats,
};
