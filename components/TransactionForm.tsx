import React, { useState, useEffect } from 'react';
import { Product, TransactionType } from '../types';
import { 
  ArrowRightLeft, 
  CheckCircle2, 
  X,
  Image as ImageIcon,
  Upload
} from 'lucide-react';

interface TransactionFormProps {
  products: Product[];
  onAddTransaction: (productId: string, type: TransactionType, quantity: number, unitCost?: number) => boolean;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ products, onAddTransaction, onAddProduct }) => {
  const [productId, setProductId] = useState('');
  const [type, setType] = useState<TransactionType>('IN');
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState<number>(0);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // New Product Modal State
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [newProductData, setNewProductData] = useState({
    name: '',
    sku: '',
    category: '未分类',
    quantity: 0,
    safetyStock: 10,
    image: '',
    averageCost: 0
  });

  const selectedProduct = products.find(p => p.id === productId);

  // Set default cost when product is selected
  useEffect(() => {
    if (selectedProduct && type === 'IN') {
      // Default to current average cost, but allow user to change
      setUnitCost(selectedProduct.averageCost || 0);
    }
  }, [selectedProduct, type]);

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'NEW_PRODUCT') {
      setIsNewProductModalOpen(true);
      setProductId(''); 
    } else {
      setProductId(val);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProductData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    onAddProduct(newProductData);
    setIsNewProductModalOpen(false);
    setNewProductData({
      name: '',
      sku: '',
      category: '未分类',
      quantity: 0,
      safetyStock: 10,
      image: '',
      averageCost: 0
    });
    setSuccessMsg('新商品已创建，请在列表中选择');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!productId) {
      setErrorMsg('请选择一个商品');
      return;
    }
    if (quantity <= 0) {
      setErrorMsg('数量必须大于 0');
      return;
    }
    if (type === 'IN' && unitCost < 0) {
      setErrorMsg('单价不能小于 0');
      return;
    }

    const success = onAddTransaction(productId, type, quantity, unitCost);
    
    if (success) {
      setSuccessMsg(`成功${type === 'IN' ? '入库' : '出库'} ${quantity} 件`);
      setQuantity(1);
      setTimeout(() => setSuccessMsg(''), 3000);
    } else {
      setErrorMsg('操作失败：库存不足');
    }
  };

  return (
    <div className="flex justify-center items-start pt-4 animate-fade-in">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight">出入库登记</h2>
          <p className="text-gray-500 font-medium">快速记录库存变动与成本</p>
        </div>

        <div className="bg-white rounded-[32px] shadow-apple p-2">
          {/* iOS Segmented Control */}
          <div className="flex bg-[#E5E5EA] p-1.5 rounded-[20px] mb-8 relative">
            <div 
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-[16px] shadow-sm transition-all duration-300 ease-out ${
                type === 'OUT' ? 'translate-x-[calc(100%+6px)]' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => setType('IN')}
              className={`flex-1 relative z-10 py-2.5 text-sm font-semibold rounded-[16px] transition-colors ${
                type === 'IN' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              入库 (+)
            </button>
            <button
              type="button"
              onClick={() => setType('OUT')}
              className={`flex-1 relative z-10 py-2.5 text-sm font-semibold rounded-[16px] transition-colors ${
                type === 'OUT' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              出库 (-)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 pb-8 space-y-6">
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-gray-500 uppercase tracking-wide ml-1">选择商品</label>
                <div className="relative">
                   <select
                    value={productId}
                    onChange={handleProductChange}
                    className="w-full px-5 py-4 bg-[#F5F5F7] rounded-2xl text-gray-900 font-medium appearance-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all cursor-pointer"
                  >
                    <option value="">点击选择...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} — 库存: {p.quantity} {type === 'IN' ? `(均价: ¥${p.averageCost?.toFixed(2)})` : ''}
                      </option>
                    ))}
                    <option value="NEW_PRODUCT" className="text-blue-600 font-bold">+ 新增商品...</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-gray-500 uppercase tracking-wide ml-1">变动数量</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                      className="w-full px-5 py-4 bg-[#F5F5F7] rounded-2xl text-gray-900 font-bold text-lg focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    />
                    {selectedProduct && type === 'OUT' && (
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xs font-semibold text-gray-400 bg-white px-2 py-1 rounded-md">
                        上限: {selectedProduct.quantity}
                      </div>
                    )}
                  </div>
                </div>

                {/* Unit Cost Input - Only for IN */}
                {type === 'IN' && (
                  <div className="space-y-1.5 animate-fade-in">
                    <label className="block text-[13px] font-semibold text-gray-500 uppercase tracking-wide ml-1">进货单价 (元)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={unitCost}
                      onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-5 py-4 bg-[#F5F5F7] rounded-2xl text-gray-900 font-bold text-lg focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Feedback Messages */}
            {errorMsg && (
              <div className="p-4 rounded-2xl bg-red-50 text-red-600 text-sm font-medium flex items-center gap-2 animate-scale-in">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="p-4 rounded-2xl bg-green-50 text-green-700 text-sm font-medium flex items-center gap-2 animate-scale-in">
                <CheckCircle2 className="w-5 h-5" />
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-4 rounded-2xl text-white font-bold text-lg shadow-lg transition-all active:scale-95 duration-200 ${
                type === 'IN' 
                  ? 'bg-apple-blue shadow-blue-500/30 hover:bg-blue-600' 
                  : 'bg-[#FF3B30] shadow-red-500/30 hover:bg-red-600'
              }`}
            >
              确认提交
            </button>
          </form>
        </div>

        {selectedProduct && type === 'IN' && quantity > 0 && (
          <div className="text-center p-4 bg-blue-50 rounded-[20px] text-blue-800 text-sm">
             <div className="font-semibold mb-1">成本预测</div>
             <div>当前均价: ¥{selectedProduct.averageCost?.toFixed(2) || '0.00'}</div>
             <div>
                入库后预估均价: 
                <span className="font-bold ml-1">
                  ¥ {(((selectedProduct.quantity * (selectedProduct.averageCost || 0)) + (quantity * unitCost)) / (selectedProduct.quantity + quantity)).toFixed(2)}
                </span>
             </div>
          </div>
        )}
      </div>

      {/* Simplified New Product Modal */}
      {isNewProductModalOpen && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-sm overflow-hidden animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-lg text-gray-900">快速新增商品</h3>
              <button onClick={() => setIsNewProductModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="p-6 space-y-4">
              <div className="flex justify-center">
                 <div className="relative group cursor-pointer w-20 h-20">
                   <div className="w-full h-full rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                      {newProductData.image ? (
                        <img src={newProductData.image} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="text-gray-400 w-6 h-6" />
                      )}
                   </div>
                   <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                   />
                 </div>
              </div>

              <div>
                <input 
                  type="text" 
                  placeholder="商品名称" 
                  required
                  className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20"
                  value={newProductData.name}
                  onChange={(e) => setNewProductData({...newProductData, name: e.target.value})}
                />
              </div>
              <div className="flex gap-3">
                 <input 
                  type="text" 
                  placeholder="SKU" 
                  required
                  className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
                  value={newProductData.sku}
                  onChange={(e) => setNewProductData({...newProductData, sku: e.target.value})}
                />
                 <input 
                  type="text" 
                  placeholder="分类" 
                  required
                  className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
                  value={newProductData.category}
                  onChange={(e) => setNewProductData({...newProductData, category: e.target.value})}
                />
              </div>
              <div className="flex gap-3">
                 <div>
                    <label className="text-xs text-gray-400 ml-1">初始库存</label>
                    <input 
                      type="number" 
                      min="0"
                      className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 font-bold"
                      value={newProductData.quantity}
                      onChange={(e) => setNewProductData({...newProductData, quantity: parseInt(e.target.value) || 0})}
                    />
                 </div>
                 <div>
                    <label className="text-xs text-gray-400 ml-1">初始成本</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 font-bold"
                      value={newProductData.averageCost}
                      onChange={(e) => setNewProductData({...newProductData, averageCost: parseFloat(e.target.value) || 0})}
                    />
                 </div>
               </div>
               <button type="submit" className="w-full py-3 bg-apple-blue text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors">
                 创建并返回
               </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
