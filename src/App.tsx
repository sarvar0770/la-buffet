import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth, getDefaultRoute } from "@/contexts/AuthContext";
import { StoreProvider } from "@/contexts/StoreContext";
import Layout from "@/components/Layout";
import LoginPage from "@/pages/LoginPage";
import IncomingStockPage from "@/pages/IncomingStockPage";
import CashRegisterPage from "@/pages/CashRegisterPage";
import CartPage from "@/pages/CartPage";
import InventoryPage from "@/pages/InventoryPage";
import ReportPage from "@/pages/ReportPage";
import ProductsPage from "@/pages/ProductsPage";
import ClientsPage from "@/pages/ClientsPage";
import SalesHistoryPage from "@/pages/SalesHistoryPage";
import ExpensesPage from "@/pages/ExpensesPage";
import NotFound from "@/pages/NotFound";
import type { UserRole } from "@/types";

const queryClient = new QueryClient();

const DefaultRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return <Navigate to={getDefaultRoute(user.role)} replace />;
};

const RoleGuard = ({ roles, children }: { roles: UserRole[]; children: React.ReactNode }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (!roles.includes(user.role)) return <Navigate to={getDefaultRoute(user.role)} replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <StoreProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<Layout />}>
                <Route path="/" element={<DefaultRedirect />} />
                <Route path="/incoming" element={<RoleGuard roles={['admin', 'chef']}><IncomingStockPage /></RoleGuard>} />
                <Route path="/register" element={<RoleGuard roles={['admin', 'cashier']}><CashRegisterPage /></RoleGuard>} />
                <Route path="/cart" element={<RoleGuard roles={['admin', 'cashier']}><CartPage /></RoleGuard>} />
                <Route path="/inventory" element={<RoleGuard roles={['admin', 'chef']}><InventoryPage /></RoleGuard>} />
                <Route path="/reports" element={<RoleGuard roles={['admin']}><ReportPage /></RoleGuard>} />
                <Route path="/products" element={<RoleGuard roles={['admin', 'cashier', 'chef']}><ProductsPage /></RoleGuard>} />
                <Route path="/clients" element={<RoleGuard roles={['admin', 'cashier']}><ClientsPage /></RoleGuard>} />
                <Route path="/sales" element={<RoleGuard roles={['admin', 'cashier']}><SalesHistoryPage /></RoleGuard>} />
                <Route path="/expenses" element={<RoleGuard roles={['admin']}><ExpensesPage /></RoleGuard>} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </StoreProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
