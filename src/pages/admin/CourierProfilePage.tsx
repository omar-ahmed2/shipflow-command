import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import CourierInfoCard from '@/features/couriers/components/CourierInfoCard';
import CourierStatsSection from '@/features/couriers/components/CourierStatsSection';
import CourierActivityCards from '@/features/couriers/components/CourierActivityCards';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { 
  Truck, 
  Phone, 
  MapPin, 
  Calendar, 
  Package, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  Wallet,
  ArrowLeft,
  Clock,
  ExternalLink,
  Trash2,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { pageVariants } from '@/animations/variants';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { toast } from 'sonner';

const CourierProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { t, lang } = useTheme();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);

    // Queries
    const { data: courier, isLoading: courierLoading } = useQuery({
        queryKey: ['courier', id],
        queryFn: () => api.couriers.getById(id!),
        enabled: !!id
    });

    const { data: userProfile, isLoading: userLoading } = useQuery({
        queryKey: ['user', courier?.userId],
        queryFn: () => api.users.getById(courier!.userId),
        enabled: !!courier?.userId
    });

    const { data: shipments = [], isLoading: shipmentsLoading } = useQuery<any[]>({
        queryKey: ['shipments', 'courier', id],
        queryFn: () => api.shipments.getByCourierId(id!),
        enabled: !!id
    });

    const { data: settlements = [], isLoading: settlementsLoading } = useQuery<any[]>({
        queryKey: ['settlements', 'courier', id],
        queryFn: () => api.settlements.getByCourierId(id!),
        enabled: !!id
    });

    const isLoading = courierLoading || userLoading || shipmentsLoading || settlementsLoading;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">جاري تحميل بيانات المندوب...</p>
            </div>
        );
    }

    if (!courier) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <p className="text-muted-foreground mb-4">المندوب غير موجود</p>
                <Button onClick={() => navigate('/couriers')}>العودة للمناديب</Button>
            </div>
        );
    }

    const stats = {
        total: shipments.length,
        delivered: shipments.filter(s => s.status === 'delivered').length,
        returned: shipments.filter(s => s.status === 'returned').length,
        cancelled: shipments.filter(s => s.status === 'cancelled').length,
        pending: shipments.filter(s => ['assigned', 'out_for_delivery'].includes(s.status)).length,
        successRate: shipments.length > 0 ? Math.round((shipments.filter(s => s.status === 'delivered').length / shipments.length) * 100) : 0,
        
        // Financials
        cashReady: shipments.filter(s => s.status === 'delivered' && s.paymentType === 'COD' && !s.codCollected).reduce((sum, s) => sum + s.price + (s.shippingFee || 0), 0),
        goodsInTransit: shipments.filter(s => ['assigned', 'out_for_delivery'].includes(s.status)).reduce((sum, s) => sum + s.price + (s.shippingFee || 0), 0),
    };

    const handleDelete = async () => {
        try {
            const w = await api.users.workCounts(courier.userId);
            const total = w.created + w.asSeller + w.asCourier + w.settled;
            if (total > 0) {
                toast.error(`مش هينفع أحذف ${courier.name}: عليه ${w.created + w.asSeller + w.asCourier} شحنة و${w.settled} تسوية. وقفه بدل ما تمسحه.`);
                return;
            }
            await api.users.delete(courier.userId);
            queryClient.invalidateQueries({ queryKey: ['couriers'] });
            toast.success('اتحذف حساب المندوب، والشغل القديم فضل مسجل');
            navigate('/couriers');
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
                    <Button variant="ghost" size="icon" onClick={() => navigate('/couriers')} className="rounded-full">
                        <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
                    </Button>
                    <div>
                        <h2 className="text-2xl font-bold">{courier.name}</h2>
                        <p className="text-muted-foreground text-sm flex items-center gap-1">
                            <Truck className="w-3 h-3" /> {t[courier.status]} • {courier.zone}
                        </p>
                    </div>
                </div>
                <Button variant="destructive" size="sm" onClick={() => setIsDeleteDialogOpen(true)} className="rounded-xl">
                    <Trash2 className="w-4 h-4 me-2" /> حذف المندوب
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Information Card */}
                <CourierInfoCard courier={courier} userProfile={userProfile} />

                {/* Statistics Cards */}
                <CourierStatsSection stats={stats} />
            </div>

            <CourierActivityCards shipments={shipments} settlements={settlements} courierId={id} />
            
            <ConfirmDialog 
                open={isDeleteDialogOpen} 
                onOpenChange={setIsDeleteDialogOpen} 
                title="حذف المندوب نهائياً؟" 
                description={`هل أنت متأكد من رغبتك في حذف المندوب "${courier.name}"؟ سيتم حذف حساب الدخول الخاص به وإلغاء تعيينه من كافة الشحنات. لا يمكن التراجع عن هذا الإجراء.`}
                onConfirm={handleDelete}
            />
        </motion.div>
    );
};

export default CourierProfilePage;
