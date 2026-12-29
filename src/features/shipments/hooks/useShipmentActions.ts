import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { now } from '@/lib/dates';
import { isStandardTransition } from '@/domain/shipments/status';
import { STATUS_LABELS_AR } from '@/domain/shipments/labels';
import type { ShipmentStatus } from '@/domain/types';
import { toast } from 'sonner';

interface UseShipmentActionsArgs {
  shipment: any;
  seller: any;
  couriers: any[];
  actorId?: string | null;
  statusUpdatedMessage: string;
}

/**
 * كل الحركات اللي المشرف بيعملها على شحنة واحدة من صفحتها:
 * تغيير الحالة، تعيين مندوب، وإضافة ملاحظة.
 * الشاشة بتستدعي الدوال دي وبس، والقواعد نفسها في src/domain.
 */
export const useShipmentActions = ({ shipment, seller, couriers, actorId, statusUpdatedMessage }: UseShipmentActionsArgs) => {
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);

  const refresh = () => {
    if (!shipment) return;
    queryClient.invalidateQueries({ queryKey: ['shipment', shipment.id] });
    queryClient.invalidateQueries({ queryKey: ['shipment-events', shipment.id] });
  };

  const updateStatus = async (newStatus: string, note: string, onDone?: () => void) => {
    if (!shipment) return;
    const trimmedNote = note.trim();
    if (!newStatus && !trimmedNote) return;
    setIsUpdating(true);

    try {
      const targetStatus = (newStatus || shipment.status) as ShipmentStatus;

      if (newStatus) {
        const updates: Record<string, any> = { status: newStatus, updatedAt: now() };
        if (newStatus === 'delivered') updates.deliveredAt = now();
        await api.shipments.update(shipment.id, updates);
      }

      // تغيير بره المسار المعتاد مسموح للمشرف، بس بيتكتب صريح في السجل
      const overrideNote =
        newStatus && newStatus !== shipment.status && !isStandardTransition(shipment.status as any, newStatus as any)
          ? `تغيير إداري خارج المسار المعتاد (${shipment.status} ← ${newStatus})`
          : undefined;

      await api.shipments.addEvent({
        shipmentId: shipment.id,
        status: targetStatus,
        notes: [overrideNote, trimmedNote].filter(Boolean).join(' — ') || undefined,
        actor: actorId || null,
        actorRole: 'admin',
      });

      if (seller?.userId) {
        await api.notifications.create({
          targetRole: 'seller',
          targetUserId: seller.userId,
          type: newStatus === 'delivered' ? 'success' : newStatus === 'returned' ? 'warning' : 'info',
          title: newStatus ? `تحديث شحنة #${shipment.trackingId}` : `ملاحظة جديدة على شحنة #${shipment.trackingId}`,
          message: newStatus
            ? `شحنتك إلى ${shipment.customerName} — ${STATUS_LABELS_AR[newStatus] || newStatus}${trimmedNote ? ` (${trimmedNote})` : ''}`
            : trimmedNote,
        });
      }

      toast.success(newStatus ? statusUpdatedMessage : 'تمت إضافة الملاحظة بنجاح');
      refresh();
      onDone?.();
    } catch {
      toast.error('حدث خطأ أثناء التحديث');
    } finally {
      setIsUpdating(false);
    }
  };

  const assignCourier = async (courierId: string) => {
    if (!shipment) return;
    setIsUpdating(true);
    try {
      await api.shipments.update(shipment.id, {
        courierId,
        status: 'assigned',
        updatedAt: now(),
      });

      const courier = couriers.find(c => c.id === courierId);

      await api.shipments.addEvent({
        shipmentId: shipment.id,
        status: 'assigned',
        notes: `تم تعيين المندوب: ${courier?.name}`,
        actor: actorId || null,
        actorRole: 'admin',
      });

      if (courier?.userId) {
        await api.notifications.create({
          targetRole: 'courier',
          targetUserId: courier.userId,
          type: 'info',
          title: 'شحنة جديدة',
          message: `تم تعيين شحنة جديدة لك برقم ${shipment.trackingId}`,
          link: `/courier/shipments/view/${shipment.id}`,
        });
      }

      toast.success('تم تعيين المندوب بنجاح');
      refresh();
    } catch {
      toast.error('حدث خطأ أثناء تعيين المندوب');
    } finally {
      setIsUpdating(false);
    }
  };

  return { isUpdating, updateStatus, assignCourier };
};
