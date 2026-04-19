import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { db, collection, getDocs } from '../../lib/firebase';
import { getAllOrders } from '../../services/orderService';
import { Order } from '../../types';
import { motion } from 'motion/react';
import { 
  Users, 
  ShoppingBag, 
  BookOpen, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  ChevronRight,
  Plus,
  Settings
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalBooks: 0,
    totalUsers: 0
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch Orders
        const orders = await getAllOrders();
        
        // Fetch Books
        const booksSnap = await getDocs(collection(db, 'books'));
        const booksCount = booksSnap.size;

        // Fetch Users
        const usersSnap = await getDocs(collection(db, 'users'));
        const usersCount = usersSnap.size;

        // Calculate Revenue
        const revenue = orders.reduce((acc, order) => {
          return order.paymentStatus === 'paid' || order.paymentMethod === 'cod' 
            ? acc + order.totalAmount 
            : acc;
        }, 0);

        setStats({
          totalRevenue: revenue,
          totalOrders: orders.length,
          totalBooks: booksCount,
          totalUsers: usersCount
        });

        // Recent Orders
        setRecentOrders(orders.slice(0, 5));

      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Đang tải bảng điều khiển...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Quản trị hệ thống</h1>
          <p className="text-gray-500">Chào mừng trở lại, quản trị viên {user?.displayName}.</p>
        </div>
        <div className="flex gap-4">
          <Link to="/admin/books" className="flex items-center gap-2 bg-brand text-white px-6 py-3 rounded-2xl font-bold hover:bg-brand/90 transition-all shadow-lg shadow-brand/20">
            <Plus size={20} />
            Thêm sách mới
          </Link>
          <button className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-brand transition-all shadow-sm">
            <Settings size={22} />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard 
          icon={<DollarSign className="text-green-600" />} 
          label="Tổng doanh thu" 
          value={formatPrice(stats.totalRevenue)} 
          trend="+12% từ tháng trước"
          bgColor="bg-green-100"
        />
        <StatCard 
          icon={<ShoppingBag className="text-blue-600" />} 
          label="Đơn hàng" 
          value={stats.totalOrders} 
          trend="+5.3% từ tháng trước"
          bgColor="bg-blue-100"
        />
        <StatCard 
          icon={<BookOpen className="text-purple-600" />} 
          label="Đầu sách" 
          value={stats.totalBooks} 
          trend="Cập nhật 2 giờ trước"
          bgColor="bg-purple-100"
        />
        <StatCard 
          icon={<Users className="text-orange-600" />} 
          label="Người dùng" 
          value={stats.totalUsers} 
          trend="+20 thành viên mới"
          bgColor="bg-orange-100"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Đơn hàng gần đây</h2>
              <Link to="/admin/orders" className="text-brand text-sm font-bold hover:underline flex items-center gap-1">
                Xem tất cả <ChevronRight size={16} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Mã đơn</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Khách hàng</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">Trạng thái</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Tổng tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-bold text-brand">#{order.id.slice(-6).toUpperCase()}</span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-gray-900">{order.shippingAddress.fullName}</p>
                        <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm font-black text-gray-900">{formatPrice(order.totalAmount)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Actions / Activity */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <TrendingUp className="text-brand" size={20} />
              Gợi ý hành động
            </h2>
            <div className="space-y-4">
              <ActionItem 
                title="Cập nhật kho" 
                desc="5 đầu sách sắp hết hàng" 
                icon={<Clock className="text-orange-500" size={16} />} 
              />
              <ActionItem 
                title="Duyệt đơn mới" 
                desc="8 đơn hàng đang chờ xử lý" 
                icon={<Clock className="text-blue-500" size={16} />} 
              />
              <ActionItem 
                title="Báo cáo tuần" 
                desc="Doanh thu tăng 15% so với tuần trước" 
                icon={<TrendingUp className="text-green-500" size={16} />} 
              />
            </div>
          </div>

          <div className="bg-brand rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-brand/20">
            <h3 className="text-xl font-black mb-2 relative z-10">Mở rộng kinh doanh?</h3>
            <p className="text-sm text-white/70 mb-6 relative z-10 leading-relaxed">
              Phát triển thêm danh mục sách giáo khoa và dụng cụ học tập để tăng 25% doanh thu hàng năm.
            </p>
            <button className="bg-white text-brand px-6 py-2 rounded-xl text-sm font-black relative z-10 hover:bg-white/90 transition-all">
              Xem chi tiết chiến lược
            </button>
            <div className="absolute -right-8 -bottom-8 opacity-10">
              <TrendingUp size={160} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, trend, bgColor }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
  >
    <div className={`w-12 h-12 ${bgColor} rounded-2xl flex items-center justify-center mb-4`}>
      {icon}
    </div>
    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <h3 className="text-2xl font-black text-gray-900 mb-2">{value}</h3>
    <p className="text-[10px] text-gray-500">{trend}</p>
  </motion.div>
);

const ActionItem = ({ title, desc, icon }: any) => (
  <div className="flex items-start gap-4 p-3 hover:bg-gray-50 rounded-2xl transition-all cursor-pointer">
    <div className="w-8 h-8 bg-white border border-gray-100 rounded-lg flex items-center justify-center shadow-sm shrink-0">
      {icon}
    </div>
    <div>
      <p className="text-sm font-bold text-gray-900">{title}</p>
      <p className="text-xs text-gray-500">{desc}</p>
    </div>
  </div>
);
