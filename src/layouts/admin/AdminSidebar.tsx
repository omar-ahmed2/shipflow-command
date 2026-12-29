import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import {
  LayoutDashboard, Package, PlusCircle, Truck, Users, Wallet, BarChart3, Settings,
  LogOut, Store, Receipt
} from 'lucide-react';
import { motion } from 'framer-motion';
import { menuItemVariants } from '@/animations/variants';

interface AdminSidebarProps {
  sidebarOpen: boolean;
}

/** سايدبار المشرف: اللوجو، قائمة الشاشات، وبطاقة المستخدم اللي فيها الخروج */
const AdminSidebar: React.FC<AdminSidebarProps> = ({ sidebarOpen }) => {
  const { user, logout } = useAuth();
  const { t, lang } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: t.dashboard, path: '/dashboard' },
    { icon: Package, label: t.shipments, path: '/shipments' },
    { icon: PlusCircle, label: t.newShipment, path: '/shipments/create' },
    { icon: Truck, label: t.couriers, path: '/couriers' },
    { icon: Store, label: t.sellers || 'المتاجر', path: '/sellers' },
    { icon: Users, label: t.users, path: '/users' },
    { icon: Receipt, label: t.settlementsHub || 'التحصيلات', path: '/settlements' },
    { icon: Wallet, label: t.payments, path: '/payments' },
    { icon: Receipt, label: 'المصاريف', path: '/expenses' },
    { icon: BarChart3, label: t.reports, path: '/reports' },
    { icon: Settings, label: t.settings, path: '/settings' },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className={`fixed inset-y-0 start-0 z-40 flex flex-col shadow-2xl md:shadow-none transition-all duration-300 overflow-hidden ${sidebarOpen ? 'w-64 md:w-60' : 'w-0 md:w-16'}`}
      style={{
        background: 'hsl(var(--sidebar-background))',
        borderInlineEnd: '1px solid hsl(var(--sidebar-border))',
      }}>
      {/* Logo */}
      <div className="py-8 flex flex-col items-center justify-center gap-4 border-b border-sidebar-border/20">
        <div className="relative group">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl group-hover:bg-primary/40 transition-all duration-700" />
          <div className="w-20 h-20 rounded-full flex items-center justify-center relative z-10 overflow-hidden">
            <img 
              src="/ELMona Shipping.jpeg" 
              alt="ELMona Logo" 
              className="w-18 h-18 object-contain transition-transform duration-500 group-hover:scale-110" 
              style={{ mixBlendMode: 'multiply' }}
            />
          </div>
        </div>
        {sidebarOpen && (
          <motion.div 
            className="text-center space-y-1" 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
          >
            <h1 className="font-black text-2xl text-sidebar-foreground tracking-tighter leading-none">
              ELMona
            </h1>
            <div className="flex items-center justify-center gap-2">
              <div className="h-px w-4 bg-primary/50" />
              <span className="text-primary font-bold text-xs uppercase tracking-[0.3em]">
                Shipping
              </span>
              <div className="h-px w-4 bg-primary/50" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {menuItems.map((item, i) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/shipments/create' && location.pathname.startsWith(item.path + '/'));
          return (
            <motion.button
              key={item.path}
              custom={i}
              variants={menuItemVariants}
              initial="initial"
              animate="animate"
              whileHover={{ x: lang === 'ar' ? -2 : 2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all relative overflow-hidden
                ${isActive
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebarIndicator"
                  className="absolute start-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-e-full bg-primary"
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                />
              )}
              <item.icon className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${isActive ? 'text-primary' : ''}`} />
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </motion.button>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
            {user?.name?.charAt(0)}
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-sidebar-foreground">{user?.name}</p>
              <p className="text-xs text-sidebar-foreground/50">{t.admin}</p>
            </div>
          )}
          {sidebarOpen && (
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={handleLogout}
              className="text-sidebar-foreground/40 hover:text-destructive transition-colors">
              <LogOut className="w-4 h-4" />
            </motion.button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
