import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ConnectionMonitor } from '@/components/ConnectionMonitor';
import SellerSidebar from '@/features/seller/components/SellerSidebar';
import {
  LayoutDashboard, Package, PlusCircle, Wallet,
  LogOut, Menu, Bell, ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { motion } from 'framer-motion';
import { badgePulse } from '@/animations/variants';

const SellerLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { t } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { data: allNotifications = [] } = useQuery({
    queryKey: ['notifications', user?.role, user?.id],
    queryFn: () => user ? api.notifications.getByUser(user.role, user.id) : Promise.resolve([]),
    enabled: !!user
  });

  const notifications = allNotifications.filter(n => !n.read);

  const readMutation = useMutation({
    mutationFn: (id: string) => api.notifications.update(id, { read: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  const menuItems = [
    { icon: LayoutDashboard, label: t.dashboard || "لوحة القيادة", path: '/seller' },
    { icon: Package, label: t.shipments || "الشحنات", path: '/seller/shipments' },
    { icon: PlusCircle, label: t.newShipment || "شحنة جديدة", path: '/seller/shipments/create' },
    { icon: Wallet, label: t.payments || "الماليات", path: '/seller/financials' },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-svh flex bg-background" dir="rtl">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <SellerSidebar
        open={sidebarOpen}
        user={user}
        menuItems={menuItems}
        onLogout={handleLogout}
      />

      {/* Main */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? 'md:ms-60' : 'md:ms-16'}`}>
        {/* Topbar */}
        <header className="h-16 border-b bg-card/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setSidebarOpen(!sidebarOpen)} className="text-muted-foreground hover:text-foreground">
              {sidebarOpen ? <ChevronLeft className="w-5 h-5 rotate-180" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu open={notifOpen} onOpenChange={setNotifOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl relative">
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <motion.span {...badgePulse}
                      className="absolute -top-0.5 -end-0.5 w-4 h-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center font-bold">
                      {notifications.length}
                    </motion.span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-80 rounded-[20px] shadow-2xl p-2 border-none">
                <div className="p-3 font-black text-sm text-right">{t.notificationsTitle || "الإشعارات"}</div>
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground opacity-60">لا توجد إشعارات جديدة</div>
                ) : (
                  <div className="max-h-[300px] overflow-y-auto space-y-1">
                    {notifications.slice(0, 5).map(n => (
                      <DropdownMenuItem 
                        key={n.id} 
                        className="flex flex-col items-end p-4 rounded-xl cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => {
                          readMutation.mutate(n.id);
                          if (n.link) navigate(n.link);
                        }}
                      >
                        <span className="text-sm font-bold text-right">{n.title}</span>
                        <span className="text-xs text-muted-foreground text-right mt-1 leading-relaxed">{n.message}</span>
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6">
          <Outlet />

        <footer className="mt-8 border-t border-border/60 pt-4 pb-2 text-center text-xs text-muted-foreground">
          <a href="/privacy" className="underline hover:text-foreground">سياسة الخصوصية</a>
          <span className="mx-2">·</span>
          <span>&copy; {new Date().getFullYear()} ELMona Shipping</span>
        </footer>
        </main>

        {/* Connection Health Monitor */}
        <ConnectionMonitor />
      </div>
    </div>
  );
};

export default SellerLayout;
