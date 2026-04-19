import React, { useEffect, useState } from 'react';
import { getUserOrders } from '../services/orderService';
import { useAuthStore } from '../store/useAuthStore';
import { Order } from '../types';
import { motion } from 'motion/react';
import { Package, Clock, CheckCircle, Truck, XCircle, ChevronRight, CreditCard, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Orders: React.FC = () => {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const fetchOrders = async () => {
        const data = await getUserOrders(user.uid);
        setOrders(data);
        setLoading(false);
      };
      fetchOrders();
    }
  }, [user]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><Clock size={12} /> Chờ xử lý</span>;
      case 'processing':
        return <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><Package size={12} /> Đang xử lý</span>;
      case 'shipped':
        return <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><Truck size={12} /> Đang giao</span>;
      case 'delivered':
        return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><CheckCircle size={12} /> Đã giao</span>;
      case 'cancelled':
        return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><XCircle size={12} /> Đã hủy</span>;
      default:
        return null;
    }
  };

  const getPaymentStatusBadge = (status: Order['paymentStatus']) => {
    switch (status) {
      case 'paid':
        return <span className="text-green-600 font-bold">Đã thanh toán</span>;
      case 'pending':
        return <span className="text-yellow-600 font-bold">Chưa thanh toán</span>;
      case 'failed':
        return <span className="text-red-600 font-bold">Thanh toán thất bại</span>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Đang tải lịch sử đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Lịch sử đơn hàng</h1>
          <p className="text-gray-500">Quản lý và theo dõi các đơn hàng bạn đã đặt.</p>
        </div>
        <div className="bg-brand/10 text-brand px-4 py-2 rounded-2xl font-bold flex items-center gap-2">
          <Package size={20} />
          {orders.length} Đơn hàng
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
            <Package size={40} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Bạn chưa có đơn hàng nào</h2>
          <p className="text-gray-500 mb-8">Hãy chọn những cuốn sách yêu thích và bắt đầu mua sắm ngay!</p>
          <Link to="/" className="bg-brand text-white px-8 py-3 rounded-full font-bold hover:bg-brand/90 transition-all inline-block shadow-lg shadow-brand/20">
            Khám phá ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={order.id}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all"
            >
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-brand font-bold">
                      #{order.id.slice(-4).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400">Ngày đặt hàng</p>
                      <p className="text-sm font-bold text-gray-900">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-bold text-gray-400">Trạng thái</p>
                      <div className="mt-1">{getStatusBadge(order.status)}</div>
                    </div>
                    <Link to={`/orders/${order.id}`} className="p-2 text-gray-300 hover:text-brand transition-colors">
                      <ChevronRight size={24} />
                    </Link>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                       Sản phẩm ({order.items.reduce((acc, item) => acc + item.quantity, 0)})
                    </h3>
                    <div className="space-y-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <div className="w-12 h-16 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                            <img src={item.coverImage} alt={item.title} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-grow">
                            <p className="text-sm font-bold text-gray-900 line-clamp-1">{item.title}</p>
                            <p className="text-xs text-gray-500">Số lượng: {item.quantity}</p>
                          </div>
                          <div className="text-sm font-bold text-gray-900">
                            {formatPrice(item.price * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50/50 p-6 rounded-2xl">
                    <div className="flex items-start gap-4 mb-6">
                      <MapPin className="text-brand shrink-0" size={20} />
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Địa chỉ nhận hàng</p>
                        <p className="text-sm font-bold text-gray-900">{order.shippingAddress.fullName}</p>
                        <p className="text-xs text-gray-500">{order.shippingAddress.phone}</p>
                        <p className="text-xs text-gray-500">{order.shippingAddress.address}, {order.shippingAddress.city}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <CreditCard className="text-brand shrink-0" size={20} />
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Thanh toán</p>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-gray-900 uppercase">{order.paymentMethod}</p>
                          <span className="text-gray-300">•</span>
                          <span className="text-sm">{getPaymentStatusBadge(order.paymentStatus)}</span>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                            <span className="text-sm text-gray-500">Tổng thanh toán:</span>
                            <span className="text-xl font-black text-brand">{formatPrice(order.totalAmount)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
