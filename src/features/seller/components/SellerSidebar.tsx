import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { menuItemVariants } from '@/animations/variants';
import type { User } from '@/types';

interface SellerSidebarProps {
  open: boolean;
  user: User | null;
  menuItems: { icon: any; label: string; path: string }[];
  onLogout: () => void;
}

/** القائمة الجانبية لبوابة التاجر */
const SellerSidebar: React.FC<SellerSidebarProps> = ({ open: sidebarOpen, user, menuItems, onLogout: handleLogout }) => {
  const { t } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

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
          (item.path === '/seller/shipments' && location.pathname.startsWith('/seller/shipments/') && item.path === '/seller/shipments');
        return (
          <motion.button
            key={item.path}
            custom={i}
            variants={menuItemVariants}
            initial="initial"
            animate="animate"
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all relative
              ${isActive
                ? 'bg-primary/15 text-primary font-bold'
                : 'text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground'}`}
          >
            <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-primary' : ''}`} />
            {sidebarOpen && <span>{item.label}</span>}
            {isActive && (
              <motion.div
                layoutId="sidebarIndicator"
                className="absolute end-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full bg-primary"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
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
          <div className="flex-1 min-w-0 text-right">
            <p className="text-sm font-bold truncate text-sidebar-foreground">{user?.name}</p>
            <p className="text-xs text-sidebar-foreground/50 font-black uppercase tracking-wider">تاجر</p>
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

export default SellerSidebar;
