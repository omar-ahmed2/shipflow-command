import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import SellerInfoCard from '@/features/sellers/components/SellerInfoCard';
import SellerStatsSection from '@/features/sellers/components/SellerStatsSection';
import SellerActivityCards from '@/features/sellers/components/SellerActivityCards';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { 
  Store, 
  Phone, 
  MapPin, 
  Calendar, 
  Package, 
  CheckCircle, 
  TrendingUp, 
  Wallet,
  ArrowLeft,
  Clock,
  ExternalLink,
  Users,
  Trash2,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { pageVariants } from '@/animations/variants';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { toast } from 'sonner';

const SellerProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { t, lang } = useTheme();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);

    // Queries
    const { data: seller, isLoading: sellerLoading } = useQuery({
        queryKey: ['seller', id],
        queryFn: () => api.sellers.getById(id!),
        enabled: !!id
    });

    const { data: userProfile, isLoading: userLoading } = useQuery({
        queryKey: ['user', seller?.userId],
        queryFn: () => api.users.getById(seller!.userId),
        enabled: !!seller?.userId
    });

    const { data: shipments = [], isLoading: shipmentsLoading } = useQuery<any[]>({
        queryKey: ['shipments', 'seller', id],
        queryFn: () => api.shipments.getBySellerId(id!),
        enabled: !!id
    });

    // نفس رقم «الباقي ليه/عليه» اللي في شاشة المتاجر، من نفس المصدر
    const { data: dues = {} } = useQuery<Record<string, { earned: number; paid: number; due: number }>>({
        queryKey: ['merchant-due'],
        queryFn: () => api.sellers.dues()
    });

    const { data: settlements = [], isLoading: settlementsLoading } = useQuery<any[]>({
        queryKey: ['settlements', 'seller', id],
        queryFn: () => api.settlements.getAll().then(all => all.filter((s: any) => s.sellerId === id)),
        enabled: !!id
    });

    const isLoading = sellerLoading || userLoading || shipmentsLoading || settlementsLoading;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">جاري تحميل بيانات المتجر...</p>
            </div>
        );
    }

    if (!seller) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <p className="text-muted-foreground mb-4">المتجر غير موجود</p>
                <Button onClick={() => navigate('/sellers')}>العودة للمتاجر</Button>
            </div>
        );
    }

    const stats = {
        total: shipments.length,
        pending: shipments.filter(s => s.status === 'pending').length,
        delivered: shipments.filter(s => s.status === 'delivered').length,
        returned: shipments.filter(s => s.status === 'returned').length,
        
        // Financials - Logic matching SettlementsPage
        pendingSettlement: shipments.filter(s => ['delivered', 'returned'].includes(s.status) && !s.sellerSettled).reduce((sum, s) => {
            if (s.status === 'delivered') {
                return sum + (s.paymentType === 'COD' ? s.price : -(s.shippingFee || 0));
            } else {
                return sum - (s.shippingFee || 0); // Returned
            }
        }, 0),
        goodsInTransit: shipments.filter(s => ['assigned', 'out_for_delivery', 'pending'].includes(s.status)).reduce((sum, s) => sum + s.price, 0),
    };
    const netDue = dues[id!]?.due ?? stats.pendingSettlement;

    const handleDelete = async () => {
        try {
            // مينفعش نحذف حساب ليه شحنات أو تسويات: الشغل والفلوس تفضل مسجلة
            const w = await api.users.workCounts(seller.userId);
            const total = w.created + w.asSeller + w.asCourier + w.settled;
            if (total > 0) {
                toast.error(`مش هينفع أحذف ${seller.name}: عليه ${w.created + w.asSeller + w.asCourier} شحنة و${w.settled} تسوية. وقّفه بدل ما تمسحه.`);
                return;
            }
            await api.users.delete(seller.userId);
            queryClient.invalidateQueries({ queryKey: ['sellers'] });
            toast.success('اتحذف حساب المتجر، والشغل القديم فضل مسجل');
            navigate('/sellers');
        } catch (err) {
            toast.error('حدث خطأ أثناء محاولة الحذف');
        }
    };

    return (
        <motion.div 
            variants={pageVariants} 
            initial="initial" 
            animate="animate" 
            className="space-y-6"
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate('/sellers')} className="rounded-full">
                        <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
                    </Button>
                    <div>
                        <h2 className="text-2xl font-bold">{seller.storeName}</h2>
                        <p className="text-muted-foreground text-sm flex items-center gap-1">
                            <Users className="w-3 h-3" /> {t[seller.status]} • {seller.address || 'لا يوجد عنوان'}
                        </p>
                    </div>
                </div>
                <Button variant="destructive" size="sm" onClick={() => setIsDeleteDialogOpen(true)} className="rounded-xl">
                    <Trash2 className="w-4 h-4 me-2" /> حذف المتجر
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Information Card */}
                <SellerInfoCard seller={seller} userProfile={userProfile} />

                {/* Statistics Cards */}
                <SellerStatsSection stats={stats} netDue={netDue} />
            </div>

            <SellerActivityCards shipments={shipments} settlements={settlements} sellerId={id} />

            <ConfirmDialog
                open={isDeleteDialogOpen} 
                onOpenChange={setIsDeleteDialogOpen} 
                title="حذف المتجر نهائياً؟" 
                description={`هل أنت متأكد من رغبتك في حذف المتجر "${seller.storeName}"؟ سيتم حذف حساب الدخول الخاص به وفصل ارتباطه بكافة الشحنات التاريخية. لا يمكن التراجع عن هذا الإجراء.`}
                onConfirm={handleDelete}
            />
        </motion.div>
    );
};

export default SellerProfilePage;
