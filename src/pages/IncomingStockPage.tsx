import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { PackagePlus } from 'lucide-react';
import type { Unit } from '@/types';

const IncomingStockPage = () => {
  const { user } = useAuth();
  const { incomingStock, addIncomingStock } = useStore();
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<Unit>('кг');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const name = itemName.trim();
    const qty = parseFloat(quantity);
    if (!name) { toast.error('Введите название товара'); return; }
    if (!qty || qty <= 0) { toast.error('Введите корректное количество'); return; }
    addIncomingStock(name, qty, unit, user!.id, user!.name);
    setItemName('');
    setQuantity('');
    toast.success('Приход добавлен');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold">Приход</h1>
        <p className="text-muted-foreground">Добавление товаров на склад</p>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3 p-4 rounded-xl bg-card border">
        <Input placeholder="Имя товара" value={itemName} onChange={e => setItemName(e.target.value)} className="flex-1" />
        <Input placeholder="Количество" type="number" step="0.1" min="0.1" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full sm:w-32" />
        <Select value={unit} onValueChange={v => setUnit(v as Unit)}>
          <SelectTrigger className="w-full sm:w-28"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="кг">кг</SelectItem>
            <SelectItem value="шт">шт</SelectItem>
            <SelectItem value="порция">порция</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit"><PackagePlus className="w-4 h-4 mr-2" />Добавить</Button>
      </form>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Дата</TableHead>
                <TableHead>Товар</TableHead>
                <TableHead className="text-right">Кол-во</TableHead>
                <TableHead>Ед.</TableHead>
                <TableHead>Кто добавил</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incomingStock.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Нет записей</TableCell></TableRow>
              ) : incomingStock.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="text-muted-foreground">{format(new Date(item.createdAt), 'dd.MM.yy HH:mm', { locale: ru })}</TableCell>
                  <TableCell className="font-medium">{item.itemName}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell className="text-muted-foreground">{item.userName}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default IncomingStockPage;
