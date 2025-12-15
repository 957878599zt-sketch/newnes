import React, { useMemo } from 'react';
import { Product, InTransitItem } from '../types';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis 
} from 'recharts';
import { 
  Banknote, 
  Wallet, 
  Truck, 
  TrendingUp,
  Coins
} from 'lucide-react';

interface FinancialReportsProps {
  products: Product[];
  inTransitItems: InTransitItem[];
}

export const FinancialReports: React.FC<FinancialReportsProps> = ({ products, inTransitItems }) => {
  // --- Core Financial Calculations ---
  
  // 1. Total Inventory Value (Current Stock)
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.quantity * (p.averageCost || 0)), 0);

  // 2. In-Transit Value (Pending Stock)
  const pendingItems = inTransitItems.filter(i => i.status === 'pending');
  const totalTransitValue = pendingItems.reduce((acc, i) => acc + (i.quantity * i.unitCost), 0);

  // 3. Total Asset Value
  const totalAssetValue = totalInventoryValue + totalTransitValue;

  // 4. Average Unit Cost across all inventory
  const totalQuantity = products.reduce((acc, p) => acc + p.quantity, 0);
  const averageUnitCost = totalQuantity > 0 ? totalInventoryValue / totalQuantity : 0;

  // --- Chart Data Preparation ---

  // 1. Value by Category (Pie Chart)
  const categoryValueData = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach(p => {
      const val = p.quantity * (p.averageCost || 0);
      map.set(p.category, (map.get(p.category) || 0) + val);
    });
    
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [products]);

  // 2. Top 5 Most Valuable Items (Bar Chart)
  const topValueItems = useMemo(() => {
    return [...products]
      .map(p => ({
        name: p.name,
        value: p.quantity * (p.averageCost || 0),
        stock: p.quantity
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [products]);

  // Colors for charts
  const COLORS = ['#007AFF', '#34C759', '#FF9500', '#AF52DE', '#FF3B30', '#5856D6'];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">财务报表</h2>
        <p className="text-gray-500 font-medium">资金占用与库存资产分析</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <ReportCard 
          title="总资产价值" 
          value={formatCurrency(totalAssetValue)} 
          subtitle="含库存与在途"
          icon={Wallet} 
          color="blue" 
        />
        <ReportCard 
          title="库存商品价值" 
          value={formatCurrency(totalInventoryValue)} 
          subtitle="当前仓库现货"
          icon={Banknote} 
          color="green" 
        />
        <ReportCard 
          title="在途物资价值" 
          value={formatCurrency(totalTransitValue)} 
          subtitle="已采购未入库"
          icon={Truck} 
          color="orange" 
        />
        <ReportCard 
          title="平均单品成本" 
          value={new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(averageUnitCost)} 
          subtitle="加权平均值"
          icon={Coins} 
          color="purple" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Distribution */}
        <div className="bg-white p-8 rounded-[32px] shadow-apple flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-2">资金分布 (按分类)</h3>
          <p className="text-sm text-gray-500 mb-6">哪类商品占用了最多的资金？</p>
          
          <div className="flex-1 min-h-[300px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryValueData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryValueData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   formatter={(value: number) => formatCurrency(value)}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-sm text-gray-400 font-medium">总计</span>
              <span className="text-xl font-bold text-gray-900">{formatCurrency(totalInventoryValue)}</span>
            </div>
          </div>
          
          {/* Legend */}
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            {categoryValueData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span className="text-gray-600 font-medium">{entry.name}</span>
                <span className="text-gray-400">{((entry.value / totalInventoryValue) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Value Items */}
        <div className="bg-white p-8 rounded-[32px] shadow-apple flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-2">库存资产 TOP 5</h3>
          <p className="text-sm text-gray-500 mb-6">单品资产价值 = 库存数量 × 平均成本</p>
          
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topValueItems} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  tick={{fontSize: 13, fill: '#6B7280', fontWeight: 500}} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                   cursor={{fill: '#F9FAFB', radius: 8}}
                   formatter={(value: number) => formatCurrency(value)}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 20px rgba(0,0,0,0.08)', fontSize: '12px' }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
                  {topValueItems.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportCard = ({ title, value, subtitle, icon: Icon, color }: any) => {
  const colorMap: any = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
    green: { bg: 'bg-green-50', text: 'text-green-600' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600' },
  };

  const theme = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-white p-6 rounded-[24px] shadow-apple flex items-start gap-4 transition-transform duration-300 hover:scale-[1.02]">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${theme.bg} ${theme.text}`}>
        <Icon size={24} strokeWidth={2.5} />
      </div>
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 tracking-tight leading-none mb-1">{value}</h3>
        <p className="text-[11px] text-gray-400 font-medium">{subtitle}</p>
      </div>
    </div>
  );
};
