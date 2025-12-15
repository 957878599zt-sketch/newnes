import { Product, Transaction, InTransitItem } from '../types';

const STORAGE_KEY = 'inventory_lite_data_cn_v4'; 

interface AppData {
  products: Product[];
  transactions: Transaction[];
  inTransitItems: InTransitItem[];
}

const INITIAL_DATA: AppData = {
  products: [
    { 
      id: '1', 
      name: '无线鼠标', 
      sku: 'WM-001', 
      category: '电子产品', 
      quantity: 45, 
      safetyStock: 10,
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=150&q=80',
      averageCost: 45.00
    },
    { 
      id: '2', 
      name: '机械键盘', 
      sku: 'MK-002', 
      category: '电子产品', 
      quantity: 8, 
      safetyStock: 15,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b91add1?w=150&q=80',
      averageCost: 120.50
    },
    { 
      id: '3', 
      name: '人体工学椅', 
      sku: 'OC-101', 
      category: '办公家具', 
      quantity: 12, 
      safetyStock: 5,
      image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=150&q=80',
      averageCost: 850.00
    },
    { 
      id: '4', 
      name: 'USB-C 数据线', 
      sku: 'CB-005', 
      category: '配件', 
      quantity: 100, 
      safetyStock: 20,
      averageCost: 8.50
    },
  ],
  transactions: [
    { id: 't1', productId: '1', productName: '无线鼠标', type: 'IN', quantity: 50, timestamp: Date.now() - 10000000, user: '管理员', unitCost: 45.00 },
    { id: 't2', productId: '1', productName: '无线鼠标', type: 'OUT', quantity: 5, timestamp: Date.now() - 5000000, user: '员工' },
  ],
  inTransitItems: [
    {
      id: 'tr1',
      productId: '2',
      productName: '机械键盘',
      sku: 'MK-002',
      quantity: 20,
      unitCost: 118.00,
      trackingNumber: 'SF1234567890',
      status: 'pending',
      timestamp: Date.now() - 86400000,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b91add1?w=150&q=80'
    }
  ]
};

export const loadData = (): AppData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : INITIAL_DATA;
  } catch (error) {
    console.error('Failed to load data from storage', error);
    return INITIAL_DATA;
  }
};

export const saveData = (products: Product[], transactions: Transaction[], inTransitItems: InTransitItem[]) => {
  try {
    const data: AppData = { products, transactions, inTransitItems };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save data to storage', error);
  }
};
