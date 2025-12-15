import React, { useState } from 'react';
import { Product } from '../types';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X,
  Image as ImageIcon,
  Upload,
  MoreHorizontal
} from 'lucide-react';

interface ProductListProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export const ProductList: React.FC<ProductListProps> = ({ 
  products, 
  onAddProduct, 
  onUpdateProduct, 
  onDeleteProduct 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    quantity: 0,
    safetyStock: 0,
    image: '',
    averageCost: 0
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        sku: product.sku,
        category: product.category,
        quantity: product.quantity,
        safetyStock: product.safetyStock,
        image: product.image || '',
        averageCost: product.averageCost || 0
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        sku: '',
        category: '',
        quantity: 0,
        safetyStock: 5,
        image: '',
        averageCost: 0
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      onUpdateProduct({ ...editingProduct, ...formData });
    } else {
      onAddProduct(formData);
    }
    setIsModalOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = (id: string) => {
    // Explicit window confirm
    if (window.confirm('确定要删除这个商品吗？此操作无法撤销。')) {
      onDeleteProduct(id);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">商品管理</h2>
          <p className="text-gray-500 font-medium mt-1">管理您的库存目录</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-apple-blue text-white px-5 py-3.5 rounded-full hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/30 active:scale-95 duration-150 font-bold text-sm md:text-base"
        >
          <Plus className="w-5 h-5" strokeWidth={3} />
          添加商品
        </button>
      </div>

      {/* iOS Style Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input 
          type="text" 
          placeholder="搜索名称、SKU 或分类" 
          className="w-full pl-11 pr-4 py-3.5 bg-white border-none rounded-xl text-gray-900 placeholder-gray-400 focus:ring-4 focus:ring-blue-100 shadow-sm transition-all outline-none text-base"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* === Mobile Card View (Hidden on Desktop) === */}
      <div className="md:hidden space-y-4">
        {filteredProducts.length === 0 ? (
          <div className="text-center p-8 text-gray-400">无搜索结果</div>
        ) : (
          filteredProducts.map((product) => {
             const isLowStock = product.quantity <= product.safetyStock;
             return (
              <div key={product.id} className="bg-white p-4 rounded-[20px] shadow-sm flex flex-col gap-3">
                 <div className="flex items-start gap-4">
                    {/* Image */}
                    <div className="w-16 h-16 rounded-xl bg-gray-100 border border-gray-100 overflow-hidden shrink-0">
                      {product.image ? (
                        <img src={product.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon size={20} /></div>
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                         <h3 className="font-bold text-gray-900 text-lg leading-tight truncate pr-2">{product.name}</h3>
                         <span className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${isLowStock ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                           {isLowStock ? '库存紧张' : '充足'}
                         </span>
                      </div>
                      <div className="text-sm text-gray-500 font-mono mt-0.5">{product.sku}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-medium">{product.category}</span>
                      </div>
                    </div>
                 </div>

                 {/* Stats Row */}
                 <div className="flex items-center justify-between bg-gray-50/50 rounded-xl p-3">
                    <div className="text-center flex-1 border-r border-gray-200">
                       <div className="text-xs text-gray-400 font-medium">成本</div>
                       <div className="font-mono font-semibold text-gray-900">¥{(product.averageCost || 0).toFixed(0)}</div>
                    </div>
                    <div className="text-center flex-1">
                       <div className="text-xs text-gray-400 font-medium">当前库存</div>
                       <div className={`font-bold text-lg ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>{product.quantity}</div>
                    </div>
                 </div>

                 {/* Actions */}
                 <div className="flex gap-3 mt-1">
                   <button 
                     onClick={() => handleOpenModal(product)} 
                     className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold text-sm active:bg-blue-100"
                   >
                     <Edit2 size={16} /> 编辑
                   </button>
                   <button 
                     onClick={() => handleDelete(product.id)}
                     className="w-12 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 active:bg-red-50 active:text-red-500 transition-colors"
                   >
                     <Trash2 size={18} />
                   </button>
                 </div>
              </div>
             )
          })
        )}
      </div>

      {/* === Desktop Table View (Hidden on Mobile) === */}
      <div className="hidden md:block bg-white rounded-[24px] shadow-apple overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider w-20">图片</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">商品名称</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">SKU</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">分类</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-right">平均成本</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-center">库存</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-center">状态</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-gray-400 font-medium">
                    无搜索结果
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const isLowStock = product.quantity <= product.safetyStock;
                  return (
                    <tr key={product.id} className="hover:bg-gray-50/80 transition-colors group">
                      <td className="p-4">
                        <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="text-gray-300 w-6 h-6" />
                          )}
                        </div>
                      </td>
                      <td className="p-5 font-semibold text-gray-900">{product.name}</td>
                      <td className="p-5 text-gray-500 font-mono text-sm">{product.sku}</td>
                      <td className="p-5">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#F2F2F7] text-gray-600">
                          {product.category}
                        </span>
                      </td>
                      <td className="p-5 text-right font-mono text-gray-700">¥{(product.averageCost || 0).toFixed(2)}</td>
                      <td className="p-5 text-center font-bold text-gray-800">{product.quantity}</td>
                      <td className="p-5 text-center">
                        {isLowStock ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> 紧张
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-600">
                             <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> 充足
                          </span>
                        )}
                      </td>
                      <td className="p-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button 
                            onClick={() => handleOpenModal(product)}
                            className="p-2 text-gray-400 hover:text-apple-blue hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(product.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apple Style Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-end md:items-center justify-center z-50 p-0 md:p-4">
          <div className="bg-white rounded-t-[32px] md:rounded-[24px] shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in flex flex-col max-h-[90vh]">
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white/80 backdrop-blur sticky top-0 z-10">
              <h3 className="font-bold text-xl text-gray-900 tracking-tight">
                {editingProduct ? '编辑商品' : '新增商品'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto pb-safe">
              <div className="flex justify-center">
                 <div className="relative group cursor-pointer w-24 h-24">
                   <div className="w-full h-full rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                      {formData.image ? (
                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="text-gray-400 w-8 h-8" />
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
              
              <div className="space-y-4">
                <div>
                  <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">商品名称</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all font-medium text-base"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">SKU</label>
                    <input 
                      type="text" 
                      required
                      className="w-full px-4 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all font-mono text-base"
                      value={formData.sku}
                      onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">分类</label>
                    <input 
                      type="text" 
                      required
                      className="w-full px-4 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-base"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">库存</label>
                    <input 
                      type="number" 
                      min="0"
                      required
                      className="w-full px-3 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all font-bold text-center text-base"
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">预警值</label>
                    <input 
                      type="number" 
                      min="0"
                      required
                      className="w-full px-3 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all font-bold text-center text-base"
                      value={formData.safetyStock}
                      onChange={(e) => setFormData({...formData, safetyStock: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">成本</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.01"
                      required
                      className="w-full px-3 py-3.5 bg-[#F5F5F7] rounded-xl text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all font-bold text-center text-base"
                      value={formData.averageCost}
                      onChange={(e) => setFormData({...formData, averageCost: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-4 bg-gray-100 text-gray-700 rounded-2xl hover:bg-gray-200 font-bold transition-colors"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-4 bg-apple-blue text-white rounded-2xl hover:bg-blue-600 font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};