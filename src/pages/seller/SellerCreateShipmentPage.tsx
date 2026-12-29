import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Save, Package, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import SellerShipmentCustomerFields from '@/features/seller/components/SellerShipmentCustomerFields';
import SellerShipmentMoneyFields from '@/features/seller/components/SellerShipmentMoneyFields';

const SellerCreateShipmentPage = () => {
  const { user, sellerProfile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    address: '',
    city: '',
    governorate: '',
    price: '',
    shippingFee: '50', // Default fee
    notes: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sellerProfile?.id) {
      toast.error('لم يتم العثور على حساب المتجر. يرجى تسجيل الخروج والوصول مرة أخرى.');
      return;
    }

    if (!formData.customerName || !formData.customerPhone || !formData.address || !formData.city || !formData.governorate || !formData.price || !formData.shippingFee) {
      toast.error('يرجى تعبئة جميع الحقول المطلوبة');
      return;
    }

    setLoading(true);
    
    try {
      const trackingId = await api.shipments.nextTrackingId();
      
      const newShipmentData = {
        trackingId,
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        address: formData.address,
        city: formData.city,
        governorate: formData.governorate,
        price: parseFloat(formData.price),
        shippingFee: parseFloat(formData.shippingFee) || 0,
        paymentType: "COD",
        status: "pending",
        courierId: null,
        sellerId: sellerProfile.id,
        createdBy: user?.id,
        notes: formData.notes,
      };

      const created = await api.shipments.create(newShipmentData);
      
      // Add initial event
      const trimmedNotes = formData.notes.trim();
      await api.shipments.addEvent({
        shipmentId: created.id,
        status: 'pending',
        actor: user?.id || null,
        actorRole: 'seller',
        notes: trimmedNotes
          ? `تم إنشاء الشحنة وجاري انتظار المندوب — ملاحظة المتجر: ${trimmedNotes}`
          : 'تم إنشاء الشحنة وجاري انتظار المندوب'
      });

      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['seller_shipments'] });
      queryClient.invalidateQueries({ queryKey: ['shipments'] });

      toast.success('تم إنشاء الشحنة بنجاح');
      navigate('/seller/shipments');
    } catch (error: any) {
      console.error('Error creating shipment:', error);
      toast.error('حدث خطأ أثناء إنشاء الشحنة: ' + (error.message || 'خطأ غير معروف'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6" dir="rtl">
      <div className="flex items-center justify-between flex-row-reverse">
        <h1 className="text-2xl font-black text-right">إضافة شحنة جديدة 📦</h1>
        <Button variant="ghost" onClick={() => navigate('/seller/shipments')} className="rounded-xl gap-2 hover:bg-muted/50">
          إلغاء
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      <Card className="border-none shadow-premium overflow-hidden rounded-[32px]">
        <form onSubmit={handleSubmit}>
          <CardHeader className="bg-primary/5 border-b border-primary/10 p-8">
            <CardTitle className="text-lg font-bold flex items-center gap-3 justify-end flex-row-reverse">
              <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-white">
                <Package className="w-5 h-5" />
              </div>
              بيانات العميل والشحنة
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <SellerShipmentCustomerFields formData={formData} onChange={handleChange} />

            <SellerShipmentMoneyFields formData={formData} onChange={handleChange} />
          </CardContent>
          <CardFooter className="bg-muted/30 p-8 border-t flex justify-end">
            <Button type="submit" disabled={loading} className="w-full sm:w-auto h-14 px-10 rounded-2xl text-lg font-black shadow-xl shadow-primary/20 gap-3 group">
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري تسجيل الشحنة...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  حفظ وتأكيد الشحنة
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default SellerCreateShipmentPage;
