import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const notifications = {
  getByUser: async (role: string, userId?: string) => {
    let query = supabase.from('notifications')
      .select('*')
      .eq('target_role', role as any)
      .order('created_at', { ascending: false });
    
    if (userId) {
      query = query.or(`target_user_id.eq.${userId},target_user_id.is.null`);
    } else {
      query = query.is('target_user_id', null);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data.map(n => ({
      id: n.id,
      targetRole: n.target_role,
      targetUserId: n.target_user_id,
      type: n.type,
      title: n.title,
      message: n.message,
      read: n.read,
      link: n.link,
      createdAt: n.created_at
    }));
  },
  update: async (id: string, updates: any) => {
    const { error } = await supabase.from('notifications').update(updates).eq('id', id);
    if (error) throw error;
  },
  create: async (notification: any) => {
    const { error } = await supabase.from('notifications').insert({
      target_role: notification.targetRole,
      target_user_id: notification.targetUserId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      read: notification.read || false,
      link: notification.link
    });
    if (error) throw error;
  }
};
