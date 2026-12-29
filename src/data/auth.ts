import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/supabase';

/**
 * كل حاجة ليها علاقة بالجلسة والدخول.
 * مفيش أي شاشة بتنادي supabase.auth مباشرة — كلها بتمر من هنا.
 */

export type Profile = {
  user: Tables<'users'>;
  courierProfile: Tables<'couriers'> | null;
  sellerProfile: Tables<'sellers'> | null;
};

export const auth = {
  getSession: () => supabase.auth.getSession(),

  onAuthStateChange: (handler: Parameters<typeof supabase.auth.onAuthStateChange>[0]) =>
    supabase.auth.onAuthStateChange(handler),

  signIn: (email: string, password: string) =>
    supabase.auth.signInWithPassword({ email, password }),

  signOut: () => supabase.auth.signOut(),

  updatePassword: (password: string) => supabase.auth.updateUser({ password }),

  /**
   * بيقرأ صف المستخدم، ولو مندوب أو تاجر بيقرأ صفّه في الجدول المرتبط.
   * فشل صف المندوب/التاجر مش بيمنع الدخول — بيرجع null وخلاص.
   */
  loadProfile: async (userId: string): Promise<Profile> => {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;

    let courierProfile: Tables<'couriers'> | null = null;
    let sellerProfile: Tables<'sellers'> | null = null;

    if (user.role === 'courier') {
      const { data } = await supabase.from('couriers').select('*').eq('user_id', userId).single();
      courierProfile = data ?? null;
    } else if (user.role === 'seller') {
      const { data } = await supabase.from('sellers').select('*').eq('user_id', userId).single();
      sellerProfile = data ?? null;
    }

    return { user, courierProfile, sellerProfile };
  },
};
