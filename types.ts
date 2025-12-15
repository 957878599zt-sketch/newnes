export type TransactionType = 'IN' | 'OUT';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  safetyStock: number;
  image?: string;
  averageCost: number; // New field: Weighted Average Cost
}

export interface Transaction {
  id: string;
  productId: string;
  productName: string;
  type: TransactionType;
  quantity: number;
  timestamp: number;
  user: string;
  unitCost?: number; // New field: Cost per unit for IN transactions
}

export interface InTransitItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
  trackingNumber: string;
  status: 'pending' | 'received';
  timestamp: number;
  image?: string;
}

export type ViewState = 'dashboard' | 'products' | 'transactions' | 'logs' | 'transit' | 'reports';

export type UserRole = 'admin' | 'staff';
