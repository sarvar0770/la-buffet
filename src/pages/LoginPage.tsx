import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth, getDefaultRoute } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

const LoginPage = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  if (user) return <Navigate to={getDefaultRoute(user.role)} replace />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error('Введите логин и пароль');
      return;
    }
    const success = login(username.trim(), password.trim());
    if (success) {
      toast.success('Добро пожаловать!');
    } else {
      toast.error('Неверный логин или пароль');
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary to-accent items-center justify-center p-12">
        <div className="text-center text-primary-foreground">
          <h1 className="font-display text-6xl font-bold mb-4">La Buffet</h1>
          <p className="text-xl opacity-90">Система управления кафе</p>
          <div className="mt-8 text-lg opacity-75 space-y-1">
            <p>☕ Касса и продажи</p>
            <p>📦 Склад и приход</p>
            <p>📊 Отчёты и аналитика</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <h2 className="font-display text-3xl font-bold text-primary lg:hidden mb-2">La Buffet</h2>
            <CardTitle className="text-xl">Вход в систему</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="Логин"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoFocus
              />
              <Input
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <Button type="submit" className="w-full" size="lg">
                Войти
              </Button>
            </form>
            <div className="mt-6 p-4 rounded-lg bg-muted text-sm">
              <p className="font-medium mb-2 text-muted-foreground">Тестовые аккаунты:</p>
              <div className="space-y-1 text-muted-foreground">
                <p><span className="font-medium text-foreground">admin</span> / admin — Администратор</p>
                <p><span className="font-medium text-foreground">cashier</span> / cashier — Кассир</p>
                <p><span className="font-medium text-foreground">chef</span> / chef — Повар</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
