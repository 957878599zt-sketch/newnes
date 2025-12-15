import React, { useState } from 'react';
import { 
  PieChart, 
  Package, 
  ArrowRightLeft, 
  Menu, 
  X, 
  Box,
  User,
  ShieldCheck,
  ChevronDown,
  LogOut,
  History,
  Truck,
  Banknote
} from 'lucide-react';
import { ViewState, UserRole } from '../types';

interface LayoutProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  userRole: UserRole;
  onToggleRole: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ 
  currentView, 
  onChangeView, 
  userRole, 
  onToggleRole, 
  children 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: '图表总览', icon: PieChart },
    { id: 'products', label: '商品管理', icon: Package },
    { id: 'transactions', label: '出入库操作', icon: ArrowRightLeft },
    { id: 'transit', label: '在途物资', icon: Truck },
    { id: 'reports', label: '财务报表', icon: Banknote },
    { id: 'logs', label: '操作记录', icon: History },
  ] as const;

  const handleNavClick = (view: ViewState) => {
    onChangeView(view);
    setIsMobileMenuOpen(false);
  };

  const handleToggleRole = () => {
    onToggleRole();
    setIsUserMenuOpen(false);
  };

  return (
    // Use h-dvh for better mobile browser support (addresses address bar resizing)
    <div className="flex h-dvh bg-[#F5F5F7] overflow-hidden font-sans">
      {/* Sidebar for Desktop (Narrower w-52) */}
      <aside className="hidden md:flex flex-col w-52 bg-[#F2F2F7]/80 backdrop-blur-xl border-r border-gray-200/50 pt-8 pb-6 px-3 transition-all duration-300">
        <div className="flex items-center gap-3 px-3 mb-10">
          <div className="w-8 h-8 bg-apple-blue rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 text-white shrink-0">
            <Box className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-gray-900 whitespace-nowrap">潮猩仓库</h1>
        </div>
        
        <nav className="flex-1 space-y-1">
          <div className="px-3 text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">菜单</div>
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id as ViewState)}
                className={`flex items-center w-full px-3 py-2.5 rounded-xl transition-all duration-200 ease-out group ${
                  isActive
                    ? 'bg-white shadow-sm text-apple-blue font-medium' 
                    : 'text-gray-500 hover:bg-black/5 hover:text-gray-900'
                }`}
              >
                <item.icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-apple-blue' : 'text-gray-400 group-hover:text-gray-600'}`} />
                <span className="text-[13px] font-medium">{item.label}</span>
              </button>
            )
          })}
        </nav>
        
        {/* User Role Switcher */}
        <div className="relative mt-auto">
          <button 
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/50 transition-colors"
          >
            {/* Different Avatar based on Role */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm transition-colors duration-300 ${userRole === 'admin' ? 'bg-gray-800' : 'bg-blue-500'}`}>
              {userRole === 'admin' ? <ShieldCheck size={14} /> : <User size={14} />}
            </div>
            <div className="flex-1 text-left overflow-hidden">
              <p className="text-[13px] font-semibold text-gray-900 truncate">当前用户</p>
              <p className="text-[11px] text-gray-500 truncate">{userRole === 'admin' ? '管理员' : '普通员工'}</p>
            </div>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute bottom-full left-0 w-full mb-2 bg-white rounded-xl shadow-apple border border-gray-100 p-1 animate-scale-in origin-bottom z-50">
              <button 
                onClick={handleToggleRole}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              >
                <ArrowRightLeft size={14} />
                切换为 {userRole === 'admin' ? '员工' : '管理员'}
              </button>
              <div className="h-px bg-gray-100 my-1" />
              <button className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2">
                <LogOut size={14} />
                退出登录
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header with Safe Area support */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 glass sticky top-0 z-30 pt-safe">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-apple-blue rounded-lg flex items-center justify-center text-white shadow-sm">
              <Box className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight">潮猩仓库</h1>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="p-2 -mr-2 text-gray-500 hover:text-apple-blue active:opacity-60 transition-colors"
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute inset-0 bg-[#F5F5F7] z-20 pt-[calc(env(safe-area-inset-top)+60px)] px-4 space-y-3 animate-fade-in pb-safe overflow-y-auto">
             {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id as ViewState)}
                className={`flex items-center w-full px-5 py-4 rounded-2xl transition-all ${
                  currentView === item.id 
                    ? 'bg-white shadow-apple text-apple-blue' 
                    : 'bg-white/40 text-gray-500'
                }`}
              >
                <item.icon className="w-6 h-6 mr-4" />
                <span className="font-semibold text-lg">{item.label}</span>
              </button>
            ))}
            <div className="mt-8 pt-8 border-t border-gray-200">
               <button onClick={handleToggleRole} className="w-full flex items-center justify-center gap-2 py-4 bg-white rounded-2xl font-bold text-gray-900 shadow-sm">
                  {userRole === 'admin' ? <ShieldCheck size={20} /> : <User size={20} />}
                  切换角色 ({userRole === 'admin' ? '管理员' : '员工'})
               </button>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-auto p-4 md:p-8 scroll-smooth pb-safe">
          <div className="max-w-6xl mx-auto h-full animate-fade-in pb-10 md:pb-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};