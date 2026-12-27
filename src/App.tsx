import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
const LoginPage = lazy(() => import("./pages/LoginPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
import AdminLayout from "./layouts/AdminLayout";
import CourierLayout from "./layouts/CourierLayout";
const DashboardPage = lazy(() => import("./pages/admin/DashboardPage"));
const ShipmentsPage = lazy(() => import("./pages/admin/ShipmentsPage"));
const CreateShipmentPage = lazy(() => import("./pages/admin/CreateShipmentPage"));
const ShipmentDetailsPage = lazy(() => import("./pages/admin/ShipmentDetailsPage"));
const CouriersPage = lazy(() => import("./pages/admin/CouriersPage"));
const SellersPage = lazy(() => import("./pages/admin/SellersPage"));
const UsersPage = lazy(() => import("./pages/admin/UsersPage"));
const PaymentsPage = lazy(() => import("./pages/admin/PaymentsPage"));
const ReportsPage = lazy(() => import("./pages/admin/ReportsPage"));
const AirportBoard = lazy(() => import("./pages/admin/Designs").then(m => ({ default: m.AirportBoard })));
const Waybill = lazy(() => import("./pages/admin/Designs").then(m => ({ default: m.Waybill })));
const ControlRoom = lazy(() => import("./pages/admin/Designs").then(m => ({ default: m.ControlRoom })));
const SettingsPage = lazy(() => import("./pages/admin/SettingsPage"));
const CourierHomePage = lazy(() => import("./pages/courier/CourierHomePage"));
const CourierShipmentsPage = lazy(() => import("./pages/courier/CourierShipmentsPage"));
const CourierShipmentDetailPage = lazy(() => import("./pages/courier/CourierShipmentDetailPage"));
const CourierCODPage = lazy(() => import("./pages/courier/CourierCODPage"));
const CourierProfilePage = lazy(() => import("./pages/courier/CourierProfilePage"));
const AdminCourierProfilePage = lazy(() => import("./pages/admin/CourierProfilePage"));
const AdminSellerProfilePage = lazy(() => import("./pages/admin/SellerProfilePage"));
const SettlementsPage = lazy(() => import("./pages/admin/SettlementsPage"));
import SellerLayout from "./layouts/SellerLayout";
const SellerDashboardPage = lazy(() => import("./pages/seller/SellerDashboardPage"));
const SellerShipmentsPage = lazy(() => import("./pages/seller/SellerShipmentsPage"));
const SellerCreateShipmentPage = lazy(() => import("./pages/seller/SellerCreateShipmentPage"));
const SellerFinancialsPage = lazy(() => import("./pages/seller/SellerFinancialsPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Optimized QueryClient for high concurrent load (100+ users)
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Aggressive caching to reduce DB connections
      staleTime: 60 * 1000, // 1 minute - data considered fresh
      gcTime: 5 * 60 * 1000, // 5 minutes - cache kept in memory
      refetchOnWindowFocus: false, // Don't refetch when window regains focus
      refetchOnReconnect: false, // Don't refetch on reconnect (we have real-time updates)
      retry: 2, // Retry failed queries 2 times
      retryDelay: (attemptIndex) => Math.min(1000 * Math.pow(2, attemptIndex), 10000),
      // Batch requests when possible
      networkMode: 'online',
    },
    mutations: {
      // Optimistic updates disabled for stability
      retry: 2,
      retryDelay: 1000,
    },
  },
});

const ProtectedRoutes = () => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (user?.role === "admin") {
    return (
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/shipments" element={<ShipmentsPage />} />
          <Route path="/shipments/create" element={<CreateShipmentPage />} />
          <Route path="/shipments/:id" element={<ShipmentDetailsPage />} />
          <Route path="/couriers" element={<CouriersPage />} />
          <Route path="/couriers/:id" element={<AdminCourierProfilePage />} />
          <Route path="/sellers" element={<SellersPage />} />
          <Route path="/sellers/:id" element={<AdminSellerProfilePage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/settlements" element={<SettlementsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>
        {/* the design directions stand on their own, without the app shell */}
        <Route path="/design/airport" element={<AirportBoard />} />
        <Route path="/design/waybill" element={<Waybill />} />
        <Route path="/design/control" element={<ControlRoom />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    );
  }

  if (user?.role === "seller") {
    return (
      <Routes>
        <Route element={<SellerLayout />}>
          <Route path="/seller" element={<SellerDashboardPage />} />
          <Route path="/seller/shipments" element={<SellerShipmentsPage />} />
          <Route path="/seller/shipments/create" element={<SellerCreateShipmentPage />} />
          <Route path="/seller/financials" element={<SellerFinancialsPage />} />
          <Route path="/" element={<Navigate to="/seller" replace />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<CourierLayout />}>
        <Route path="/courier" element={<CourierHomePage />} />
        <Route path="/courier/shipments" element={<CourierShipmentsPage />} />
        <Route path="/courier/shipments/:id" element={<CourierShipmentDetailPage />} />
        <Route path="/courier/cod" element={<CourierCODPage />} />
        <Route path="/courier/profile" element={<CourierProfilePage />} />
        <Route path="/" element={<Navigate to="/courier" replace />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const AppRoutes = () => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-svh flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated 
          ? <Navigate to={user?.role === 'admin' ? '/dashboard' : user?.role === 'seller' ? '/seller' : '/courier'} replace /> 
          : <LoginPage />
      } />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Sonner />
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <Suspense fallback={
              <div className="min-h-svh flex items-center justify-center bg-background">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            }>
              <AppRoutes />
            </Suspense>
          </BrowserRouter>
          <Analytics debug={false} />
          <SpeedInsights debug={false} />
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
