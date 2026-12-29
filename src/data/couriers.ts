import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const couriers = {
  getAll: async (options?: { useCache?: boolean }) => {
    const fn = async () => {
      const { data, error } = await supabase.from('couriers')
        .select('*')
        .order('join_date', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data.map(mapCourier);
    };
    
    if (options?.useCache) {
      return withCacheAndRetry(fn, cacheKeys.couriers(), 60000);
    }
    return withRetry(fn);
  },
  getById: async (id: string) => {
    const fn = async () => {
      const { data, error } = await supabase.from('couriers').select('*').eq('id', id).single();
      if (error) throw error;
      return mapCourier(data);
    };
    return withRetry(fn);
  }
};
