import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { motion } from 'motion/react';
import { User, Mail, Shield, Calendar, LogOut, Package, MapPin, Phone, Edit3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../services/authService';
import { toast } from 'sonner';

export const Profile: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      toast.success('Đã đăng xuất thành công');
      navigate('/');
    } catch (error) {
      toast.error('Lỗi khi đăng xuất');
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold mb-4">Vui lòng đăng nhập để xem hồ sơ</h2>
        <button 
          onClick={() => navigate('/login')}
          className="bg-brand text-white px-8 py-3 rounded-full font-bold"
        >
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-black text-gray-900">Hồ sơ cá nhân</h1>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-500 font-bold hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
          >
            <LogOut size={20} />
            Đăng xuất
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* User Side Info */}
          <div className="md:col-span-1 space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm text-center"
            >
              <div className="w-24 h-24 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-xl relative overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                ) : (
                  <User size={48} />
                )}
                {user.role === 'admin' && (
                  <div className="absolute bottom-0 right-0 bg-yellow-400 p-1 rounded-full text-white">
                    <Shield size={16} />
                  </div>
                )}
              </div>
              <h2 className="text-xl font-black text-gray-900 mb-1">{user.displayName}</h2>
              <p className="text-gray-500 text-sm mb-6 uppercase tracking-wider font-bold">
                {user.role === 'admin' ? 'Quản trị viên' : 'Khách hàng thân thiết'}
              </p>
              
              <div className="flex flex-col gap-2">
                <button className="flex items-center justify-center gap-2 bg-gray-50 text-gray-600 hover:bg-gray-100 py-3 rounded-2xl text-sm font-bold transition-all">
                  <Edit3 size={16} />
                  Chỉnh sửa ảnh
                </button>
              </div>
            </motion.div>

            <div className="bg-brand p-6 rounded-3xl text-white shadow-xl shadow-brand/20 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4 opacity-70">
                  <Package size={20} />
                  <span className="text-xs font-bold uppercase tracking-widest">Thành viên BookFlip</span>
                </div>
                <h3 className="text-lg font-bold mb-1">Cảm ơn bạn!</h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  Chúng tôi rất vui khi thấy bạn quay trở lại. Hãy cùng khám phá những cuốn sách mới nhất nhé!
                </p>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-10">
                <User size={120} />
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="md:col-span-2 space-y-6">
            <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                Thông tin tài khoản
              </h3>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <User size={20} />
                  </div>
                  <div className="flex-grow">
                    <p className="text-xs font-bold text-gray-400 uppercase">Họ và tên</p>
                    <p className="text-gray-900 font-bold">{user.displayName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <Mail size={20} />
                  </div>
                  <div className="flex-grow">
                    <p className="text-xs font-bold text-gray-400 uppercase">Email</p>
                    <p className="text-gray-900 font-bold">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <Shield size={20} />
                  </div>
                  <div className="flex-grow">
                    <p className="text-xs font-bold text-gray-400 uppercase">Vai trò</p>
                    <p className="text-gray-900 font-bold capitalize">{user.role}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  Thông tin giao hàng
                </h3>
                <button className="text-brand font-bold text-sm hover:underline">
                  Thêm mới
                </button>
              </div>
              
              <div className="p-4 border-2 border-brand/10 bg-brand/5 rounded-2xl flex items-start gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-brand shadow-sm">
                  <MapPin size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black bg-brand text-white px-2 py-0.5 rounded uppercase">Mặc định</span>
                    <span className="text-sm font-bold text-gray-900">{user.displayName}</span>
                  </div>
                  <div className="flex flex-col gap-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Phone size={14} />
                      <span>(Chưa cập nhật) - Vui lòng nhập khi thanh toán</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} />
                      <span>(Chưa cập nhật)</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
