import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { Clock, Wallet, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDateTime } from '@/utils/formatters';

interface CourierActivityCardsProps {
  shipments: any[];
  settlements: any[];
  courierId?: string;
}

/** أحدث الشحنات وسجل التسويات في صفحة المندوب */
const CourierActivityCards: React.FC<CourierActivityCardsProps> = ({ shipments, settlements, courierId }) => {
  const { t, lang } = useTheme();
  const navigate = useNavigate();

  return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  {/* Recent Shipments */}
  <Card className="border-none shadow-sm overflow-hidden bg-card/50">
      <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" /> {t.latestShipments}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => navigate('/shipments', { state: { courierId } })}>عرض الكل</Button>
      </CardHeader>
      <CardContent className="p-0">
          <div className="divide-y">
              {shipments.slice(0, 5).map(s => (
                  <div key={s.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                      <div className="flex gap-3 items-center">
                          <div className={`w-2 h-2 rounded-full ${s.status === 'delivered' ? 'bg-success' : 'bg-primary'}`} />
                          <div>
                              <p className="font-semibold text-sm">{s.customerName}</p>
                              <p className="text-xs text-muted-foreground font-mono-nums">{s.trackingId}</p>
                          </div>
                      </div>
                      <div className="text-end">
                          <p className="font-bold text-sm font-mono-nums">{formatCurrency(s.price + (s.shippingFee || 0))} ج</p>
                          <button 
                              onClick={() => navigate(`/shipments/${s.id}`)}
                              className="text-xs text-primary hover:underline flex items-center gap-0.5"
                          >
                              <ExternalLink className="w-3 h-3" /> التفاصيل
                          </button>
                      </div>
                  </div>
              ))}
              {shipments.length === 0 && <p className="p-8 text-center text-muted-foreground text-sm">{t.noShipments}</p>}
          </div>
      </CardContent>
  </Card>

  {/* Settlement History */}
  <Card className="border-none shadow-sm overflow-hidden bg-card/50">
      <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
               <Wallet className="w-5 h-5 text-emerald-500" /> {t.historyTransactions}
          </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
           <div className="divide-y">
              {settlements.slice(0, 5).map(s => (
                  <div key={s.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                      <div>
                          <p className="font-bold text-emerald-600 font-mono-nums">+ {formatCurrency(s.amount)} ج</p>
                          <p className="text-xs text-muted-foreground">تسوية {s.shipmentCount} شحنات</p>
                      </div>
                      <div className="text-end">
                          <p className="text-xs font-mono-nums">{formatDateTime(s.date, lang)}</p>
                          <p className="text-xs text-muted-foreground">بواسطة: {s.adminName}</p>
                      </div>
                  </div>
              ))}
              {settlements.length === 0 && <p className="p-8 text-center text-muted-foreground text-sm">{t.noHistory}</p>}
          </div>
      </CardContent>
  </Card>
              </div>
  );
};

export default CourierActivityCards;
