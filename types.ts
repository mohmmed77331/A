export interface Category {
  id: string;
  name: string;
  name_ar: string;
}

export interface Product {
  id: string;
  name: string;
  name_ar: string;
  barcode: string;
  price: number;
  cost: number;
  stock: number;
  lowStockThreshold: number;
  categoryId: string;
  color?: string;
  color_ar?: string;
  size?: string;
  width?: string;
  imageUrl?: string;
  notes?: string;
}

export interface CartItem extends Product {
  quantity: number;
  discount: number;
}

export interface SaleItem extends CartItem {
  finalPrice: number;
}

export interface Sale {
  id: string;
  date: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card';
  cashierId: string;
  customerId?: string;
  customerName?: string;
}

export interface InventoryOperation {
  id: string;
  productId: string;
  type: 'sale' | 'purchase' | 'return' | 'adjustment';
  quantityChange: number;
  date: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
}

export type UserRole = 'admin' | 'cashier';

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
}

export type Theme = 'light' | 'dark';

export type Currency = 'SAR' | 'YER';

export type PrinterType = 'A4' | 'thermal';

export interface Settings {
  storeName: string;
  logoUrl?: string;
  taxRate: number;
  currency: Currency;
  language: 'en' | 'ar';
  theme: Theme;
  printerType: PrinterType;
}