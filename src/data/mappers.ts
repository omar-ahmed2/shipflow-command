import type { Tables } from '@/types/supabase';

/**
 * تحويل أسماء الأعمدة من snake_case (قاعدة البيانات) لـ camelCase (الواجهة).
 */

/**
 * Mapping helpers to convert Supabase snake_case to Frontend camelCase
 */

export const mapShipment = (s: Tables<'shipments'>) => ({
  id: s.id,
  trackingId: s.tracking_id,
  customerName: s.customer_name,
  customerPhone: s.customer_phone,
  address: s.address,
  city: s.city,
  governorate: s.governorate,
  price: s.price,
  paymentType: s.payment_type,
  codCollected: s.cod_collected,
  courierCollected: s.courier_collected,
  shippingFee: s.shipping_fee,
  sellerSettled: s.seller_settled,
  status: s.status,
  courierId: s.courier_id,
  sellerId: s.seller_id,
  createdBy: s.created_by,
  verificationCode: (s as any).verification_code ?? '',
  notes: s.notes,
  createdAt: s.created_at,
  updatedAt: s.updated_at,
  deliveredAt: s.delivered_at,
});

export const mapCourier = (c: Tables<'couriers'>) => ({
  id: c.id,
  userId: c.user_id,
  name: c.name,
  phone: c.phone,
  zone: c.zone,
  vehicleType: c.vehicle_type,
  status: c.status,
  joinDate: c.join_date,
  notes: c.notes,
});

export const mapSeller = (s: Tables<'sellers'>) => ({
  id: s.id,
  userId: s.user_id,
  storeName: s.store_name,
  phone: s.phone,
  address: s.address,
  joinDate: s.join_date,
  status: s.status,
});
