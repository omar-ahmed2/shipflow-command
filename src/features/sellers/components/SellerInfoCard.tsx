import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Phone, MapPin, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/utils/formatters';

interface SellerInfoCardProps {
  seller: any;
  userProfile: any;
}

/** بطاقة بيانات المتجر في صفحة المتجر */
const SellerInfoCard: React.FC<SellerInfoCardProps> = ({ seller, userProfile }) => {
  const { t, lang } = useTheme();

  return (
  <Card className="lg:col-span-1 border-none shadow-sm bg-card/50 backdrop-blur">
      <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
               بيانات المتجر
          </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Phone className="w-4 h-4" />
              </div>
              <div>
                  <p className="text-xs text-muted-foreground">{t.phone}</p>
                  <p className="font-mono-nums font-semibold">{seller.phone}</p>
              </div>
          </div>
          <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <MapPin className="w-4 h-4" />
              </div>
              <div>
                  <p className="text-xs text-muted-foreground">{t.address}</p>
                  <p className="font-semibold text-sm">{seller.address || '—'}</p>
              </div>
          </div>
          <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Calendar className="w-4 h-4" />
              </div>
              <div>
                  <p className="text-xs text-muted-foreground">{t.joinDate}</p>
                  <p className="font-mono-nums font-semibold">{formatDateTime(seller.joinDate, lang)}</p>
              </div>
          </div>
          {userProfile && (
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                      <p className="text-xs text-muted-foreground">البريد الإلكتروني</p>
                      <p className="font-semibold text-sm">{userProfile.email}</p>
                  </div>
              </div>
          )}
      </CardContent>
  </Card>
  );
};

export default SellerInfoCard;
