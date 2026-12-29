import { now } from '@/lib/dates';

/**
 * حسابات شاشة التسويات.
 * محسوبة هنا في الـ domain عشان تفضل قاعدة واحدة تقدر تقراها وتتأكد منها،
 * والشاشة تبقى عرض بس.
 */

/** صف المندوب في تاب التحصيلات: اللي في إيده كاش، واللي لسه في الطريق */
export const buildCourierRows = (
  couriers: any[],
  shipments: any[],
  custodyRows: any[],
  search: string,
) => {
  const mapped = couriers.map(c => {
    const cs = shipments.filter(s => s.courierId === c.id);
    const pendingShipments = custodyRows
      .filter((r: any) => r.courierId === c.id)
      .map((r: any) => ({ id: r.id, trackingId: r.trackingId, price: r.price, shippingFee: r.shippingFee }));
    const pendingAmount = custodyRows
      .filter((r: any) => r.courierId === c.id)
      .reduce((sum: number, r: any) => sum + r.cash, 0);
    const transitAmount = cs
      .filter(s => ['assigned', 'out_for_delivery'].includes(s.status) && s.paymentType === 'COD')
      .reduce((sum, s) => sum + s.price + (s.shippingFee || 0), 0);

    return {
      ...c,
      pendingAmount,
      pendingShipments,
      transitAmount,
      totalCustody: pendingAmount + transitAmount,
      isUnassigned: false,
    };
  });

  // صف وهمي للشحنات اللي اتحصّل كاشها ومش مسندة لمندوب
  const unassignedPending = custodyRows
    .filter((r: any) => !r.courierId)
    .map((r: any) => ({ id: r.id, trackingId: r.trackingId, price: r.price, shippingFee: r.shippingFee, cash: r.cash, status: 'delivered', courierId: null }));
  const unassignedPendingAmount = unassignedPending.reduce((sum: number, s: any) => sum + s.cash, 0);

  if (unassignedPendingAmount > 0) {
    mapped.push({
      id: 'unassigned',
      userId: 'unassigned',
      name: 'شحنات غير مخصصة لمندوب',
      phone: '—',
      zone: 'غير محدد',
      pendingAmount: unassignedPendingAmount,
      pendingShipments: unassignedPending,
      transitAmount: 0,
      totalCustody: unassignedPendingAmount,
      isUnassigned: true,
      vehicleType: 'motorcycle',
      status: 'offline',
      joinDate: now(),
    });
  }

  return mapped
    .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.pendingAmount - a.pendingAmount);
};

/** صف التاجر في تاب التسويات: مستحقاته على الشحنات المسلّمة والمرتجعة */
export const buildSellerRows = (sellers: any[], shipments: any[], search: string) =>
  sellers
    .map(s => {
      const ss = shipments.filter(ship => ship.sellerId === s.id);
      const pendingSettlements = ss.filter(ship => ['delivered', 'returned'].includes(ship.status) && !ship.sellerSettled);

      const pendingAmount = pendingSettlements.reduce((sum, ship) => {
        let amount = 0;
        if (ship.status === 'delivered') {
          // مدفوع عند الاستلام: ليه سعر الشحنة. مدفوع أونلاين: عليه رسوم التوصيل بس
          amount = ship.paymentType === 'COD' ? ship.price : -(ship.shippingFee || 0);
        } else if (ship.status === 'returned') {
          amount = -(ship.shippingFee || 0);
        }
        return sum + amount;
      }, 0);

      const transitValue = ss
        .filter(ship => ['assigned', 'out_for_delivery', 'pending'].includes(ship.status))
        .reduce((sum, ship) => sum + ship.price, 0);

      return { ...s, pendingAmount, pendingSettlements, transitValue };
    })
    .filter(s => !search || s.storeName.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.pendingAmount - a.pendingAmount);
