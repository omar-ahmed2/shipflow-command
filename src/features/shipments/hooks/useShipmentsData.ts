import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

/** بيانات شاشة الشحنات: الشحنات + المندوبين + المصادر */
export function useShipmentsData() {
  const { data: shipments = [], isLoading: shipLoading } = useQuery<any[]>({
    queryKey: ['shipments'],
    queryFn: () => api.shipments.getAll(),
    refetchOnMount: 'always',
  });

  const { data: couriers = [], isLoading: courierLoading } = useQuery<any[]>({
    queryKey: ['couriers'],
    queryFn: () => api.couriers.getAll(),
  });

  const { data: sellers = [], isLoading: sellerLoading } = useQuery<any[]>({
    queryKey: ['sellers'],
    queryFn: () => api.sellers.getAll(),
  });

  return { shipments, couriers, sellers, isLoading: shipLoading || courierLoading || sellerLoading };
}
