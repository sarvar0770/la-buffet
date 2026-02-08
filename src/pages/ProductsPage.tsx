import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { formatCurrency } from '@/lib/formatCurrency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Plus, Pencil } from 'lucide-react';
import type { Unit } from '@/types';

const ProductsPage = () => {
  const { user } = useAuth();
  const { products, addProduct, updateProduct } = useStore();
  const isAdmin = user?.role === 'admin';

  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState<Unit>('шт');

  const openAdd = () => { setName(''); setPrice(''); setUnit('шт'); setShowAdd(true); };
  const openEdit = (id: string) => {
    const p = products.find(x => x.id === id);
    if (!p) return;
    setName(p.name); setPrice(p.price.toString()); setUnit(p.unit); setEditId(id);
  };

  const handleSave = () => {
    const n = name.trim();
    const p = parseFloat(price);
    if (!n) { toast.error('Введите название'); return; }
    if (!p || p <= 0) { toast.error('Введите корректную цену'); return; }

    if (editId) {
      updateProduct(editId, { name: n, price: p, unit });
      toast.success('Товар обновлён');
      setEditId(null);
    } else {
      addProduct({ name: n, price: p, unit, isActive: true });
      toast.success('Товар добавлен');
      setShowAdd(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Товары</h1>
          <p className="text-muted-foreground">{products.length} позиций</p>
        </div>
        {isAdmin && <Button onClick={openAdd}><Plus className="w-4 h-4 mr-2" />Добавить товар</Button>}
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead className="text-right">Цена</TableHead>
                <TableHead>Ед.</TableHead>
                <TableHead>Статус</TableHead>
                {isAdmin && <TableHead className="w-24">Действия</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map(product => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                  <TableCell>{product.unit}</TableCell>
                  <TableCell>
                    {isAdmin ? (
                      <Switch checked={product.isActive} onCheckedChange={v => updateProduct(product.id, { isActive: v })} />
                    ) : (
                      <Badge variant={product.isActive ? 'default' : 'secondary'}>
                        {product.isActive ? 'Активен' : 'Скрыт'}
                      </Badge>
                    )}
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(product.id)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={showAdd || !!editId} onOpenChange={open => { if (!open) { setShowAdd(false); setEditId(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? 'Редактировать товар' : 'Новый товар'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Название" value={name} onChange={e => setName(e.target.value)} />
            <Input placeholder="Цена (₸)" type="number" min="1" value={price} onChange={e => setPrice(e.target.value)} />
            <Select value={unit} onValueChange={v => setUnit(v as Unit)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="шт">шт</SelectItem>
                <SelectItem value="кг">кг</SelectItem>
                <SelectItem value="порция">порция</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAdd(false); setEditId(null); }}>Отмена</Button>
            <Button onClick={handleSave}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductsPage;
