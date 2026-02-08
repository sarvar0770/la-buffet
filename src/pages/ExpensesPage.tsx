import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { formatCurrency } from '@/lib/formatCurrency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Plus } from 'lucide-react';

const ExpensesPage = () => {
  const { user } = useAuth();
  const { expenses, addExpense } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const handleAdd = () => {
    const desc = description.trim();
    const amt = parseFloat(amount);
    if (!desc) { toast.error('Введите описание'); return; }
    if (!amt || amt <= 0) { toast.error('Введите корректную сумму'); return; }
    addExpense(desc, amt, user!.id, user!.name);
    toast.success('Расход добавлен');
    setShowAdd(false);
    setDescription('');
    setAmount('');
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Расходы</h1>
          <p className="text-muted-foreground">Общая сумма: {formatCurrency(totalExpenses)}</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4 mr-2" />Добавить расход</Button>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Дата</TableHead>
                <TableHead>Описание</TableHead>
                <TableHead className="text-right">Сумма</TableHead>
                <TableHead>Кто добавил</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Нет расходов</TableCell></TableRow>
              ) : expenses.map(expense => (
                <TableRow key={expense.id}>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {format(new Date(expense.createdAt), 'dd.MM.yy HH:mm', { locale: ru })}
                  </TableCell>
                  <TableCell className="font-medium">{expense.description}</TableCell>
                  <TableCell className="text-right font-bold">{formatCurrency(expense.amount)}</TableCell>
                  <TableCell className="text-muted-foreground">{expense.userName}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Новый расход</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Описание расхода" value={description} onChange={e => setDescription(e.target.value)} />
            <Input placeholder="Сумма (₸)" type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Отмена</Button>
            <Button onClick={handleAdd}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExpensesPage;
