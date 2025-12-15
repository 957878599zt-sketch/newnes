import React, { useState } from 'react';
import { Transaction } from '../types';
import { 
  History, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Search,
  User,
  Clock
} from 'lucide-react';

interface OperationLogsProps {
  transactions: Transaction[];
}

export const OperationLogs: React.FC<OperationLogsProps> = ({ transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Sort by newest first
  const sortedTransactions = [...transactions].sort((a, b) => b.timestamp - a.timestamp);

  const filteredTransactions = sortedTransactions.filter(t => 
    t.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.user || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">操作记录</h2>
          <p className="text-gray-500 font-medium mt-1">查看所有出入库历史与操作人</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input 
          type="text" 
          placeholder="搜索商品或操作人" 
          className="w-full pl-11 pr-4 py-3.5 bg-white border-none rounded-xl text-gray-900 placeholder-gray-400 focus:ring-4 focus:ring-blue-100 shadow-sm transition-all outline-none text-base"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Mobile List View */}
      <div className="md:hidden space-y-3">
         {filteredTransactions.length === 0 ? (
           <div className="text-center p-8 text-gray-400">无记录</div>
         ) : (
           filteredTransactions.map(t => (
             <div key={t.id} className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${t.type === 'IN' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      {t.type === 'IN' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{t.productName}</div>
                    <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
                       <span>{new Date(t.timestamp).toLocaleDateString()} {new Date(t.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                       <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                       <span>{t.user}</span>
                    </div>
                  </div>
                </div>
                <div className={`text-lg font-bold ${t.type === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
                   {t.type === 'IN' ? '+' : '-'}{t.quantity}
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
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">时间</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">操作人</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider">商品名称</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-center">类型</th>
                <th className="p-5 font-semibold text-gray-400 text-xs uppercase tracking-wider text-right">数量</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-gray-400 font-medium">
                    无记录
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-5 text-gray-500 text-sm font-medium whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-gray-400" />
                        {new Date(t.timestamp).toLocaleString()}
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-2">
                         <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                           <User size={12} />
                         </div>
                         <span className="text-gray-900 font-medium text-sm">{t.user || '未知'}</span>
                      </div>
                    </td>
                    <td className="p-5 font-semibold text-gray-900">{t.productName}</td>
                    <td className="p-5 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        t.type === 'IN' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                      }`}>
                         {t.type === 'IN' ? <ArrowUpCircle size={14} /> : <ArrowDownCircle size={14} />}
                         {t.type === 'IN' ? '入库' : '出库'}
                      </span>
                    </td>
                    <td className={`p-5 text-right font-bold font-mono ${
                       t.type === 'IN' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {t.type === 'IN' ? '+' : '-'}{t.quantity}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};