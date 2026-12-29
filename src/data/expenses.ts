import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const expenses = {
  list: async () => {
    // كل اللي اتخصم من فلوسه: اللي كتبه بنفسه، وحصص المناديب اللي
    // التسويات بتسجلها، والتصفير. الصفوف بتتفرق بالنوع في الشاشة.
    const { data, error } = await (supabase as any)
      .from('expenses')
      .select('*')
      .order('spent_at', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map((e: any) => ({
      id: e.id,
      amount: e.amount,
      description: e.description,
      spentAt: e.spent_at,
      category: e.category,
    }));
  },
  create: async (input: { amount: number; description: string; spentAt: string }) => {
    const { error } = await (supabase as any).from('expenses').insert({
      amount: input.amount,
      description: input.description,
      spent_at: input.spentAt,
      category: 'manual',
    });
    if (error) throw error;
  },
  remove: async (id: string) => {
    const { error } = await (supabase as any).from('expenses').delete().eq('id', id);
    if (error) throw error;
  },
};
