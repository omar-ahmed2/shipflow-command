import { supabase } from '@/lib/supabase';

/** أعداد بسيطة للشاشات اللي بتعرض «كام شحنة وكام مندوب». */
export const stats = {
  counts: async (): Promise<{ shipments: number; couriers: number }> => {
    const [shipments, couriers] = await Promise.all([
      supabase.from('shipments').select('*', { count: 'exact', head: true }),
      supabase.from('couriers').select('*', { count: 'exact', head: true }),
    ]);
    return { shipments: shipments.count ?? 0, couriers: couriers.count ?? 0 };
  },
};
