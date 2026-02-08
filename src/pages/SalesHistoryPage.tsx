import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { formatCurrency } from '@/lib/formatCurrency';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Eye, Trash2 } from 'lucide-react';
import type { Sale } from '@/types';

const SalesHistoryPage = () => {
  const { user } = useAuth();
  const { sales, deleteSale } = useStore();
  const isAdmin = user?.role === 'admin';
  const [detail, setDetail] = useState<Sale | null>(null);

  const handleDelete = (id: string) => {
    deleteSale(id);
    toast.success('Продажа удалена');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold">История продаж</h1>
        <p className="text-muted-foreground">{sales.length} продаж</p>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Дата</TableHead>
                <TableHead>Кассир</TableHead>
                <TableHead className="text-right">Сумма</TableHead>
                <TableHead className="text-right">Наличные</TableHead>
                <TableHead className="text-right">Карта</TableHead>
                <TableHead className="text-right">Долг</TableHead>
                <TableHead className="text-center">Позиций</TableHead>
                <TableHead className="w-24">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">Нет продаж</TableCell></TableRow>
              ) : sales.map(sale => (
                <TableRow key={sale.id}>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {format(new Date(sale.createdAt), 'dd.MM.yy HH:mm', { locale: ru })}
                  </TableCell>
                  <TableCell>{sale.cashierName}</TableCell>
                  <TableCell className="text-right font-bold">{formatCurrency(sale.total)}</TableCell>
                  <TableCell className="text-right">{sale.paidCash > 0 ? formatCurrency(sale.paidCash) : '—'}</TableCell>
                  <TableCell className="text-right">{sale.paidCard > 0 ? formatCurrency(sale.paidCard) : '—'}</TableCell>
                  <TableCell className="text-right">
                    {sale.debtAmount > 0 ? (
                      <Badge variant="secondary" className="text-accent">{formatCurrency(sale.debtAmount)}</Badge>
                    ) : '—'}
                  </TableCell>
                  <TableCell className="text-center">{sale.items.length}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDetail(sale)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      {isAdmin && (
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(sale.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={!!detail} onOpenChange={open => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Детали продажи</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Дата:</span>
                <span>{format(new Date(detail.createdAt), 'dd MMMM yyyy, HH:mm', { locale: ru })}</span>
                <span className="text-muted-foreground">Кассир:</span>
                <span>{detail.cashierName}</span>
                {detail.clientName && <>
                  <span className="text-muted-foreground">Клиент:</span>
                  <span>{detail.clientName}</span>
                </>}
              </div>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Товар</TableHead>
                      <TableHead className="text-right">Кол-во</TableHead>
                      <TableHead className="text-right">Цена</TableHead>
                      <TableHead className="text-right">Сумма</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.items.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell className="text-right">{item.quantity} {item.unit}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(item.subtotal)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm p-3 rounded-lg bg-muted">
                <span>Итого:</span><span className="font-bold text-right">{formatCurrency(detail.total)}</span>
                <span>Наличные:</span><span className="text-right">{formatCurrency(detail.paidCash)}</span>
                <span>Карта:</span><span className="text-right">{formatCurrency(detail.paidCard)}</span>
                {detail.debtAmount > 0 && <>
                  <span>Долг:</span><span className="text-right text-accent font-bold">{formatCurrency(detail.debtAmount)}</span>
                </>}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesHistoryPage;
