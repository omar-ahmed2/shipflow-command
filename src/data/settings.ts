import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const settings = {
  // إعدادات الشركة على السيرفر، عشان تفضل وتظهر لكل المستخدمين مش في متصفح واحد
  get: async (key: string): Promise<string | null> => {
    const { data, error } = await (supabase as any)
      .from('app_settings')
      .select('value')
      .eq('key', key)
      .maybeSingle();
    if (error) throw error;
    return data?.value ?? null;
  },
  set: async (key: string, value: string) => {
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await (supabase as any)
      .from('app_settings')
      .upsert({ key, value, updated_at: new Date().toISOString(), updated_by: userData?.user?.id ?? null }, { onConflict: 'key' });
    if (error) throw error;
  }
};
