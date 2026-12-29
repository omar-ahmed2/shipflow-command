import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Store, Loader2, CheckCircle, Receipt } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cardVariants } from '@/animations/variants';
import { formatCurrency } from '@/utils/formatters';

interface SellerSettlementCardsProps {
  rows: any[];
  isSettling: string | null;
  onSettle: (row: any) => void;
  /** الباقي لكل تاجر بعد اللي اتدفع، من view في الداتابيز */
  dues: Record<string, { due: number }>;
}

/** كروت المتاجر في تاب التسويات: المستحق لكل تاجر وزرار التسوية */
const SellerSettlementCards: React.FC<SellerSettlementCardsProps> = ({ rows, isSettling, onSettle, dues }) => {
  const navigate = useNavigate();

  return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {rows.map(s => (
                          <motion.div key={s.id} variants={cardVariants} initial="initial" animate="animate">
                              <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow group">
                                  <div className="h-2 bg-emerald-500/20 group-hover:bg-emerald-500/40 transition-colors" />
                                  <CardHeader className="pb-3">
                                      <div className="flex justify-between items-start">
                                          <div onClick={() => navigate(`/sellers/${s.id}`)} className="cursor-pointer hover:underline text-start">
                                              <CardTitle className="text-lg">{s.storeName}</CardTitle>
                                              <p className="text-xs text-muted-foreground">{s.phone} • {s.address || '—'}</p>
                                          </div>
                                          <div className="p-2 bg-emerald-500/10 rounded-full flex-shrink-0">
                                              <Store className="w-5 h-5 text-emerald-600" />
                                          </div>
                                      </div>
                                  </CardHeader>
                                  <CardContent className="space-y-4">
                                      <div className={`flex justify-between items-center p-3 rounded-xl border ${s.pendingAmount >= 0 ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-destructive/5 border-destructive/10'}`}>
                                          <div className="flex items-center gap-2">
                                              <Receipt className={`w-4 h-4 ${s.pendingAmount >= 0 ? 'text-emerald-600' : 'text-destructive'}`} />
                                              <span className={`text-xs font-bold uppercase ${s.pendingAmount >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                                                  {s.pendingAmount >= 0 ? 'فلوس شحنات لسه ما اتسوّتش' : 'عليه من شحنات لسه ما اتسوّتش'}
                                              </span>
                                          </div>
                                          <span className={`text-xl font-black font-mono-nums ${s.pendingAmount >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                                              {formatCurrency(Math.abs(s.pendingAmount))}
                                          </span>
                                      </div>
                                    
                                      <div className="flex justify-between items-center text-xs px-1">
                                          <span className={(() => { const d = dues[s.id]?.due ?? 0; return d > 0 ? 'text-emerald-600' : d < 0 ? 'text-rose-500' : 'text-muted-foreground'; })()}>
                                              {(() => { const d = dues[s.id]?.due ?? 0; return d > 0 ? 'الباقي ليه بعد اللي اتدفع' : d < 0 ? 'الباقي عليه بعد اللي اتدفع' : 'متسدد بالكامل'; })()}
                                          </span>
                                          <span className="font-mono-nums font-bold">{formatCurrency(Math.abs(dues[s.id]?.due ?? 0))} ج</span>
                                      </div>

                                      <div className="text-center p-2 rounded-lg bg-muted/30">
                                          <p className="text-xs text-muted-foreground mb-1">قيمة شحنات لسه في الطريق</p>
                                          <p className="font-bold font-mono-nums text-sm">{formatCurrency(s.transitValue)} ج.م</p>
                                      </div>

                                      <Button 
                                          variant={s.pendingAmount >= 0 ? "secondary" : "destructive"}
                                          onClick={() => onSettle(s)}
                                          disabled={(s.pendingAmount === 0 && s.pendingSettlements.length === 0) || isSettling === s.id}
                                          className={`w-full rounded-xl gap-2 font-bold ${s.pendingAmount >= 0 ? 'bg-emerald-600 text-white hover:bg-emerald-700' : ''}`}
                                      >
                                          {isSettling === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                          {s.pendingAmount >= 0 ? 'تسوية الأرباح للتاجر' : 'تحصيل اللي عليه'}
                                      </Button>
                                  </CardContent>
                              </Card>
                          </motion.div>
                      ))}
                  </div>
  );
};

export default SellerSettlementCards;
