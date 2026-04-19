import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, User, BookOpen, LogOut, Package, LayoutDashboard, ChevronDown, UserCircle } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useSearchStore } from '../../store/useSearchStore';
import { logout } from '../../services/authService';
import { motion, AnimatePresence } from 'motion/react';

export const Header: React.FC = () => {
  const totalItems = useCartStore((state) => state.totalItems());
  const { user, loading } = useAuthStore();
  const { query, setQuery } = useSearchStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    setIsDropdownOpen(false);
    navigate('/');
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-brand border-b border-white/10 shadow-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-white font-bold text-2xl">
          <BookOpen size={32} />
          <span className="hidden sm:inline tracking-tight">BookFlip</span>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-md relative group">
          <input
            type="text"
            value={query}
            onChange={handleSearchChange}
            placeholder="Tìm kiếm sách, tác giả..."
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 text-white placeholder:text-white/60 focus:bg-white focus:text-gray-900 focus:placeholder:text-gray-400 focus:border-white rounded-full transition-all outline-none"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-gray-400 transition-colors" size={18} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative p-2 text-white/90 hover:text-white transition-colors">
            <ShoppingCart size={24} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-cta text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-brand">
                {totalItems}
              </span>
            )}
          </Link>
          
          {!loading && (
            user ? (
              <div className="relative">
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 p-1 pl-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full transition-all text-white"
                >
                  <div className="hidden md:flex flex-col items-start leading-tight">
                    <span className="text-xs font-bold">{user.displayName}</span>
                    {user.role === 'admin' && (
                      <span className="text-[9px] font-black bg-white text-brand px-1.5 rounded uppercase leading-none py-0.5 mt-0.5">Admin</span>
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white/20 overflow-hidden border border-white/30">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-full h-full p-1 text-white" />
                    )}
                  </div>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-20 overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-gray-50 mb-1">
                          <p className="text-[10px] font-black text-gray-400 text-uppercase tracking-widest mb-1 italic">TÀI KHOẢN</p>
                          <p className="text-sm font-bold text-gray-900 truncate">{user.displayName}</p>
                          <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                        </div>
                        
                        <DropdownLink to="/profile" icon={<UserCircle size={18} />} label="Hồ sơ cá nhân" onClick={() => setIsDropdownOpen(false)} />
                        <DropdownLink to="/orders" icon={<Package size={18} />} label="Lịch sử đơn hàng" onClick={() => setIsDropdownOpen(false)} />
                        
                        {user.role === 'admin' && (
                          <DropdownLink to="/admin" icon={<LayoutDashboard size={18} />} label="Quản trị hệ thống" onClick={() => setIsDropdownOpen(false)} className="text-brand font-bold" />
                        )}

                        <div className="border-t border-gray-50 mt-1 pt-1">
                          <button 
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors font-medium"
                          >
                            <LogOut size={18} />
                            Đăng xuất
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 p-2 text-white/90 hover:text-white transition-colors"
              >
                <User size={24} />
                <span className="hidden md:inline text-sm font-medium">Đăng nhập</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
};

interface DropdownLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  className?: string;
}

const DropdownLink: React.FC<DropdownLinkProps> = ({ to, icon, label, onClick, className = "" }) => (
  <Link 
    to={to} 
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors ${className}`}
  >
    <span className="text-gray-400">{icon}</span>
    {label}
  </Link>
);
