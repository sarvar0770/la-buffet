import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { formatCurrency } from '@/lib/formatCurrency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Minus, Plus, Trash2, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
  const { user } = useAuth();
  const { cart, cartTotal, updateCartItemQty, removeFromCart, clearCart, createSale, findOrCreateClient, addClientDebt } = useStore();
  const navigate = useNavigate();

  const [showPayment, setShowPayment] = useState(false);
  const [paidCash, setPaidCash] = useState('');
  const [paidCard, setPaidCard] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  const cashNum = parseFloat(paidCash) || 0;
  const cardNum = parseFloat(paidCard) || 0;
  const remaining = Math.max(0, cartTotal - cashNum - cardNum);

  const openPayment = () => {
    if (cart.length === 0) { toast.error('Корзина пуста'); return; }
    setPaidCash('');
    setPaidCard('');
    setClientName('');
    setClientPhone('');
    setShowPayment(true);
  };

  const handlePay = () => {
    const debtAmount = remaining;
    if (debtAmount > 0 && !clientName.trim()) {
      toast.error('Укажите имя клиента для записи долга');
      return;
    }

    let clientId: string | undefined;
    if (debtAmount > 0) {
      const client = findOrCreateClient(clientName.trim(), clientPhone.trim());
      addClientDebt(client.id, debtAmount);
      clientId = client.id;
    }

    createSale({
      items: cart.map(item => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        price: item.price,
        subtotal: item.subtotal,
      })),
      total: cartTotal,
      paidCash: cashNum,
      paidCard: cardNum,
      debtAmount,
      clientId,
      clientName: debtAmount > 0 ? clientName.trim() : undefined,
      cashierId: user!.id,
      cashierName: user!.name,
    });

    clearCart();
    setShowPayment(false);
    toast.success('Продажа оформлена!');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Корзина</h1>
          <p className="text-muted-foreground">{cart.length} позиций</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/register')}>← Касса</Button>
          {cart.length > 0 && <Button variant="destructive" onClick={clearCart}>Очистить</Button>}
        </div>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Товар</TableHead>
                <TableHead className="text-center">Кол-во</TableHead>
                <TableHead className="text-right">Цена</TableHead>
                <TableHead className="text-right">Сумма</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Корзина пуста</TableCell></TableRow>
              ) : cart.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateCartItemQty(item.id, item.unit === 'кг' ? -0.5 : -1)}>
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-12 text-center font-medium">{item.quantity} {item.unit}</span>
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateCartItemQty(item.id, item.unit === 'кг' ? 0.5 : 1)}>
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.subtotal)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeFromCart(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {cart.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-card border">
          <div className="text-2xl font-bold">Итого: {formatCurrency(cartTotal)}</div>
          <Button size="lg" onClick={openPayment}>
            <CreditCard className="w-5 h-5 mr-2" />Оплата
          </Button>
        </div>
      )}

      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Оплата — {formatCurrency(cartTotal)}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Наличные (₸)</label>
              <Input type="number" min="0" placeholder="0" value={paidCash} onChange={e => setPaidCash(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Карта (₸)</label>
              <Input type="number" min="0" placeholder="0" value={paidCard} onChange={e => setPaidCard(e.target.value)} />
            </div>
            <div className="p-3 rounded-lg bg-muted text-center">
              <span className="text-sm text-muted-foreground">Осталось оплатить: </span>
              <span className="font-bold text-lg">{formatCurrency(remaining)}</span>
              {remaining > 0 && <p className="text-xs text-accent mt-1">Остаток будет записан как долг</p>}
            </div>
            {remaining > 0 && (
              <div className="space-y-3 p-3 rounded-lg border border-accent/30 bg-accent/5">
                <p className="text-sm font-medium text-accent">Данные клиента для долга</p>
                <Input placeholder="Имя клиента *" value={clientName} onChange={e => setClientName(e.target.value)} />
                <Input placeholder="Телефон (необязательно)" value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPayment(false)}>Отмена</Button>
            <Button onClick={handlePay}>Оплатить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CartPage;
