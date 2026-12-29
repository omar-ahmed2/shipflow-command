import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const settlements = {
  getAll: async () => {
    const { data, error } = await supabase.from('settlements').select('*, users!settlements_admin_id_fkey(name)').order('date', { ascending: false });
    if (error) throw error;
    return data.map(s => ({
      id: s.id,
      courierId: s.courier_id,
      sellerId: s.seller_id,
      amount: s.amount,
      shipmentCount: s.shipment_count,
      date: s.date,
      adminId: s.admin_id,
      adminName: (s as any).users?.name || 'مدير النظام'
    }));
  },
  getByCourierId: async (courierId: string) => {
    const { data, error } = await supabase.from('settlements').select('*, users!settlements_admin_id_fkey(name)').eq('courier_id', courierId).order('date', { ascending: false });
    if (error) throw error;
    return data.map(s => ({
      id: s.id,
      courierId: s.courier_id,
      sellerId: s.seller_id,
      amount: s.amount,
      shipmentCount: s.shipment_count,
      date: s.date,
      adminId: s.admin_id,
      adminName: (s as any).users?.name || 'مدير النظام'
    }));
  },
  getBySellerId: async (sellerId: string) => {
    const { data, error } = await supabase.from('settlements').select('*, users!settlements_admin_id_fkey(name)').eq('seller_id', sellerId).order('date', { ascending: false });
    if (error) throw error;
    return data.map(s => ({
      id: s.id,
      courierId: s.courier_id,
      sellerId: s.seller_id,
      amount: s.amount,
      shipmentCount: s.shipment_count,
      date: s.date,
      adminId: s.admin_id,
      adminName: (s as any).users?.name || 'مدير النظام'
    }));
  },
  create: async (settlement: any) => {
    const { data, error } = await supabase.from('settlements').insert({
      courier_id: settlement.courierId,
      seller_id: settlement.sellerId,
      amount: settlement.amount,
      shipment_count: settlement.shipmentCount,
      date: settlement.date,
      admin_id: settlement.adminId
    } as any).select().single();
    if (error) throw error;
    return data;
  }
};
