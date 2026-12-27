import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FinanceBadge } from '@/components/shared/FinanceBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Plus, Search, X, Trash2, Eye, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { motion } from 'framer-motion';
import { pageVariants } from '@/animations/variants';

const STATUSES: string[] = ['pending', 'assigned', 'out_for_delivery', 'delivered', 'returned', 'cancelled'];
const PAGE_SIZE_OPTIONS = [15, 25, 50, 100];

const getPageNumbers = (current: number, total: number): (number | 'ellipsis')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
};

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

  // Queries
  const { data: shipments = [], isLoading: shipLoading } = useQuery<any[]>({
    queryKey: ['shipments'],
    queryFn: () => api.shipments.getAll(),
    refetchOnMount: 'always',
  });

  const { data: couriers = [], isLoading: courierLoading } = useQuery<any[]>({
    queryKey: ['couriers'],
    queryFn: () => api.couriers.getAll()
  });

  const { data: sellers = [], isLoading: sellerLoading } = useQuery<any[]>({
    queryKey: ['sellers'],
    queryFn: () => api.sellers.getAll()
  });

  const isLoading = shipLoading || courierLoading || sellerLoading;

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

  const startItem = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, filtered.length);
  const pageNumbers = useMemo(() => getPageNumbers(safePage, totalPages), [safePage, totalPages]);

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

      {/* Filters */}
      <div className="admin-card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder={t.search} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="ps-9 rounded-xl" />
        </div>
        <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder={t.allStatuses} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.allStatuses}</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{t[s]}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={courierFilter} onValueChange={v => { setCourierFilter(v); setPage(1); }}>
          <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder={t.allCouriers} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.allCouriers}</SelectItem>
            {couriers.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sellerFilter} onValueChange={v => { setSellerFilter(v); setPage(1); }}>
          <SelectTrigger className="w-44 rounded-xl"><SelectValue placeholder="كل المصادر" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المصادر</SelectItem>
            <SelectItem value="__admin__">شحنات الشركة</SelectItem>
            {sellers.map(s => <SelectItem key={s.id} value={s.id}>{s.storeName}</SelectItem>)}
          </SelectContent>
        </Select>
        {(search || statusFilter !== 'all' || courierFilter !== 'all' || sellerFilter !== 'all') && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setStatusFilter('all'); setCourierFilter('all'); setSellerFilter('all'); }}>
            <X className="w-3 h-3 me-1" /> {t.clearFilters}
          </Button>
        )}
      </div>

      {/* Bulk Actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-xl border border-primary/20">
          <span className="text-sm font-medium">{selected.size} {t.selected}</span>
          <Button variant="destructive" size="sm" onClick={() => setBulkConfirm(true)}>
            <Trash2 className="w-3 h-3 me-1" /> {t.delete}
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="admin-card overflow-hidden min-h-[400px] relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : paged.length === 0 ? (
          <EmptyState title={t.noShipments} description={shipments.length === 0 ? t.startAddingShipments : t.noResults}
            actionLabel={shipments.length === 0 ? t.addFirstShipment : undefined}
            onAction={shipments.length === 0 ? () => navigate('/shipments/create') : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="p-3 w-10"><input type="checkbox" checked={selected.size === paged.length && paged.length > 0} onChange={toggleAll} className="rounded" /></th>
                  <th className="p-3 text-start font-medium">{t.tracking}</th>
                  <th className="p-3 text-start font-medium">المصدر / المتجر</th>
                  <th className="p-3 text-start font-medium">{t.customer}</th>
                  <th className="p-3 text-start font-medium">{t.phone}</th>
                  <th className="p-3 text-start font-medium">{t.city}</th>
                  <th className="p-3 text-start font-medium">{t.price}</th>
                  <th className="p-3 text-start font-medium">{t.payment}</th>
                  <th className="p-3 text-start font-medium">{t.status}</th>
                  <th className="p-3 text-start font-medium">{t.financeStatus}</th>
                  <th className="p-3 text-start font-medium">{t.courier}</th>
                  <th className="p-3 text-start font-medium">{t.date}</th>
                  <th className="p-3 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {paged.map(s => (
                  <tr key={s.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3"><input type="checkbox" checked={selected.has(s.id)} onChange={() => toggleSelect(s.id)} className="rounded" /></td>
                    <td className="p-3 font-mono-nums text-xs">{s.trackingId}</td>
                    <td className="p-3 text-xs font-semibold">
                      {s.sellerId ? (
                        <button 
                          onClick={() => navigate(`/sellers/${s.sellerId}`)}
                          className="text-primary hover:underline"
                        >
                          {getSellerName(s.sellerId)}
                        </button>
                      ) : (
                        <span className="text-muted-foreground">{getSellerName(s.sellerId)}</span>
                      )}
                    </td>
                    <td className="p-3">{s.customerName}</td>
                    <td className="p-3 font-mono-nums text-xs">{s.customerPhone}</td>
                    <td className="p-3">{s.city}</td>
                    <td className="p-3 font-mono-nums">{formatCurrency(s.price + (s.shippingFee || 0))} {t.egp}</td>
                    <td className="p-3 text-xs">{s.paymentType === 'COD' ? t.cod : t.paid}</td>
                    <td className="p-3"><StatusBadge status={s.status} /></td>
                    <td className="p-3"><FinanceBadge shipment={s} /></td>
                    <td className="p-3">
                      {s.courierId ? (
                        <button 
                          onClick={() => navigate(`/couriers/${s.courierId}`)}
                          className="hover:text-primary hover:underline transition-colors"
                        >
                          {getCourierName(s.courierId)}
                        </button>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">{formatDate(s.createdAt, lang)}</td>
                    <td className="p-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7">⋮</Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/shipments/${s.id}`)}><Eye className="w-3 h-3 me-2" /> {t.view}</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setDeleteId(s.id)} className="text-destructive"><Trash2 className="w-3 h-3 me-2" /> {t.delete}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t bg-muted/10">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>
                عرض <span className="font-bold text-foreground font-mono-nums">{startItem}–{endItem}</span> من أصل{' '}
                <span className="font-bold text-foreground font-mono-nums">{filtered.length}</span> شحنة
              </span>
              <Select
                value={String(pageSize)}
                onValueChange={(val) => {
                  setPageSize(Number(val));
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 w-[90px] rounded-lg text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size} / صفحة
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-8 h-8 p-0 rounded-lg"
                  disabled={safePage === 1}
                  onClick={() => setPage(1)}
                  title="الصفحة الأولى"
                >
                  <ChevronsRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-8 h-8 p-0 rounded-lg"
                  disabled={safePage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  title="السابق"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>

                {pageNumbers.map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-muted-foreground select-none">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={item}
                      variant={safePage === item ? 'default' : 'ghost'}
                      size="sm"
                      className="min-w-8 h-8 px-2 rounded-lg font-mono-nums text-xs"
                      onClick={() => setPage(item)}
                    >
                      {item}
                    </Button>
                  )
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  className="w-8 h-8 p-0 rounded-lg"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  title="التالي"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-8 h-8 p-0 rounded-lg"
                  disabled={safePage === totalPages}
                  onClick={() => setPage(totalPages)}
                  title="الصفحة الأخيرة"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title={t.confirmDelete} description={t.deleteWarning} onConfirm={handleDelete} />
      <ConfirmDialog
        open={bulkConfirm}
        onOpenChange={setBulkConfirm}
        title={`حذف ${selected.size} شحنة`}
        description="الحذف نهائي ومفيش رجوع فيه. الشحنات اللي كاشها اتحصّل أو اتعملت عليها تسوية مش هتتمسح."
        onConfirm={handleBulkDelete}
      />
    </motion.div>
  );
};

export default ShipmentsPage;
