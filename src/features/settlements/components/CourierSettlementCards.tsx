import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { motion } from 'framer-motion';
import { Truck, Wallet, CheckCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cardVariants } from '@/animations/variants';
import { formatCurrency } from '@/utils/formatters';
import { money } from '@/lib/money';

interface CourierSettlementCardsProps {
  rows: any[];
  isSettling: string | null;
  onSettle: (row: any) => void;
}

/** كروت المناديب في تاب التحصيلات: كاشه معاه، واللي في الطريق، وزرار التأكيد */
const CourierSettlementCards: React.FC<CourierSettlementCardsProps> = ({ rows, isSettling, onSettle }) => {
  const { t } = useTheme();
  const navigate = useNavigate();

  return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {rows.map(c => (
                          <motion.div key={c.id} variants={cardVariants} initial="initial" animate="animate">
                              <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow group">
                                  <div className="h-2 bg-primary/20 group-hover:bg-primary/40 transition-colors" />
                                  <CardHeader className="pb-3">
                                      <div className="flex justify-between items-start">
                                          <div onClick={() => navigate(`/couriers/${c.id}`)} className="cursor-pointer hover:underline text-start">
                                              <CardTitle className="text-lg">{c.name}</CardTitle>
                                              <p className="text-xs text-muted-foreground">{c.phone} • {c.zone}</p>
                                          </div>
                                          <div className="p-2 bg-primary/10 rounded-full flex-shrink-0">
                                              <Truck className="w-5 h-5 text-primary" />
                                          </div>
                                      </div>
                                  </CardHeader>
                                  <CardContent className="space-y-4">
                                      <div className="flex justify-between items-center p-3 bg-orange-500/5 rounded-xl border border-orange-500/10">
                                          <div className="flex items-center gap-2">
                                              <Wallet className="w-4 h-4 text-orange-600" />
                                              <span className="text-xs font-bold text-orange-600 uppercase">{money.custodyOutstanding.label}</span>
                                          </div>
                                          <span className="text-xl font-black font-mono-nums text-orange-600">
                                              {formatCurrency(c.pendingAmount)}
                                          </span>
                                      </div>
                                    
                                      <div className="grid grid-cols-2 gap-3">
                                          <div className="text-center p-2 rounded-lg bg-muted/30">
                                              <p className="text-xs text-muted-foreground mb-1">كاش شحنات لسه في الطريق معاه</p>
                                              <p className="font-bold font-mono-nums text-sm">{formatCurrency(c.transitAmount)}</p>
                                          </div>
                                          <div className="text-center p-2 rounded-lg bg-muted/30">
                                              <p className="text-xs text-muted-foreground mb-1">المجموع معاه (الاتنين اللي فوق)</p>
                                              <p className="font-bold font-mono-nums text-sm">{formatCurrency(c.totalCustody)}</p>
                                          </div>
                                      </div>

                                      <Button 
                                          onClick={() => onSettle(c)}
                                          disabled={c.pendingAmount === 0 || isSettling === c.id}
                                          className="w-full rounded-xl gap-2 font-bold"
                                      >
                                          {isSettling === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                          {t.confirmCollection}
                                      </Button>
                                  </CardContent>
                              </Card>
                          </motion.div>
                      ))}
                  </div>
  );
};

export default CourierSettlementCards;
