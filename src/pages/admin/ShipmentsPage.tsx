import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import TablePagination from '@/components/shared/TablePagination';
import ShipmentFilters from '@/features/shipments/components/ShipmentFilters';
import ShipmentsTable from '@/features/shipments/components/ShipmentsTable';
import ShipmentsBulkActions from '@/features/shipments/components/ShipmentsBulkActions';
import { useShipmentsData } from '@/features/shipments/hooks/useShipmentsData';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { pageVariants } from '@/animations/variants';

const STATUSES: string[] = ['pending', 'assigned', 'out_for_delivery', 'delivered', 'returned', 'cancelled'];
const ShipmentsPage: React.FC = () => {
  const { t, lang } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [courierFilter, setCourierFilter] = useState<string>('all');
  const [sellerFilter, setSellerFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkConfirm, setBulkConfirm] = useState(false);

  const { shipments, couriers, sellers, isLoading } = useShipmentsData();

  const filtered = useMemo(() => {
    return shipments
      .filter(s => {
        if (search && !s.trackingId.toLowerCase().includes(search.toLowerCase()) &&
          !s.customerPhone.includes(search) && !s.customerName.toLowerCase().includes(search.toLowerCase())) return false;
        if (statusFilter !== 'all' && s.status !== statusFilter) return false;
        if (courierFilter !== 'all' && s.courierId !== courierFilter) return false;
        if (sellerFilter === '__admin__' && s.sellerId) return false;
        if (sellerFilter !== 'all' && sellerFilter !== '__admin__' && s.sellerId !== sellerFilter) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [shipments, search, statusFilter, courierFilter, sellerFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);


  const getCourierName = (id: string | null) => {
    if (!id) return '—';
    const c = couriers.find(c => c.id === id);
    return c?.name || '—';
  };

  const getSellerName = (id?: string | null) => {
    if (!id) return 'الشركة (الأدمن)';
    const s = sellers.find(x => x.id === id);
    return s?.storeName || 'متجر غير معروف';
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const target = shipments.find((s: any) => s.id === deleteId);
    if (target && isLocked(target)) {
      setDeleteId(null);
      toast.error('مش هينفع تمسح الشحنة دي: الكاش بتاعها اتحصّل أو اتعملت عليها تسوية.');
      return;
    }
    try {
      await api.shipments.delete(deleteId);
      toast.success('اتمسحت الشحنة');
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
    } catch (err) {
      toast.error('حدث خطأ أثناء الحذف');
    }
    setDeleteId(null);
  };

  // الشحنة اللي كاشها اتحصّل أو اتسوّت معاها تسوية مينفعش تتمسح:
  // الفلوس كانت هتتحرك في الداتابيز من غير أي أثر (الكاش يختفي وحصة المندوب تفضل مصروف).
  const isLocked = (s: any) => !!(s?.codCollected || s?.sellerSettled || s?.courierCollected);

  const handleBulkDelete = async () => {
    setBulkConfirm(false);
    const chosen = shipments.filter((s: any) => selected.has(s.id));
    const locked = chosen.filter(isLocked);
    if (locked.length > 0) {
      toast.error(`مش هينفع أمسح ${locked.length} شحنة: الكاش بتاعها اتحصّل أو اتعملت عليها تسوية. امسحها من التسويات الأول أو سيبها زي ما هي.`);
      return;
    }
    try {
      await Promise.all(chosen.map((s: any) => api.shipments.delete(s.id)));
      setSelected(new Set());
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      toast.success(`اتمسح ${chosen.length} شحنة`);
    } catch (err) {
      toast.error('حدث خطأ أثناء الحذف');
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const toggleAll = () => {
    if (selected.size === paged.length) setSelected(new Set());
    else setSelected(new Set(paged.map(s => s.id)));
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{t.shipments} ({filtered.length})</h2>
        <Button onClick={() => navigate('/shipments/create')} className="rounded-xl">
          <Plus className="w-4 h-4 me-2" /> {t.newShipment}
        </Button>
      </div>

      <ShipmentFilters
        search={search}
        status={statusFilter}
        courier={courierFilter}
        seller={sellerFilter}
        couriers={couriers}
        sellers={sellers}
        onChange={(patch) => {
          if (patch.search !== undefined) setSearch(patch.search);
          if (patch.status !== undefined) setStatusFilter(patch.status);
          if (patch.courier !== undefined) setCourierFilter(patch.courier);
          if (patch.seller !== undefined) setSellerFilter(patch.seller);
          setPage(1);
        }}
        onClear={() => { setSearch(''); setStatusFilter('all'); setCourierFilter('all'); setSellerFilter('all'); }}
      />

      <ShipmentsTable
        rows={paged}
        total={shipments.length}
        isLoading={isLoading}
        selected={selected}
        lang={lang}
        sellerName={getSellerName}
        courierName={getCourierName}
        onToggleAll={toggleAll}
        onToggle={toggleSelect}
        onCreate={() => navigate('/shipments/create')}
        onDelete={setDeleteId}
      />

        <TablePagination
          page={safePage}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          itemLabel="شحنة"
        />

      <ShipmentsBulkActions
        count={selected.size}
        deleteId={deleteId}
        bulkConfirm={bulkConfirm}
        onDeleteOpenChange={() => setDeleteId(null)}
        onBulkOpenChange={setBulkConfirm}
        onAskBulk={() => setBulkConfirm(true)}
        onConfirmDelete={handleDelete}
        onConfirmBulk={handleBulkDelete}
      />
    </motion.div>
  );
};

export default ShipmentsPage;
