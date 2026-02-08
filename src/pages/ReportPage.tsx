import { useState, useMemo } from 'react';
import { useStore } from '@/contexts/StoreContext';
import { formatCurrency } from '@/lib/formatCurrency';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, subDays, startOfDay, isAfter } from 'date-fns';
import { ru } from 'date-fns/locale';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

type Period = 'day' | 'week' | 'month';

const ReportPage = () => {
  const { sales, expenses } = useStore();
  const [period, setPeriod] = useState<Period>('week');

  const startDate = useMemo(() => {
    const days = period === 'day' ? 1 : period === 'week' ? 7 : 30;
    return startOfDay(subDays(new Date(), days));
  }, [period]);

  const filteredSales = useMemo(() =>
    sales.filter(s => isAfter(new Date(s.createdAt), startDate)),
    [sales, startDate]
  );

  const filteredExpenses = useMemo(() =>
    expenses.filter(e => isAfter(new Date(e.createdAt), startDate)),
    [expenses, startDate]
  );

  const totalRevenue = filteredSales.reduce((s, sale) => s + sale.total, 0);
  const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const profit = totalRevenue - totalExpenses;

  const chartData = useMemo(() => {
    const days = period === 'day' ? 1 : period === 'week' ? 7 : 30;
    const data: { date: string; revenue: number; expenses: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const dayStr = format(day, 'dd.MM');
      const dayEnd = new Date(day.getTime() + 86400000);
      const rev = sales
        .filter(s => { const d = new Date(s.createdAt); return d >= day && d < dayEnd; })
        .reduce((sum, s) => sum + s.total, 0);
      const exp = expenses
        .filter(e => { const d = new Date(e.createdAt); return d >= day && d < dayEnd; })
        .reduce((sum, e) => sum + e.amount, 0);
      data.push({ date: dayStr, revenue: rev, expenses: exp });
    }
    return data;
  }, [sales, expenses, period]);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Отчёт</h1>
          <p className="text-muted-foreground">Финансовая аналитика</p>
        </div>
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {([['day', 'День'], ['week', 'Неделя'], ['month', 'Месяц']] as const).map(([key, label]) => (
            <Button key={key} size="sm" variant={period === key ? 'default' : 'ghost'} onClick={() => setPeriod(key)}>
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Выручка</p>
              <p className="text-xl font-bold">{formatCurrency(totalRevenue)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Расходы</p>
              <p className="text-xl font-bold">{formatCurrency(totalExpenses)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${profit >= 0 ? 'bg-success/10' : 'bg-destructive/10'}`}>
              <TrendingUp className={`w-6 h-6 ${profit >= 0 ? 'text-success' : 'text-destructive'}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Прибыль</p>
              <p className={`text-xl font-bold ${profit >= 0 ? 'text-success' : 'text-destructive'}`}>{formatCurrency(profit)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-5">
          <h3 className="font-semibold mb-4">Выручка и расходы по дням</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="revenue" name="Выручка" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Расходы" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportPage;
