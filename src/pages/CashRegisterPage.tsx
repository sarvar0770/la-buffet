import { useState } from 'react';
import { useStore } from '@/contexts/StoreContext';
import { formatCurrency } from '@/lib/formatCurrency';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Search, ShoppingBasket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Product } from '@/types';

const CashRegisterPage = () => {
  const { products, addToCart, cart } = useStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [qty, setQty] = useState('1');
  const [price, setPrice] = useState('');

  const activeProducts = products.filter(p => p.isActive && p.name.toLowerCase().includes(search.toLowerCase()));

  const openModal = (product: Product) => {
    setSelected(product);
    setQty('1');
    setPrice(product.price.toString());
  };

  const handleAddToCart = () => {
    if (!selected) return;
    const q = parseFloat(qty);
    const p = parseFloat(price);
    if (!q || q <= 0) { toast.error('Укажите количество'); return; }
    if (!p || p <= 0) { toast.error('Укажите цену'); return; }
    addToCart(selected.id, selected.name, q, selected.unit, p);
    toast.success(`${selected.name} добавлен в корзину`);
    setSelected(null);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Касса</h1>
          <p className="text-muted-foreground">Выберите товар для продажи</p>
        </div>
        {cart.length > 0 && (
          <Button onClick={() => navigate('/cart')} variant="outline">
            <ShoppingBasket className="w-4 h-4 mr-2" />
            Корзина ({cart.length})
          </Button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Поиск товара..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {activeProducts.map(product => (
          <Card key={product.id} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => openModal(product)}>
            <CardContent className="p-4 flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary text-lg font-bold">
                {product.name[0]}
              </div>
              <h3 className="font-medium text-sm leading-tight">{product.name}</h3>
              <p className="text-primary font-bold">{formatCurrency(product.price)}</p>
              <Badge variant="secondary" className="text-xs">{product.unit}</Badge>
              <Button size="sm" className="w-full mt-1 opacity-80 group-hover:opacity-100">
                <Plus className="w-3 h-3 mr-1" />Добавить
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {activeProducts.length === 0 && (
        <p className="text-center text-muted-foreground py-8">Товары не найдены</p>
      )}

      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Добавить: {selected?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Количество ({selected?.unit})</label>
              <Input type="number" step="0.1" min="0.1" value={qty} onChange={e => setQty(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Цена (₸)</label>
              <Input type="number" step="1" min="1" value={price} onChange={e => setPrice(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Отмена</Button>
            <Button onClick={handleAddToCart}>В корзину</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CashRegisterPage;
