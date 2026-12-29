import React, { useState, useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { now } from '@/lib/dates';
import type { Shipment } from '@/domain/types';
import { formatCurrency } from '@/utils/formatters';
import { 
  Wallet, 
  Truck, 
  Store, 
  CheckCircle, 
  Package, 
  Receipt,
  Search,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { pageVariants, cardVariants } from '@/animations/variants';
import { useNavigate } from 'react-router-dom';
import { SettleCourierDialog } from '@/components/admin/SettleCourierDialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { money } from '@/lib/money';
import { buildCourierRows, buildSellerRows } from '@/domain/settlements/calculations';
import CourierSettlementCards from '@/features/settlements/components/CourierSettlementCards';
import SellerSettlementCards from '@/features/settlements/components/SellerSettlementCards';

const SettlementsPage: React.FC = () => {
    const { t } = useTheme();
    const { user } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [isSettling, setIsSettling] = useState<string | null>(null);
    const [settleTarget, setSettleTarget] = useState<any | null>(null);
    const [sellerConfirm, setSellerConfirm] = useState<any | null>(null);

    // Queries
    const { data: couriers = [], isLoading: couriersLoading } = useQuery<any[]>({ queryKey: ['couriers'], queryFn: () => api.couriers.getAll() });
    const { data: sellers = [], isLoading: sellersLoading } = useQuery<any[]>({ queryKey: ['sellers'], queryFn: () => api.sellers.getAll() });
    const { data: shipments = [], isLoading: shipmentsLoading } = useQuery<any[]>({ queryKey: ['shipments'], queryFn: () => api.shipments.getAll() });
    // اللي لسه مع المناديب، من الداتابيز بنفس تعريف التسوية
    const { data: custodyRows = [] } = useQuery<any[]>({ queryKey: ['custody-pending'], queryFn: () => api.finance.custodyPending() });
    // نفس رقم «الباقي ليه/عليه» اللي في شاشة المتاجر
    const { data: dues = {} } = useQuery<Record<string, { earned: number; paid: number; due: number }>>({ queryKey: ['merchant-due'], queryFn: () => api.sellers.dues() });

    // الحسابات نفسها في src/domain/settlements/calculations.ts
    const courierData = useMemo(
        () => buildCourierRows(couriers, shipments, custodyRows, search),
        [couriers, shipments, custodyRows, search]
    );
    const sellerData = useMemo(
        () => buildSellerRows(sellers, shipments, search),
        [sellers, shipments, search]
    );

    const handleCourierSettle = (courier: any) => {
        if (courier.pendingAmount <= 0) return toast.info("لا توجد نقدية للتوريد حالياً.");
        setSettleTarget(courier);
    };

    const handleSellerSettle = async (seller: any) => {
        if (seller.pendingSettlements.length === 0) return toast.info("لا توجد مستحقات للتاجر حالياً.");
        setIsSettling(seller.id);

        try {
            const shipmentIds = seller.pendingSettlements.map((s: Shipment) => s.id);
            const result = await api.finance.settleSeller(seller.id, shipmentIds);
            const amount = Number(result?.amount ?? seller.pendingAmount);

            if (amount >= 0) {
                toast.success(`تم تسوية ${formatCurrency(amount)} ج لـ ${seller.storeName}`);
            } else {
                toast.success(`تم تحصيل ${formatCurrency(Math.abs(amount))} ج من ${seller.storeName} نظير شحنات مدفوعة/مرتجعة`);
            }
            queryClient.invalidateQueries({ queryKey: ['shipments'] });
            queryClient.invalidateQueries({ queryKey: ['settlements'] });
            queryClient.invalidateQueries({ queryKey: ['merchant-due'] });
            queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
        } catch (error: any) {
            toast.error(error?.message || 'حدث خطأ أثناء التسوية');
        } finally {
            setIsSettling(null);
        }
    };

    if (couriersLoading || sellersLoading || shipmentsLoading) return (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">جاري تحميل بيانات التسويات...</p>
        </div>
    );

    return (
        <motion.div variants={pageVariants} initial="initial" animate="animate" dir="rtl" className="space-y-6 text-right">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold">{t.settlementsHub}</h2>
                    <p className="text-muted-foreground text-sm">إدارة التحصيلات المالية من المناديب والتسويات للمتاجر</p>
                </div>
                <div className="relative w-full md:w-72">
                    <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                        placeholder="بحث بالاسم..." 
                        value={search} 
                        onChange={e => setSearch(e.target.value)} 
                        className="ps-9 rounded-xl shadow-sm text-right"
                        dir="rtl"
                    />
                </div>
            </div>

            <Tabs defaultValue="couriers" className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2 mb-6 p-1 bg-muted/50 rounded-xl">
                    <TabsTrigger value="couriers" className="rounded-lg gap-2">
                        <Truck className="w-4 h-4" /> {t.couriersSettlement}
                    </TabsTrigger>
                    <TabsTrigger value="sellers" className="rounded-lg gap-2">
                        <Store className="w-4 h-4" /> {t.sellersSettlement}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="couriers" className="animate-in fade-in slide-in-from-bottom-2">
                    <CourierSettlementCards rows={courierData} isSettling={isSettling} onSettle={handleCourierSettle} />
                </TabsContent>

                <TabsContent value="sellers" className="animate-in fade-in slide-in-from-bottom-2">
                    <SellerSettlementCards rows={sellerData} isSettling={isSettling} onSettle={setSellerConfirm} dues={dues} />
                </TabsContent>
            </Tabs>

            <ConfirmDialog
                open={!!sellerConfirm}
                onOpenChange={() => setSellerConfirm(null)}
                variant={sellerConfirm && sellerConfirm.pendingAmount < 0 ? 'danger' : 'default'}
                title={sellerConfirm && sellerConfirm.pendingAmount < 0 ? 'تحصيل اللي على التاجر' : 'تسوية الأرباح للتاجر'}
                description={sellerConfirm ? `هتتسجل تسوية لـ ${sellerConfirm.storeName}: ${sellerConfirm.pendingShipments?.length || 0} شحنة، والمبلغ ${formatCurrency(Math.abs(sellerConfirm.pendingAmount))} ج.م. التسوية مفيش رجوع فيها من الشاشة.` : ''}
                onConfirm={() => { const target = sellerConfirm; setSellerConfirm(null); if (target) handleSellerSettle(target); }}
            />

            <SettleCourierDialog
                open={!!settleTarget}
                courierId={settleTarget?.id || ''}
                courierName={settleTarget?.name || ''}
                shipments={(settleTarget?.pendingShipments || []).map((sh: Shipment) => ({
                    id: sh.id, trackingId: sh.trackingId, price: sh.price, shippingFee: sh.shippingFee,
                }))}
                onClose={() => setSettleTarget(null)}
                onDone={() => {
                    queryClient.invalidateQueries({ queryKey: ['shipments'] });
                    queryClient.invalidateQueries({ queryKey: ['settlements'] });
                    queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
                    toast.success('تمت التسوية وسُجلت حصة المندوب مصروفاً');
                }}
            />
        </motion.div>
    );
};

export default SettlementsPage;
