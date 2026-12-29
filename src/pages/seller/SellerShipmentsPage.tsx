import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Shipment } from '@/domain/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Search, Filter, Printer, X, Package, Loader2, Info, CheckCircle, Eye, MessageSquarePlus } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { FinanceBadge } from '@/components/shared/FinanceBadge';
import SellerShipmentLabelDialog from '@/features/seller/components/SellerShipmentLabelDialog';
import SellerShipmentDetailDialog, { SELLER_STATUS_LABELS } from '@/features/seller/components/SellerShipmentDetailDialog';
import SellerShipmentsTable from '@/features/seller/components/SellerShipmentsTable';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { toast } from 'sonner';

const ACTOR_ROLE_LABELS: Record<string, string> = {
  admin: 'الشركة / الإدارة',
  courier: 'المندوب',
  seller: 'المتجر',
};

const SellerShipmentsPage = () => {
  const { user, sellerProfile } = useAuth();
  const { t, lang } = useTheme();
  const queryClient = useQueryClient();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [printShipment, setPrintShipment] = useState<Shipment | null>(null);
  const [detailShipment, setDetailShipment] = useState<Shipment | null>(null);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  const { data: detailEvents = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['seller_shipment_events', detailShipment?.id],
    queryFn: () => detailShipment?.id ? api.shipments.getEvents(detailShipment.id) : Promise.resolve([]),
    enabled: !!detailShipment?.id
  });

  const handleAddSellerNote = async () => {
    const trimmed = newNote.trim();
    if (!detailShipment || !trimmed) return;
    setIsAddingNote(true);
    try {
      await api.shipments.addEvent({
        shipmentId: detailShipment.id,
        status: detailShipment.status,
        actor: user?.id || null,
        actorRole: 'seller',
        notes: trimmed,
      });
      await api.notifications.create({
        targetRole: 'admin',
        type: 'info',
        title: `ملاحظة جديدة من المتجر (#${detailShipment.trackingId})`,
        message: trimmed,
        link: `/shipments/${detailShipment.id}`,
      });
      toast.success('تمت إضافة الملاحظة بنجاح');
      setNewNote('');
      queryClient.invalidateQueries({ queryKey: ['seller_shipment_events', detailShipment.id] });
    } catch (err: any) {
      toast.error(err.message || 'حدث خطأ أثناء إضافة الملاحظة');
    } finally {
      setIsAddingNote(false);
    }
  };

  const { data: shipments = [], isLoading } = useQuery({
    queryKey: ['seller_shipments', sellerProfile?.id],
    queryFn: () => sellerProfile?.id ? api.shipments.getBySellerId(sellerProfile.id) : Promise.resolve([]),
    enabled: !!sellerProfile?.id
  });

  const filtered = shipments.filter(s => {
    const matchesSearch = s.trackingId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.customerPhone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handlePrint = () => window.print();

  if (isLoading) {
    return (
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">جاري تحميل الشحنات...</p>
        </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #seller-print-section, #seller-print-section * { visibility: visible; }
          #seller-print-section {
            position: fixed; left: 0; top: 0; width: 100%; height: 100%;
            background: white; z-index: 9999; display: flex; align-items: center; justify-content: center;
          }
          @page { margin: 0; }
        }
      `}</style>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-right">
        <h1 className="text-2xl font-black tracking-tight">{t.shipments || 'الشحنات'} <span className="text-sm font-medium text-muted-foreground">({filtered.length})</span></h1>
        <div className="flex gap-2">
            <Badge variant="outline" className="px-3 py-1 flex gap-1 items-center">
                <Info className="w-3 h-3 text-primary" />
                آخر الشحنات المضافة تظهر بالأعلى
            </Badge>
        </div>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-muted/20 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="البحث برقم التتبع، اسم العميل، أو الهاتف..." 
              className="w-full pl-4 pr-10 py-2.5 bg-background border border-muted/30 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative min-w-[200px]">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <select 
              className="w-full pl-4 pr-10 py-2.5 bg-background border border-muted/30 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none text-sm font-bold"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">جميع الحالات</option>
              {Object.entries(SELLER_STATUS_LABELS).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>
        <CardContent className="p-0">
          <SellerShipmentsTable
            shipments={filtered}
            lang={lang}
            onDetails={(s) => { setNewNote(''); setDetailShipment(s); }}
            onPrint={setPrintShipment}
          />
        </CardContent>
      </Card>

      {detailShipment && (
        <SellerShipmentDetailDialog
          shipment={detailShipment}
          events={detailEvents}
          eventsLoading={eventsLoading}
          newNote={newNote}
          isAddingNote={isAddingNote}
          lang={lang}
          onNoteChange={setNewNote}
          onAddNote={handleAddSellerNote}
          onClose={() => setDetailShipment(null)}
        />
      )}

      {printShipment && (
        <SellerShipmentLabelDialog
          shipment={printShipment}
          sellerProfile={sellerProfile}
          onClose={() => setPrintShipment(null)}
          onPrint={handlePrint}
        />
      )}
    </div>
  );
};

export default SellerShipmentsPage;
