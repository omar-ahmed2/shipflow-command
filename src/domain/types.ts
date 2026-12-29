/**
 * أنواع الدومين — الشكل اللي التطبيق بيشتغل بيه.
 * جاية من قاعدة البيانات (snake_case) وبتتحوّل في src/lib/api.ts.
 * ممنوع أي حاجة هنا تعرف React أو Supabase: أنواع بس.
 */

export type ShipmentStatus =
  | "pending"
  | "assigned"
  | "out_for_delivery"
  | "delivered"
  | "returned"
  | "cancelled";

export type UserRole = "admin" | "courier" | "seller";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface Courier {
  id: string;
  userId: string;
  name: string;
  phone: string;
  zone: string;
  vehicleType: "motorcycle" | "car" | "van";
  status: "active" | "offline" | "on_delivery";
  joinDate: string;
  notes?: string;
}

export interface Seller {
  id: string;
  userId: string;
  storeName: string;
  phone: string;
  address?: string;
  joinDate: string;
  status: "active" | "inactive";
}

export interface Shipment {
  id: string;
  trackingId: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  governorate: string;
  price: number;
  paymentType: "COD" | "paid";
  codCollected: boolean;
  courierCollected?: boolean;
  shippingFee: number;
  sellerSettled?: boolean;
  status: ShipmentStatus;
  courierId: string | null;
  sellerId: string | null;
  createdBy: string;
  verificationCode: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
}

export interface ShipmentEvent {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  notes?: string;
  actor: string;
  actorRole: UserRole;
  timestamp: string;
}

export interface Settlement {
  id: string;
  courierId?: string;
  sellerId?: string;
  amount: number;
  shipmentCount: number;
  date: string;
  adminName: string;
}
