export type UserRole = 'admin' | 'cashier' | 'chef';
export type Unit = 'шт' | 'кг' | 'порция';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  unit: Unit;
  isActive: boolean;
}

export interface InventoryItem {
  id: string;
  productName: string;
  quantity: number;
  unit: Unit;
}

export interface IncomingStock {
  id: string;
  createdAt: string;
  itemName: string;
  quantity: number;
  unit: Unit;
  userId: string;
  userName: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  unit: Unit;
  price: number;
  subtotal: number;
}

export interface SaleItem {
  name: string;
  quantity: number;
  unit: Unit;
  price: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  createdAt: string;
  items: SaleItem[];
  total: number;
  paidCash: number;
  paidCard: number;
  debtAmount: number;
  clientId?: string;
  clientName?: string;
  cashierId: string;
  cashierName: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  debtTotal: number;
  createdAt: string;
  lastDebtDate?: string;
}

export interface Expense {
  id: string;
  createdAt: string;
  description: string;
  amount: number;
  userId: string;
  userName: string;
}

export const ROLE_NAMES: Record<UserRole, string> = {
  admin: 'Администратор',
  cashier: 'Кассир',
  chef: 'Повар',
};
