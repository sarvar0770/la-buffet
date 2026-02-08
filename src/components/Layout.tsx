import { useState } from 'react';
import { Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, getDefaultRoute } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { ROLE_NAMES, UserRole } from '@/types';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Menu, LogOut, PackagePlus, ShoppingCart, ShoppingBasket,
  Warehouse, BarChart3, Package, Users, History, Receipt,
} from 'lucide-react';

interface NavItem {
  title: string;
  path: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { title: 'Приход', path: '/incoming', icon: PackagePlus, roles: ['admin', 'chef'] },
  { title: 'Касса', path: '/register', icon: ShoppingCart, roles: ['admin', 'cashier'] },
  { title: 'Корзина', path: '/cart', icon: ShoppingBasket, roles: ['admin', 'cashier'] },
  { title: 'Склад', path: '/inventory', icon: Warehouse, roles: ['admin', 'chef'] },
  { title: 'Отчет', path: '/reports', icon: BarChart3, roles: ['admin'] },
  { title: 'Товары', path: '/products', icon: Package, roles: ['admin', 'cashier', 'chef'] },
  { title: 'Клиенты', path: '/clients', icon: Users, roles: ['admin', 'cashier'] },
  { title: 'История продаж', path: '/sales', icon: History, roles: ['admin', 'cashier'] },
  { title: 'Расходы', path: '/expenses', icon: Receipt, roles: ['admin'] },
];

const Layout = () => {
  const { user, logout } = useAuth();
  const { cart } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return <Navigate to="/login" />;

  const filteredItems = navItems.filter(item => item.roles.includes(user.role));

  const NavContent = () => (
    <nav className="flex flex-col h-full">
      <div className="px-5 py-6 mb-2">
        <h1 className="text-2xl font-display font-bold text-sidebar-primary tracking-wide">
          La Buffet
        </h1>
        <p className="text-xs text-sidebar-foreground/60 mt-1">Система управления</p>
      </div>
      <div className="flex-1 flex flex-col gap-1 px-3">
        {filteredItems.map((item) => {
          const isActive = location.pathname === item.path;
          const isCart = item.path === '/cart';
          return (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); setMobileOpen(false); }}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-primary font-semibold'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="flex-1">{item.title}</span>
              {isCart && cart.length > 0 && (
                <Badge className="bg-primary text-primary-foreground text-xs px-1.5 py-0 min-w-[20px] justify-center">
                  {cart.length}
                </Badge>
              )}
            </button>
          );
        })}
      </div>
      <div className="px-3 py-4 border-t border-sidebar-border">
        <div className="px-3 text-xs text-sidebar-foreground/50">
          © 2026 La Buffet
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-sidebar shrink-0">
        <NavContent />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-14 border-b flex items-center px-4 gap-3 bg-card shrink-0">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden shrink-0">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border">
              <NavContent />
            </SheetContent>
          </Sheet>

          <h2 className="font-display font-semibold text-lg md:hidden text-primary">La Buffet</h2>
          <div className="flex-1" />
          <span className="text-sm text-muted-foreground hidden sm:inline">
            {ROLE_NAMES[user.role]}
          </span>
          <span className="text-sm font-medium">{user.name}</span>
          <Button variant="ghost" size="icon" onClick={logout} title="Выйти">
            <LogOut className="w-4 h-4" />
          </Button>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
