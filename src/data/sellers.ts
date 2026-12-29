import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const sellers = {
  getAll: async (options?: { useCache?: boolean }) => {
    const fn = async () => {
      const { data, error } = await supabase.from('sellers')
        .select('*')
        .order('join_date', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data.map(mapSeller);
    };
    
    if (options?.useCache) {
      return withCacheAndRetry(fn, cacheKeys.sellers(), 60000);
    }
    return withRetry(fn);
  },
  // اللي لسه لكل تاجر، من الدفتر: اللي ليه ناقص اللي اتدفع له
  dues: async () => {
    const { data, error } = await (supabase as any).from('merchant_due').select('*');
    if (error) throw error;
    const map: Record<string, { earned: number; paid: number; due: number }> = {};
    (data ?? []).forEach((r: any) => {
      map[r.seller_id] = { earned: Number(r.earned ?? 0), paid: Number(r.paid ?? 0), due: Number(r.due ?? 0) };
    });
    return map;
  },
  getById: async (id: string) => {
    const fn = async () => {
      const { data, error } = await supabase.from('sellers').select('*').eq('id', id).single();
      if (error) throw error;
      return mapSeller(data);
    };
    return withRetry(fn);
  },
  getByUserId: async (userId: string) => {
    const fn = async () => {
      const { data, error } = await supabase.from('sellers').select('*').eq('user_id', userId).single();
      if (error) throw error;
      return mapSeller(data);
    };
    return withRetry(fn);
  }
};
