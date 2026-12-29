import React, { useState, useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { adminService } from '@/services/adminService';
import { EmptyState } from '@/components/shared/EmptyState';
import { Plus, Search, Store, Grid3X3, List, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AddSellerDialog from '@/features/sellers/components/AddSellerDialog';
import SellersTable from '@/features/sellers/components/SellersTable';
import SellerGrid from '@/features/sellers/components/SellerGrid';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const SellersPage: React.FC = () => {
  const { t } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Queries
  const { data: sellers = [], isLoading: sellerLoading } = useQuery<any[]>({ queryKey: ['sellers'], queryFn: () => api.sellers.getAll() });
  const { data: shipments = [], isLoading: shipLoading } = useQuery<any[]>({ queryKey: ['shipments'], queryFn: () => api.shipments.getAll() });
  const { data: dues = {} } = useQuery<Record<string, { earned: number; paid: number; due: number }>>({ queryKey: ['merchant-due'], queryFn: () => api.sellers.dues() });

  const isLoading = sellerLoading || shipLoading;

  const filtered = sellers.filter(s => !search || s.storeName.toLowerCase().includes(search.toLowerCase()) || s.phone.includes(search));

  const [form, setForm] = useState({ storeName: '', phone: '', email: '', password: '', address: '' });
  const updateForm = (k: string, v: string | number) => setForm(prev => ({ ...prev, [k]: v }));

  const handleCreate = async () => {
    if (!form.storeName || !form.phone || !form.email || !form.password) {
      toast.error('يرجى ملء كافة الحقول المطلوبة');
      return;
    }

    setIsCreating(true);
    try {
      await adminService.createUser({
        email: form.email,
        password: form.password,
        name: form.storeName,
        role: 'seller',
        phone: form.phone,
        storeName: form.storeName,
        address: form.address
      });

      toast.success(`${t.sellerCreated || 'تم إضافة المتجر'}: ${form.storeName}`);
      queryClient.invalidateQueries({ queryKey: ['sellers'] });
      setForm({ storeName: '', phone: '', email: '', password: '', address: '' });
      setModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || 'حدث خطأ أثناء إنشاء الحساب');
    } finally {
      setIsCreating(false);
    }
  };

  const getSellerStats = (sellerId: string) => {
    const cs = shipments.filter(s => s.sellerId === sellerId);
    const deliveredCount = cs.filter(s => s.status === 'delivered').length;
    const returnedCount = cs.filter(s => s.status === 'returned').length;
    
    // Calculate Net Pending Amount: (Delivered Price) - (Return Shipping Fees)
    const pendingSettlementShipments = cs.filter(s => !s.sellerSettled);
    const deliveredValue = pendingSettlementShipments
      .filter(s => s.status === 'delivered')
      .reduce((sum, s) => sum + s.price, 0);
    
    const returnFeesValue = pendingSettlementShipments
      .filter(s => s.status === 'returned')
      .reduce((sum, s) => sum + (s.shippingFee || 0), 0);

    const pendingAmount = deliveredValue - returnFeesValue;

    const goodsInTransit = cs.filter(s => ['assigned', 'out_for_delivery', 'pending'].includes(s.status));
    const goodsInTransitValue = goodsInTransit.reduce((sum, s) => sum + s.price, 0);

    return { 
      total: cs.length, 
      deliveredCount, 
      returnedCount,
      deliveredValue,
      returnFeesValue,
      pendingAmount, 
      goodsInTransitValue 
    };
  };

  return (
    <div className="space-y-4 animate-fade-in relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-20 min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{t.sellers || 'المتاجر'} ({sellers.length})</h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className={`rounded-xl ${viewMode === 'grid' ? 'bg-muted' : ''}`} onClick={() => setViewMode('grid')}>
            <Grid3X3 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className={`rounded-xl ${viewMode === 'table' ? 'bg-muted' : ''}`} onClick={() => setViewMode('table')}>
            <List className="w-4 h-4" />
          </Button>
          <Button onClick={() => setModalOpen(true)} className="rounded-xl">
            <Plus className="w-4 h-4 me-2" /> {t.addSeller || 'إضافة متجر'}
          </Button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder={t.search} value={search} onChange={e => setSearch(e.target.value)} className="ps-9 rounded-xl" />
      </div>

      {filtered.length === 0 && !isLoading ? (
        <EmptyState icon={<Store className="w-8 h-8 text-muted-foreground" />} title="لا توجد متاجر" actionLabel={t.addSeller || 'إضافة متجر'} onAction={() => setModalOpen(true)} />
      ) : viewMode === 'grid' ? (
        <SellerGrid sellers={filtered} dues={dues} getStats={getSellerStats} />
      ) : (
        <SellersTable sellers={filtered} getStats={getSellerStats} />
      )}

      <AddSellerDialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        form={form}
        onChange={updateForm}
        onCreate={handleCreate}
        isCreating={isCreating}
        showPassword={showPassword}
        onTogglePassword={() => setShowPassword(!showPassword)}
        t={t}
      />
    </div>
  );
};

export default SellersPage;
