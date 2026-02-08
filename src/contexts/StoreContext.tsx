import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { Product, InventoryItem, IncomingStock, CartItem, Sale, SaleItem, Client, Expense, Unit } from '@/types';
import { initialProducts, initialInventory } from '@/data/mockData';
import { generateId } from '@/lib/formatCurrency';

function usePersistedState<T>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(`la-buffet-${key}`);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(`la-buffet-${key}`, JSON.stringify(state));
  }, [key, state]);

  return [state, setState];
}

interface StoreContextType {
  products: Product[];
  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;

  inventory: InventoryItem[];

  incomingStock: IncomingStock[];
  addIncomingStock: (itemName: string, quantity: number, unit: Unit, userId: string, userName: string) => void;

  cart: CartItem[];
  addToCart: (productId: string, name: string, quantity: number, unit: Unit, price: number) => void;
  updateCartItemQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartTotal: number;

  sales: Sale[];
  createSale: (sale: Omit<Sale, 'id' | 'createdAt'>) => void;
  deleteSale: (id: string) => void;

  clients: Client[];
  findOrCreateClient: (name: string, phone: string) => Client;
  addClientDebt: (clientId: string, amount: number) => void;
  payClientDebt: (clientId: string, amount: number) => void;

  expenses: Expense[];
  addExpense: (description: string, amount: number, userId: string, userName: string) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = usePersistedState<Product[]>('products', initialProducts);
  const [inventory, setInventory] = usePersistedState<InventoryItem[]>('inventory', initialInventory);
  const [incomingStock, setIncomingStock] = usePersistedState<IncomingStock[]>('incoming', []);
  const [cart, setCart] = usePersistedState<CartItem[]>('cart', []);
  const [sales, setSales] = usePersistedState<Sale[]>('sales', []);
  const [clients, setClients] = usePersistedState<Client[]>('clients', []);
  const [expenses, setExpenses] = usePersistedState<Expense[]>('expenses', []);

  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.subtotal, 0), [cart]);

  const addProduct = (p: Omit<Product, 'id'>) => {
    setProducts(prev => [...prev, { ...p, id: generateId() }]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const addIncomingStock = (itemName: string, quantity: number, unit: Unit, userId: string, userName: string) => {
    const record: IncomingStock = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      itemName,
      quantity,
      unit,
      userId,
      userName,
    };
    setIncomingStock(prev => [record, ...prev]);

    setInventory(prev => {
      const existing = prev.find(i => i.productName.toLowerCase() === itemName.toLowerCase());
      if (existing) {
        return prev.map(i =>
          i.id === existing.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { id: generateId(), productName: itemName, quantity, unit }];
    });
  };

  const addToCart = (productId: string, name: string, quantity: number, unit: Unit, price: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === productId && i.price === price);
      if (existing) {
        return prev.map(i =>
          i.id === existing.id
            ? { ...i, quantity: i.quantity + quantity, subtotal: (i.quantity + quantity) * i.price }
            : i
        );
      }
      return [...prev, {
        id: generateId(),
        productId,
        name,
        quantity,
        unit,
        price,
        subtotal: quantity * price,
      }];
    });
  };

  const updateCartItemQty = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id !== id) return i;
      const newQty = Math.max(0.1, i.quantity + delta);
      return { ...i, quantity: newQty, subtotal: newQty * i.price };
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const clearCart = () => setCart([]);

  const createSale = (sale: Omit<Sale, 'id' | 'createdAt'>) => {
    const newSale: Sale = {
      ...sale,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setSales(prev => [newSale, ...prev]);
  };

  const deleteSale = (id: string) => {
    setSales(prev => prev.filter(s => s.id !== id));
  };

  const findOrCreateClient = (name: string, phone: string): Client => {
    const existing = clients.find(
      c => c.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      if (phone && phone !== existing.phone) {
        setClients(prev => prev.map(c => c.id === existing.id ? { ...c, phone } : c));
      }
      return existing;
    }
    const newClient: Client = {
      id: generateId(),
      name,
      phone,
      debtTotal: 0,
      createdAt: new Date().toISOString(),
    };
    setClients(prev => [...prev, newClient]);
    return newClient;
  };

  const addClientDebt = (clientId: string, amount: number) => {
    setClients(prev => prev.map(c =>
      c.id === clientId
        ? { ...c, debtTotal: c.debtTotal + amount, lastDebtDate: new Date().toISOString() }
        : c
    ));
  };

  const payClientDebt = (clientId: string, amount: number) => {
    setClients(prev => prev.map(c =>
      c.id === clientId
        ? { ...c, debtTotal: Math.max(0, c.debtTotal - amount) }
        : c
    ));
  };

  const addExpense = (description: string, amount: number, userId: string, userName: string) => {
    const expense: Expense = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      description,
      amount,
      userId,
      userName,
    };
    setExpenses(prev => [expense, ...prev]);
  };

  return (
    <StoreContext.Provider value={{
      products, addProduct, updateProduct,
      inventory,
      incomingStock, addIncomingStock,
      cart, addToCart, updateCartItemQty, removeFromCart, clearCart, cartTotal,
      sales, createSale, deleteSale,
      clients, findOrCreateClient, addClientDebt, payClientDebt,
      expenses, addExpense,
    }}>
      {children}
    </StoreContext.Provider>
  );
};
