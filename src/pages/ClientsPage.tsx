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
import { Search, Wallet } from 'lucide-react';

const ClientsPage = () => {
  const { user } = useAuth();
  const { clients, payClientDebt, sales } = useStore();
  const isAdmin = user?.role === 'admin';
  const [search, setSearch] = useState('');
  const [payClientId, setPayClientId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [detailClientId, setDetailClientId] = useState<string | null>(null);

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const payClient = clients.find(c => c.id === payClientId);
  const detailClient = clients.find(c => c.id === detailClientId);
  const clientSales = detailClient ? sales.filter(s => s.clientId === detailClient.id && s.debtAmount > 0) : [];

  const handlePay = () => {
    const amount = parseFloat(payAmount);
    if (!amount || amount <= 0) { toast.error('Введите сумму'); return; }
    if (payClient && amount > payClient.debtTotal) { toast.error('Сумма превышает долг'); return; }
    payClientDebt(payClientId!, amount);
    toast.success('Долг погашен');
    setPayClientId(null);
    setPayAmount('');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold">Клиенты</h1>
        <p className="text-muted-foreground">Клиенты с долгами</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Поиск по имени или телефону..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Имя</TableHead>
                <TableHead>Телефон</TableHead>
                <TableHead className="text-right">Долг</TableHead>
                <TableHead>Последний долг</TableHead>
                <TableHead className="w-28">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Нет клиентов</TableCell></TableRow>
              ) : filtered.map(client => (
                <TableRow key={client.id} className="cursor-pointer" onClick={() => setDetailClientId(client.id)}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell className="text-muted-foreground">{client.phone || '—'}</TableCell>
                  <TableCell className={`text-right font-bold ${client.debtTotal > 0 ? 'text-accent' : ''}`}>
                    {formatCurrency(client.debtTotal)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {client.lastDebtDate ? format(new Date(client.lastDebtDate), 'dd.MM.yy', { locale: ru }) : '—'}
                  </TableCell>
                  <TableCell>
                    {isAdmin && client.debtTotal > 0 && (
                      <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); setPayClientId(client.id); setPayAmount(''); }}>
                        <Wallet className="w-3 h-3 mr-1" />Погасить
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={!!payClientId} onOpenChange={open => !open && setPayClientId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Погашение долга — {payClient?.name}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Текущий долг: <span className="font-bold text-foreground">{payClient ? formatCurrency(payClient.debtTotal) : ''}</span></p>
          <Input placeholder="Сумма погашения (₸)" type="number" min="1" value={payAmount} onChange={e => setPayAmount(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayClientId(null)}>Отмена</Button>
            <Button onClick={handlePay}>Погасить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detailClientId} onOpenChange={open => !open && setDetailClientId(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Клиент: {detailClient?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <p>Телефон: {detailClient?.phone || '—'}</p>
            <p>Общий долг: <span className="font-bold">{detailClient ? formatCurrency(detailClient.debtTotal) : ''}</span></p>
          </div>
          <h4 className="font-medium mt-2">Продажи в долг:</h4>
          {clientSales.length === 0 ? (
            <p className="text-muted-foreground text-sm">Нет записей</p>
          ) : (
            <div className="max-h-60 overflow-y-auto space-y-2">
              {clientSales.map(sale => (
                <div key={sale.id} className="p-3 rounded-lg bg-muted text-sm">
                  <div className="flex justify-between">
                    <span>{format(new Date(sale.createdAt), 'dd.MM.yy HH:mm')}</span>
                    <span className="font-bold">{formatCurrency(sale.debtAmount)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientsPage;
