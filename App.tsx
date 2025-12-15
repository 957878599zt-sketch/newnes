import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ProductList } from './components/ProductList';
import { TransactionForm } from './components/TransactionForm';
import { OperationLogs } from './components/OperationLogs';
import { InTransit } from './components/InTransit';
import { FinancialReports } from './components/FinancialReports';
import { Product, Transaction, ViewState, TransactionType, UserRole, InTransitItem } from './types';
import { loadData, saveData } from './services/storage';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inTransitItems, setInTransitItems] = useState<InTransitItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('admin');

  // Load data on mount
  useEffect(() => {
    const data = loadData();
    setProducts(data.products);
    setTransactions(data.transactions);
    setInTransitItems(data.inTransitItems || []);
    setIsLoaded(true);
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (isLoaded) {
      saveData(products, transactions, inTransitItems);
    }
  }, [products, transactions, inTransitItems, isLoaded]);

  const toggleUserRole = () => {
    setUserRole(prev => prev === 'admin' ? 'staff' : 'admin');
  };

  // Actions
  const handleAddProduct = (newProduct: Omit<Product, 'id'>) => {
    const product: Product = {
      ...newProduct,
      id: crypto.randomUUID(),
    };
    setProducts([...products, product]);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const handleAddTransaction = (productId: string, type: TransactionType, quantity: number, unitCost: number = 0): boolean => {
    const product = products.find(p => p.id === productId);
    if (!product) return false;

    if (type === 'OUT' && product.quantity < quantity) {
      return false; // Insufficient stock
    }

    // Weighted Average Cost Calculation for Inbound
    let newAverageCost = product.averageCost || 0;
    if (type === 'IN' && unitCost >= 0) {
       const totalValue = (product.quantity * (product.averageCost || 0)) + (quantity * unitCost);
       const totalQuantity = product.quantity + quantity;
       newAverageCost = totalQuantity > 0 ? totalValue / totalQuantity : unitCost;
    }

    const newQuantity = type === 'IN' 
      ? product.quantity + quantity 
      : product.quantity - quantity;

    // Update Product
    const updatedProduct = { 
      ...product, 
      quantity: newQuantity,
      averageCost: newAverageCost
    };
    setProducts(products.map(p => p.id === productId ? updatedProduct : p));

    // Record User Name based on Role
    const userName = userRole === 'admin' ? '管理员' : '员工';

    // Add Transaction
    const transaction: Transaction = {
      id: crypto.randomUUID(),
      productId,
      productName: product.name,
      type,
      quantity,
      timestamp: Date.now(),
      user: userName,
      unitCost: type === 'IN' ? unitCost : undefined
    };
    setTransactions([...transactions, transaction]);

    return true;
  };

  // In Transit Logic
  const handleAddInTransit = (itemData: Omit<InTransitItem, 'id' | 'timestamp' | 'status' | 'productName' | 'sku' | 'image'>) => {
    const product = products.find(p => p.id === itemData.productId);
    if (!product) return;

    const newItem: InTransitItem = {
      id: crypto.randomUUID(),
      ...itemData,
      productName: product.name,
      sku: product.sku,
      image: product.image,
      status: 'pending',
      timestamp: Date.now()
    };

    setInTransitItems([...inTransitItems, newItem]);
  };

  const handleConfirmReceipt = (item: InTransitItem) => {
    // Perform inbound transaction
    const success = handleAddTransaction(item.productId, 'IN', item.quantity, item.unitCost);
    
    if (success) {
      // Remove from pending list (or mark as received if you want to keep history, here we remove for simplicity or filter out)
      setInTransitItems(inTransitItems.filter(i => i.id !== item.id));
    }
  };

  if (!isLoaded) {
    return <div className="flex h-screen items-center justify-center bg-gray-50">正在加载资源...</div>;
  }

  return (
    <Layout 
      currentView={currentView} 
      onChangeView={setCurrentView}
      userRole={userRole}
      onToggleRole={toggleUserRole}
    >
      {currentView === 'dashboard' && (
        <Dashboard products={products} transactions={transactions} />
      )}
      {currentView === 'products' && (
        <ProductList 
          products={products}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
        />
      )}
      {currentView === 'transactions' && (
        <TransactionForm 
          products={products}
          onAddTransaction={handleAddTransaction}
          onAddProduct={handleAddProduct}
        />
      )}
      {currentView === 'transit' && (
        <InTransit 
          products={products}
          inTransitItems={inTransitItems}
          onAddInTransit={handleAddInTransit}
          onConfirmReceipt={handleConfirmReceipt}
        />
      )}
      {currentView === 'reports' && (
        <FinancialReports 
          products={products}
          inTransitItems={inTransitItems}
        />
      )}
      {currentView === 'logs' && (
        <OperationLogs transactions={transactions} />
      )}
    </Layout>
  );
};

export default App;
