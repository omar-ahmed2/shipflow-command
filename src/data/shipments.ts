import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const shipments = {
  getAll: async (options?: { useCache?: boolean }) => {
    const fn = async () => {
      const { data, error } = await supabase.from('shipments').select('*').order('created_at', { ascending: false }).limit(1000);
      if (error) throw error;
      return data.map(mapShipment);
    };
    
    if (options?.useCache) {
      return withCacheAndRetry(fn, cacheKeys.shipments(), 30000);
    }
    return withRetry(fn);
  },
  getById: async (id: string) => {
    const fn = async () => {
      const { data, error } = await supabase.from('shipments').select('*').eq('id', id).single();
      if (error) throw error;
      return mapShipment(data);
    };
    return withRetry(fn);
  },
  delete: async (id: string) => {
    const fn = async () => {
      const { error } = await supabase.from('shipments').delete().eq('id', id);
      if (error) throw error;
    };
    await withRetry(fn);
    // Invalidate cache
    invalidateCache([cacheKeys.shipments(), cacheKeys.shipments('courier'), cacheKeys.shipments('seller')]);
  },
  getByCourierId: async (courierId: string, options?: { useCache?: boolean }) => {
    const fn = async () => {
      const { data, error } = await supabase.from('shipments')
        .select('id, tracking_id, customer_name, customer_phone, address, city, governorate, price, shipping_fee, payment_type, status, courier_id, seller_id, created_by, cod_collected, courier_collected, seller_settled, notes, created_at, updated_at, delivered_at')
        .eq('courier_id', courierId)
        .order('created_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      return data.map(mapShipment);
    };
    
    if (options?.useCache) {
      return withCacheAndRetry(fn, cacheKeys.courierShipments(courierId), 20000);
    }
    return withRetry(fn);
  },
  getBySellerId: async (sellerId: string, options?: { useCache?: boolean }) => {
    const fn = async () => {
      const { data, error } = await supabase.from('shipments')
        .select('*')
        .eq('seller_id', sellerId)
        .order('created_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      return data.map(mapShipment);
    };
    
    if (options?.useCache) {
      return withCacheAndRetry(fn, cacheKeys.sellerShipments(sellerId), 20000);
    }
    return withRetry(fn);
  },
  create: async (shipment: any) => {
    // Map to snake_case for DB
    const dbShipment = {
      tracking_id: shipment.trackingId,
      customer_name: shipment.customerName,
      customer_phone: shipment.customerPhone,
      address: shipment.address,
      city: shipment.city,
      governorate: shipment.governorate,
      price: shipment.price,
      shipping_fee: shipment.shippingFee,
      payment_type: shipment.paymentType,
      status: shipment.status,
      courier_id: shipment.courierId,
      seller_id: shipment.sellerId,
      created_by: shipment.createdBy,
      verification_code: shipment.verificationCode,
      notes: shipment.notes
    };
    
    // الكود ليه default في الداتابيز؛ لو مبعتناهوش بيتولّد هناك
    if (!(dbShipment as any).verification_code) delete (dbShipment as any).verification_code;

    const { data, error } = await supabase.from('shipments').insert(dbShipment).select().single();
    if (error) throw error;
    return mapShipment(data);
  },
  // التسليم بيتحقق منه على السيرفر: الدالة بتقارن الكود وتحوّل الحالة
  // وتكتب الحدث في معاملة واحدة. الشاشة مش بتقرر حاجة.
  // رقم البوليصة بيتولّد في الداتابيز، مش في المتصفح
  nextTrackingId: async (): Promise<string> => {
    const { data, error } = await (supabase as any).rpc('next_tracking_id');
    if (error) throw error;
    return data as string;
  },

  deliver: async (shipmentId: string, code: string, note?: string) => {
    const { data, error } = await (supabase as any).rpc('deliver_shipment', {
      p_shipment_id: shipmentId,
      p_code: code,
      p_note: note ?? null,
    });
    if (error) throw error;
    if (data && data.success === false) throw new Error(data.error || 'تعذر تسجيل التسليم');
    return data as any;
  },
  addEvent: async (event: any) => {
    const { error } = await supabase.from('shipment_events').insert({
      shipment_id: event.shipmentId,
      status: event.status,
      actor: event.actor,
      actor_role: event.actorRole,
      note: event.notes
    });
    if (error) throw error;
  },
  getEvents: async (shipmentId: string) => {
    const fn = async () => {
      const { data, error } = await supabase.from('shipment_events')
        .select('*')
        .eq('shipment_id', shipmentId)
        .order('timestamp', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data.map(e => ({
        id: e.id,
        shipmentId: e.shipment_id,
        status: e.status,
        actor: e.actor,
        actorRole: e.actor_role,
        notes: e.note,
        timestamp: e.timestamp
      }));
    };
    return withRetry(fn);
  },
  update: async (id: string, updates: any) => {
    const fn = async () => {
      const dbUpdates: any = {};
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.courierId !== undefined) dbUpdates.courier_id = updates.courierId;
      if (updates.deliveredAt) dbUpdates.delivered_at = updates.deliveredAt;
      if (updates.updatedAt) dbUpdates.updated_at = updates.updatedAt;
      if (updates.courierCollected !== undefined) dbUpdates.courier_collected = updates.courierCollected;
      if (updates.codCollected !== undefined) dbUpdates.cod_collected = updates.codCollected;
      if (updates.sellerSettled !== undefined) dbUpdates.seller_settled = updates.sellerSettled;
      if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
      
      const { error } = await supabase.from('shipments').update(dbUpdates).eq('id', id);
      if (error) throw error;
    };
    await withRetry(fn);
    // Invalidate related caches
    invalidateCache([cacheKeys.shipments(), cacheKeys.shipments('courier'), cacheKeys.shipments('seller')]);
  },
  bulkUpdate: async (ids: string[], updates: any) => {
    const fn = async () => {
      const dbUpdates: any = {};
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.codCollected !== undefined) dbUpdates.cod_collected = updates.codCollected;
      if (updates.sellerSettled !== undefined) dbUpdates.seller_settled = updates.sellerSettled;
      if (updates.updatedAt) dbUpdates.updated_at = updates.updatedAt;
      
      const { error } = await supabase.from('shipments').update(dbUpdates).in('id', ids);
      if (error) throw error;
    };
    await withRetry(fn);
    invalidateCache([cacheKeys.shipments(), cacheKeys.shipments('courier'), cacheKeys.shipments('seller')]);
  },
  getTodayCount: async () => {
    const fn = async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { count, error } = await supabase
        .from('shipments')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today.toISOString());
      if (error) throw error;
      return count || 0;
    };
    return withRetry(fn);
  }
};
