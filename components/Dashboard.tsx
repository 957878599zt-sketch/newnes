import React, { useState, useMemo } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  Package, 
  AlertTriangle, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Activity,
  Calendar,
  TrendingUp,
  Banknote
} from 'lucide-react';
import { Product, Transaction } from '../types';

interface DashboardProps {
  products: Product[];
  transactions: Transaction[];
}

export const Dashboard: React.FC<DashboardProps> = ({ products, transactions }) => {
  const [dateRange, setDateRange] = useState<7 | 30>(7);
  const [selectedProductId, setSelectedProductId] = useState<string>('ALL');

  const totalProducts = products.length;
  const totalStock = products.reduce((acc, p) => acc + p.quantity, 0);
  const lowStockProducts = products.filter(p => p.quantity <= p.safetyStock);
  const recentTransactions = [...transactions].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

  const stockRankData = products
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 7)
    .map(p => ({
      name: p.name,
      stock: p.quantity,
      safety: p.safetyStock
    }));

  // Helper to get product cost efficiently
  const productCostMap = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach(p => map.set(p.id, p.averageCost || 0));
    return map;
  }, [products]);

  // --- Chart Data Preparation ---
  const { chartData, valueChartData } = useMemo(() => {
    const days = dateRange;
    const stockData = [];
    const valueData = [];
    const now = new Date();
    
    // Generate last N days
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
      
      // Filter transactions for this day
      const dayTransactions = transactions.filter(t => {
        const tDate = new Date(t.timestamp);
        const isSameDay = tDate.getDate() === d.getDate() && 
                          tDate.getMonth() === d.getMonth() && 
                          tDate.getFullYear() === d.getFullYear();
        
        const isProductMatch = selectedProductId === 'ALL' || t.productId === selectedProductId;
        return isSameDay && isProductMatch;
      });

      // 1. Stock Quantity Data
      const inQty = dayTransactions.filter(t => t.type === 'IN').reduce((acc, t) => acc + t.quantity, 0);
      const outQty = dayTransactions.filter(t => t.type === 'OUT').reduce((acc, t) => acc + t.quantity, 0);

      stockData.push({
        date: dateStr,
        入库: inQty,
        出库: outQty
      });

      // 2. Outbound Value Data (Approximation based on current avg cost)
      const dailyOutValue = dayTransactions
        .filter(t => t.type === 'OUT')
        .reduce((acc, t) => {
          const cost = productCostMap.get(t.productId) || 0;
          return acc + (t.quantity * cost);
        }, 0);

      valueData.push({
        date: dateStr,
        value: dailyOutValue
      });
    }
    return { chartData: stockData, valueChartData: valueData };
  }, [transactions, dateRange, selectedProductId, productCostMap]);

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header Section - Stacked on Mobile */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">图表总览</h2>
          <p className="text-gray-500 font-medium text-sm md:text-base">业务数据透视</p>
        </div>
        
        {/* Filters */}
        <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
           <select 
             value={selectedProductId}
             onChange={(e) => setSelectedProductId(e.target.value)}
             className="flex-1 bg-transparent text-sm font-semibold text-gray-700 py-2 pl-2 pr-8 rounded-xl outline-none border-b xs:border-b-0 xs:border-r border-gray-100 cursor-pointer"
           >
             <option value="ALL">全部商品</option>
             {products.map(p => (
               <option key={p.id} value={p.id}>{p.name}</option>
             ))}
           </select>
           <div className="flex bg-gray-100 rounded-xl p-1 shrink-0">
             <button 
                onClick={() => setDateRange(7)}
                className={`flex-1 xs:flex-none px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${dateRange === 7 ? 'bg-white shadow-sm text-apple-blue' : 'text-gray-500 hover:text-gray-900'}`}
             >
               7天
             </button>
             <button 
                onClick={() => setDateRange(30)}
                className={`flex-1 xs:flex-none px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${dateRange === 30 ? 'bg-white shadow-sm text-apple-blue' : 'text-gray-500 hover:text-gray-900'}`}
             >
               30天
             </button>
           </div>
        </div>
      </div>

      {/* Stats Cards - Grid Layout Optimization */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
        <StatsCard title="商品总数" value={totalProducts} icon={Package} color="blue" />
        <StatsCard title="库存总量" value={totalStock} icon={Activity} color="green" />
        <StatsCard title="预警商品" value={lowStockProducts.length} icon={AlertTriangle} color="orange" />
        <StatsCard title="总操作数" value={transactions.length} icon={ArrowUpCircle} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Stock Trend Chart (Quantity) */}
        <div className="bg-white p-5 md:p-8 rounded-[24px] md:rounded-[32px] shadow-apple">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <h3 className="text-base md:text-lg font-bold text-gray-900">
                库存变动
              </h3>
            </div>
            {/* Simple Legend */}
            <div className="flex gap-3 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#34C759]"></span>
                <span className="text-gray-500">入</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FF3B30]"></span>
                <span className="text-gray-500">出</span>
              </div>
            </div>
          </div>
          
          <div className="h-[200px] md:h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34C759" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#34C759" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF3B30" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#FF3B30" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fill: '#9CA3AF'}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fill: '#9CA3AF'}} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.08)', fontSize: '12px' }}
                  cursor={{ stroke: '#E5E7EB', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="入库" 
                  stroke="#34C759" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorIn)" 
                  animationDuration={1000}
                />
                <Area 
                  type="monotone" 
                  dataKey="出库" 
                  stroke="#FF3B30" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorOut)" 
                  animationDuration={1000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Value Trend Chart (Money) */}
        <div className="bg-white p-5 md:p-8 rounded-[24px] md:rounded-[32px] shadow-apple">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-gray-400" />
              <h3 className="text-base md:text-lg font-bold text-gray-900">
                出库价值 (CNY)
              </h3>
            </div>
             <div className="flex gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0071e3]"></span>
                <span className="text-gray-500">消耗</span>
              </div>
            </div>
          </div>
          
          <div className="h-[200px] md:h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={valueChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fill: '#9CA3AF'}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fill: '#9CA3AF'}} 
                />
                <Tooltip 
                  formatter={(value: number) => `¥${value.toFixed(2)}`}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.08)', fontSize: '12px' }}
                  cursor={{ stroke: '#E5E7EB', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  name="出库价值"
                  stroke="#0071e3" 
                  strokeWidth={3}
                  dot={{ r: 0 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  animationDuration={1500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Rank Chart */}
        <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-[24px] md:rounded-[32px] shadow-apple">
          <h3 className="text-lg font-bold text-gray-900 mb-6 tracking-tight">库存量 TOP 7</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockRankData} layout="vertical" margin={{ left: 20, right: 20, bottom: -10 }}>
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={90} 
                  tick={{fontSize: 12, fill: '#6B7280', fontWeight: 500}} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                   cursor={{fill: '#F9FAFB', radius: 8}}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 20px rgba(0,0,0,0.08)', fontSize: '12px' }}
                />
                <Bar dataKey="stock" radius={[0, 4, 4, 0]} barSize={12}>
                  {stockRankData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.stock <= entry.safety ? '#FF3B30' : '#1D1D1F'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white p-6 md:p-8 rounded-[24px] md:rounded-[32px] shadow-apple flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-gray-900 mb-6 tracking-tight">最近动态</h3>
          <div className="space-y-3 overflow-y-auto flex-1 pr-2 custom-scrollbar">
            {recentTransactions.length === 0 ? (
               <div className="flex-1 flex items-center justify-center text-gray-400">
                  <p>暂无记录</p>
               </div>
            ) : (
              recentTransactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F9FAFB] hover:bg-[#F3F4F6] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${t.type === 'IN' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      {t.type === 'IN' ? <ArrowUpCircle size={16} /> : <ArrowDownCircle size={16} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 leading-tight truncate">{t.productName}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5 font-medium">{new Date(t.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold shrink-0 ${t.type === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
                    {t.type === 'IN' ? '+' : '-'}{t.quantity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, icon: Icon, color }: any) => {
  const colorMap: any = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
    green: { bg: 'bg-green-50', text: 'text-green-600' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600' },
  };

  const theme = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-white p-4 md:p-5 rounded-[20px] md:rounded-[24px] shadow-apple flex items-center gap-3 md:gap-4 transition-transform duration-300 hover:scale-[1.02]">
      <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center shrink-0 ${theme.bg} ${theme.text}`}>
        <Icon size={20} strokeWidth={2.5} className="md:w-[22px] md:h-[22px]" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-gray-400 mb-0.5 truncate">{title}</p>
        <h3 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight truncate">{value}</h3>
      </div>
    </div>
  );
}