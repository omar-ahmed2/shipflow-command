import { supabase } from '@/lib/supabase';
import { cacheKeys } from '@/lib/cache';
import { withRetry, withCacheAndRetry, invalidateCache } from './http';
import { mapShipment, mapCourier, mapSeller } from './mappers';

export const finance = {
  // what this courier is still holding, from the custody view
  courierCustody: async (courierId: string) => {
    const { data, error } = await (supabase as any)
      .from('courier_custody')
      .select('cash_outstanding')
      .eq('courier_id', courierId)
      .maybeSingle();
    if (error) throw error;
    return Number(data?.cash_outstanding ?? 0);
  },
  // الشحنات اللي المندوب حصّل فلوسها ولسه ما ورّدهاش: نفس تعريف الرصيد
  // اللي في courier_custody، عشان الشاشة والـ RPC يتفقوا
  custodyPending: async () => {
    const { data, error } = await (supabase as any)
      .from('shipment_money')
      .select('id, tracking_id, price, shipping_fee, courier_id, cash_from_customer')
      .eq('status', 'delivered')
      .eq('payment_type', 'COD')
      .eq('cod_collected', true)
      .eq('handed_over', false);
    if (error) throw error;
    return (data ?? []).map((r: any) => ({
      id: r.id,
      trackingId: r.tracking_id,
      price: Number(r.price ?? 0),
      shippingFee: Number(r.shipping_fee ?? 0),
      courierId: r.courier_id,
      cash: Number(r.cash_from_customer ?? 0),
    }));
  },
  // the eight daily numbers the dashboard opens with
  daily: async () => {
    const { data, error } = await (supabase as any).from('dashboard_daily').select('*').single();
    if (error) throw error;
    const n = (v: any) => Number(v ?? 0);
    return {
      shipmentsToday: n(data.shipments_today),
      outForDelivery: n(data.out_for_delivery),
      deliveredToday: n(data.delivered_today),
      collectedToday: n(data.collected_today),
      custodyOutstanding: n(data.custody_outstanding),
      merchantPayable: n(data.merchant_payable),
      profitThisMonth: n(data.profit_this_month),
      cashInHand: n(data.cash_in_hand),
    };
  },
  // تسوية التاجر بتحصل على السيرفر: الدالة بتحسب المستحق وبتقفل الشحنات
  // وبتسجل التسوية في معاملة واحدة، فمستحيل تنصف-تتنفذ.
  settleSeller: async (sellerId: string, shipmentIds: string[]) => {
    const { data, error } = await (supabase as any).rpc('settle_seller', {
      p_seller_id: sellerId,
      p_shipment_ids: shipmentIds,
    });
    if (error) throw error;
    if (data && data.success === false) throw new Error(data.error || 'تعذر إتمام التسوية');
    return data as any;
  },
  settleCourier: async (courierId: string, shipmentIds: string[], companyShare: number, courierShare: number) => {
    const { data, error } = await (supabase as any).rpc('settle_courier', {
      p_courier_id: courierId,
      p_shipment_ids: shipmentIds,
      p_default_company_share: companyShare,
      p_default_courier_share: courierShare,
      p_overrides: [],
    });
    if (error) throw error;
    return data as any;
  },
  // every money number in the app comes from this one view
  summary: async () => {
    const { data, error } = await (supabase as any).from('finance_summary').select('*').single();
    if (error) throw error;
    const n = (v: any) => Number(v ?? 0);
    return {
      deliveryFees: n(data.delivery_fees),
      returnFees: n(data.return_fees),
      feesEarned: n(data.gross_profit),
      manualExpenses: n(data.manual_expenses),
      courierShares: n(data.courier_shares),
      totalExpenses: n(data.expenses),
      netProfit: n(data.net_profit),
      cashCollected: n(data.cash_collected),
      paidOut: n(data.paid_out),
      cashInHand: n(data.cash_in_hand),
      custodyOutstanding: n(data.custody_outstanding),
      merchantPayable: n(data.merchant_payable),
      merchantEarnings: n(data.merchant_earnings),
      merchantPaid: n(data.merchant_paid),
      merchantCount: n(data.merchant_count),
      openingAdjustments: n(data.opening_adjustments),
      otherIncome: 0,
    };
  },
};
