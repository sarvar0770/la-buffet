import { Product, InventoryItem, User } from '@/types';

export const MOCK_USERS: (User & { password: string })[] = [
  { id: '1', name: 'Айбек', username: 'admin', password: 'admin', role: 'admin' },
  { id: '2', name: 'Динара', username: 'cashier', password: 'cashier', role: 'cashier' },
  { id: '3', name: 'Бауыржан', username: 'chef', password: 'chef', role: 'chef' },
];

export const initialProducts: Product[] = [
  { id: 'p1', name: 'Шашлык', price: 2500, unit: 'шт', isActive: true },
  { id: 'p2', name: 'Плов', price: 1800, unit: 'шт', isActive: true },
  { id: 'p3', name: 'Самса', price: 500, unit: 'шт', isActive: true },
  { id: 'p4', name: 'Лагман', price: 1500, unit: 'шт', isActive: true },
  { id: 'p5', name: 'Манты', price: 1200, unit: 'шт', isActive: true },
  { id: 'p6', name: 'Чай зелёный', price: 300, unit: 'шт', isActive: true },
  { id: 'p7', name: 'Кофе американо', price: 800, unit: 'шт', isActive: true },
  { id: 'p8', name: 'Салат Цезарь', price: 1800, unit: 'шт', isActive: true },
  { id: 'p9', name: 'Компот', price: 400, unit: 'шт', isActive: true },
  { id: 'p10', name: 'Хлеб', price: 100, unit: 'шт', isActive: true },
];

export const initialInventory: InventoryItem[] = [
  { id: 'i1', productName: 'Мясо говядина', quantity: 15, unit: 'кг' },
  { id: 'i2', productName: 'Рис', quantity: 25, unit: 'кг' },
  { id: 'i3', productName: 'Мука', quantity: 30, unit: 'кг' },
  { id: 'i4', productName: 'Лапша', quantity: 10, unit: 'кг' },
  { id: 'i5', productName: 'Чай листовой', quantity: 5, unit: 'кг' },
  { id: 'i6', productName: 'Кофе зерновой', quantity: 3, unit: 'кг' },
  { id: 'i7', productName: 'Масло растительное', quantity: 8, unit: 'кг' },
  { id: 'i8', productName: 'Овощи свежие', quantity: 20, unit: 'кг' },
];
