import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const users = {
  getAll: async () => {
    const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      status: u.status,
      createdAt: u.created_at,
      updatedAt: u.updated_at
    }));
  },
  update: async (id: string, updates: Partial<Tables<'users'>>) => {
    const { error } = await supabase.from('users').update(updates).eq('id', id);
    if (error) throw error;
  },
  // قبل أي حذف: المستخدم عنده شغل ولا لأ؟ الحذف مش المفروض يمسح شحنات ولا تسويات.
  workCounts: async (id: string) => {
    const [created, settled, sellerRow, courierRow] = await Promise.all([
      supabase.from('shipments').select('id', { count: 'exact', head: true }).eq('created_by', id),
      supabase.from('settlements').select('id', { count: 'exact', head: true }).eq('admin_id', id),
      supabase.from('sellers').select('id').eq('user_id', id).maybeSingle(),
      supabase.from('couriers').select('id').eq('user_id', id).maybeSingle(),
    ]);
    let asSeller = 0, asCourier = 0;
    if (sellerRow.data?.id) {
      const r = await supabase.from('shipments').select('id', { count: 'exact', head: true }).eq('seller_id', sellerRow.data.id);
      asSeller = r.count || 0;
    }
    if (courierRow.data?.id) {
      const r = await supabase.from('shipments').select('id', { count: 'exact', head: true }).eq('courier_id', courierRow.data.id);
      asCourier = r.count || 0;
    }
    return { created: created.count || 0, settled: settled.count || 0, asSeller, asCourier };
  },
  // الأدمن بيحدد كلمة مرور جديدة بنفسه (مفيش إيميل ولا لينك)
  setPassword: async (id: string, password: string) => {
    const { error } = await supabase.rpc('admin_set_user_password', { p_user_id: id, p_password: password });
    if (error) throw error;
  },
  delete: async (id: string) => {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw error;
  },
  getById: async (id: string) => {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
    if (error) throw error;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role,
      phone: data.phone,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  }
};
