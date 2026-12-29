import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const batch = {
  // Get all dashboard stats in ONE query (replaces 6 separate queries)
  getDashboardStats: async () => {
    const fn = async () => {
      const { data, error } = await supabase.rpc('get_dashboard_stats');
      if (error) throw error;
      return data;
    };
    return withCacheAndRetry(fn, 'dashboard_stats', 30000); // Cache 30 seconds
  },
  
  // Get courier dashboard with stats in ONE query
  getCourierDashboard: async (courierId: string) => {
    const fn = async () => {
      const { data, error } = await supabase.rpc('get_courier_dashboard', {
        p_courier_id: courierId
      });
      if (error) throw error;
      return data;
    };
    return withCacheAndRetry(fn, `courier_dashboard_${courierId}`, 20000); // Cache 20 seconds
  },
  
  // Get seller dashboard with stats in ONE query
  getSellerDashboard: async (sellerId: string) => {
    const fn = async () => {
      const { data, error } = await supabase.rpc('get_seller_dashboard', {
        p_seller_id: sellerId
      });
      if (error) throw error;
      return data;
    };
    return withCacheAndRetry(fn, `seller_dashboard_${sellerId}`, 20000); // Cache 20 seconds
  },
  
  // Bulk update multiple shipments at once (reduces N queries to 1)
  bulkUpdateShipments: async (shipmentIds: string[], status: string, actorId: string, actorRole: string, note?: string) => {
    const fn = async () => {
      const { data, error } = await supabase.rpc('bulk_update_shipments', {
        p_shipment_ids: shipmentIds,
        p_status: status,
        p_actor: actorId,
        p_actor_role: actorRole,
        p_note: note || null
      });
      if (error) throw error;
      return data;
    };
    const result = await withRetry(fn);
    // Invalidate caches
    invalidateCache([cacheKeys.shipments(), cacheKeys.shipments('courier'), cacheKeys.shipments('seller')]);
    return result;
  }
};
