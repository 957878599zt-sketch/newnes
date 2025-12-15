import React, { useState } from 'react';
import { InTransitItem, Product } from '../types';
import { 
  Truck, 
  Plus, 
  Search, 
  CheckCircle2, 
  Package, 
  X,
  ClipboardList,
  Calendar
} from 'lucide-react';

interface InTransitProps {
  products: Product[];
  inTransitItems: InTransitItem[];
  onAddInTransit: (item: Omit<InTransitItem, 'id' | 'timestamp' | 'status' | 'productName' | 'sku' | 'image'>) => void;
  onConfirmReceipt: (item: InTransitItem) => void;
}

export const InTransit: React.FC<InTransitProps> = ({ 
  products, 
  inTransitItems, 
  onAddInTransit,
  onConfirmReceipt
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    productId: '',
    quantity: 0,
    unitCost: 0,
    trackingNumber: ''
  });

  const pendingItems = inTransitItems.filter(item => item.status === 'pending');
  const filteredItems = pendingItems.filter(item => 
    item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.productId && formData.quantity > 0) {
      onAddInTransit(formData);
      setIsModalOpen(false);
      setFormData({ productId: '', quantity: 0, unitCost: 0, trackingNumber: '' });
    }
  };

  const selectedProduct = products.find(p => p.id === formData.productId);

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">在途物资</h2>
          <p className="text-gray-500 font-medium mt-1">跟踪物流与待入库商品</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-apple-blue text-white px-5 py-3.5 rounded-full hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/30 active:scale-95 duration-150 font-bold text-sm md:text-base"
        >
          <Plus className="w-5 h-5" strokeWidth={2.5} />
          登记发货
        </button>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input 
          type="text" 
          placeholder="搜索物流单号、商品名称或 SKU" 
          className="w-full pl-11 pr-4 py-3.5 bg-white border-none rounded-xl text-gray-900 placeholder-gray-400 focus:ring-4 focus:ring-blue-100 shadow-sm transition-all outline-none text-base"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredItems.length === 0 ? (
          <div className="text-center p-8 text-gray-400">无在途物资</div>
        ) : (
          filteredItems.map(item => (
            <div key={item.id} className="bg-white p-5 rounded-[20px] shadow-sm flex flex-col gap-4">
               <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-lg">
                    <Truck size={14} className="text-blue-600" />
                    <span className="text-blue-700 font-mono text-xs font-bold">{item.trackingNumber}</span>
                  </div>
                  <div className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(item.timestamp).toLocaleDateString()}
                  </div>
               </div>

               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gray-100 border border-gray-100 overflow-hidden shrink-0">
                      {item.image ? (
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300"><Package size={20} /></div>
                      )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{item.productName}</h3>
                    <p className="text-xs text-gray-500 font-mono">Qty: {item.quantity}</p>
                  </div>
               </div>

               <div className="flex items-center gap-3">
                 <div className="flex-1 bg-gray-50 rounded-xl p-2.5 text-center">
                    <span className="block text-[10px] text-gray-400 uppercase font-bold">单价</span>
                    <span className="font-mono font-medium">¥{item.unitCost}</span>
                 </div>
                 <button 
                   onClick={() => onConfirmReceipt(item)}
                   className="flex-[2] py-2.5 bg-green-500 text-white rounded-xl font-bold text-sm shadow-md shadow-green-500/20 active:scale-95 transition-transform flex items-center justify-center gap-2"
                 >
                   <CheckCircle2 size={16} /> 确认收货
                 </button>
               </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-[24px] shadow-apple overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">物流单号</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">商品信息</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-right">采购数量</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-right">进货单价</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-gray-400 font-medium">
                    {searchTerm ? '无匹配记录' : '暂无在途物资'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-5">
                       <div className="flex items-center gap-2">
                          <Truck size={16} className="text-blue-500" />
                          <span className="font-mono text-sm text-gray-700 font-medium bg-gray-100 px-2 py-1 rounded-md">{item.trackingNumber}</span>
                       </div>
                       <div className="text-xs text-gray-400 mt-1 pl-6">
                         {new Date(item.timestamp).toLocaleDateString()}
                       </div>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                          {item.image ? (
                            <img src={item.image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Package className="text-gray-300 w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{item.productName}</div>
                          <div className="text-xs text-gray-500 font-mono">{item.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-right font-bold text-gray-900">{item.quantity}</td>
                    <td className="p-5 text-right font-medium text-gray-600">¥ {item.unitCost.toFixed(2)}</td>
                    <td className="p-5 text-right">
                      <button 
                        onClick={() => onConfirmReceipt(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-green-500/20 active:scale-95"
                      >
                        <CheckCircle2 size={16} />
                        确认收货
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-end md:items-center justify-center z-50 p-0 md:p-4">
          <div className="bg-white rounded-t-[32px] md:rounded-[24px] shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in flex flex-col max-h-[90vh]">
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white/80 backdrop-blur sticky top-0 z-10">
              <h3 className="font-bold text-xl text-gray-900 tracking-tight">登记在途物资</h3>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto pb-safe">
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">选择商品</label>
                <select
                  required
                  value={formData.productId}
                  onChange={(e) => setFormData({...formData, productId: e.target.value})}
                  className="w-full px-4 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-base"
                >
                  <option value="">-- 请选择 --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (当前库存: {p.quantity})</option>
                  ))}
                </select>
              </div>

              {selectedProduct && (
                 <div className="bg-blue-50 p-3 rounded-xl flex items-center gap-3">
                    <div className="text-blue-600 font-medium text-sm">
                       当前平均成本: <span className="font-bold">¥ {selectedProduct.averageCost?.toFixed(2) || '0.00'}</span>
                    </div>
                 </div>
              )}

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">采购数量</label>
                  <input 
                    type="number" 
                    min="1"
                    required
                    className="w-full px-4 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 font-bold focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-base"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">进货单价 (元)</label>
                  <input 
                    type="number" 
                    min="0"
                    step="0.01"
                    required
                    className="w-full px-4 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 font-bold focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-base"
                    value={formData.unitCost}
                    onChange={(e) => setFormData({...formData, unitCost: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">物流单号</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ClipboardList className="h-5 w-5 text-gray-400" />
                  </div>
                  <input 
                    type="text" 
                    required
                    placeholder="输入快递单号"
                    className="w-full pl-10 pr-4 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 font-mono focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-base"
                    value={formData.trackingNumber}
                    onChange={(e) => setFormData({...formData, trackingNumber: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  className="w-full py-4 bg-apple-blue text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-all active:scale-95"
                >
                  添加至在途列表
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};