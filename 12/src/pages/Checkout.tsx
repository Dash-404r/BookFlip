import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuthStore } from '../store/useAuthStore';
import { createOrder } from '../services/orderService';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { ArrowLeft, CreditCard, Truck, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const Checkout: React.FC = () => {
  const { cartItems, totalAmount, clearCart, isEmpty } = useCart();
  const { user, loading: authLoading } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'momo'>('cod');
  const [showMomoModal, setShowMomoModal] = useState(false);

  React.useEffect(() => {
    if (!authLoading && !user) {
      toast.error('Vui lòng đăng nhập để thực hiện thanh toán');
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const [shippingInfo, setShippingInfo] = useState({
    fullName: user?.displayName || '',
    address: '',
    city: '',
    phone: '',
  });

  // Update shipping info when user profile is loaded
  React.useEffect(() => {
    if (user) {
      setShippingInfo(prev => ({
        ...prev,
        fullName: prev.fullName || user.displayName || ''
      }));
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Đang tải thông tin tài khoản...</p>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingInfo(prev => ({ ...prev, [name]: value }));
  };

  const processOrder = async (pStatus: 'pending' | 'paid' = 'pending') => {
    if (!user) return;
    
    setLoading(true);
    try {
      await createOrder({
        userId: user.uid,
        items: cartItems,
        totalAmount: totalAmount,
        status: 'pending',
        paymentMethod: paymentMethod,
        paymentStatus: pStatus,
        shippingAddress: shippingInfo,
        createdAt: Date.now()
      });
      
      setOrderSuccess(true);
      clearCart();
      toast.success('Đặt hàng thành công!');
    } catch (error) {
      console.error('Order failed', error);
      toast.error('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
      setShowMomoModal(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Vui lòng đăng nhập để thanh toán');
      navigate('/login');
      return;
    }

    if (isEmpty) {
      toast.error('Giỏ hàng của bạn đang trống');
      return;
    }

    if (paymentMethod === 'momo') {
      setShowMomoModal(true);
    } else {
      await processOrder('pending');
    }
  };

  if (orderSuccess) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-gray-100 shadow-xl"
        >
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-4">Đặt hàng thành công!</h2>
          <p className="text-gray-500 mb-8">
            Cảm ơn bạn đã mua sắm tại BookFlip. Đơn hàng của bạn đang được xử lý và sẽ sớm được giao đến bạn.
          </p>
          <Link 
            to="/" 
            className="w-full bg-brand text-white py-4 rounded-2xl font-bold hover:bg-brand/90 transition-all inline-block"
          >
            Tiếp tục mua sắm
          </Link>
        </motion.div>
      </div>
    );
  }

  if (isEmpty) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/cart" className="inline-flex items-center gap-2 text-gray-500 hover:text-brand mb-8 transition-colors">
        <ArrowLeft size={20} />
        Quay lại giỏ hàng
      </Link>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-black text-gray-900 mb-8">Thông tin thanh toán</h1>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Truck className="text-brand" size={24} />
                Địa chỉ giao hàng
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Họ và tên</label>
                  <input
                    required
                    type="text"
                    name="fullName"
                    value={shippingInfo.fullName}
                    onChange={handleInputChange}
                    placeholder="Nhập họ và tên"
                    className="w-full px-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Số điện thoại</label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={shippingInfo.phone}
                    onChange={handleInputChange}
                    placeholder="Nhập số điện thoại"
                    className="w-full px-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl transition-all outline-none"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-bold text-gray-700">Địa chỉ chi tiết</label>
                  <input
                    required
                    type="text"
                    name="address"
                    value={shippingInfo.address}
                    onChange={handleInputChange}
                    placeholder="Số nhà, tên đường, phường/xã..."
                    className="w-full px-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl transition-all outline-none"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-bold text-gray-700">Thành phố / Tỉnh</label>
                  <input
                    required
                    type="text"
                    name="city"
                    value={shippingInfo.city}
                    onChange={handleInputChange}
                    placeholder="Nhập thành phố hoặc tỉnh"
                    className="w-full px-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl transition-all outline-none"
                  />
                </div>
              </div>
            </section>

            <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <CreditCard className="text-brand" size={24} />
                Phương thức thanh toán
              </h2>
              <div className="space-y-4">
                <label 
                  className={`flex items-center gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                    paymentMethod === 'cod' ? 'border-brand bg-brand/5' : 'border-gray-100 bg-white'
                  }`}
                  onClick={() => setPaymentMethod('cod')}
                >
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={paymentMethod === 'cod'} 
                    onChange={() => setPaymentMethod('cod')}
                    className="w-5 h-5 text-brand" 
                  />
                  <div className="flex-grow">
                    <span className="font-bold text-gray-900">Thanh toán khi nhận hàng (COD)</span>
                    <p className="text-xs text-gray-500">Thanh toán bằng tiền mặt khi bạn nhận được hàng.</p>
                  </div>
                </label>

                <label 
                  className={`flex items-center gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                    paymentMethod === 'momo' ? 'border-pink-600 bg-pink-50' : 'border-gray-100 bg-white'
                  }`}
                  onClick={() => setPaymentMethod('momo')}
                >
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={paymentMethod === 'momo'} 
                    onChange={() => setPaymentMethod('momo')}
                    className="w-5 h-5 text-pink-600" 
                  />
                  <div className="flex-grow flex items-center gap-3">
                    <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-black text-xs">MoMo</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-900">Ví điện tử MoMo</span>
                      <p className="text-xs text-gray-500">Thanh toán nhanh chóng qua ứng dụng MoMo.</p>
                    </div>
                  </div>
                </label>

                <div className="p-4 border-2 border-gray-100 rounded-2xl opacity-50 cursor-not-allowed flex items-center gap-4">
                  <input type="radio" disabled className="w-5 h-5" />
                  <div className="flex-grow">
                    <span className="font-bold text-gray-400">Chuyển khoản ngân hàng (Sắp ra mắt)</span>
                  </div>
                </div>
              </div>
            </section>

            <button
              type="submit"
              disabled={loading}
              className={`w-full text-white py-5 rounded-2xl font-bold text-lg transition-all shadow-xl disabled:opacity-50 ${
                paymentMethod === 'momo' 
                  ? 'bg-pink-600 hover:bg-pink-700 shadow-pink-200' 
                  : 'bg-cta hover:bg-cta-hover shadow-cta/20'
              }`}
            >
              {loading ? 'Đang xử lý...' : `Xác nhận đặt hàng - ${formatPrice(totalAmount)}`}
            </button>
          </form>
        </div>

        {/* MoMo Payment Modal */}
        {showMomoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-pink-200">
                <span className="text-white font-black text-xl">MoMo</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Thanh toán MoMo</h3>
              <p className="text-gray-500 mb-6">Vui lòng quét mã QR bên dưới để hoàn tất thanh toán</p>
              
              <div className="bg-gray-50 p-6 rounded-2xl mb-8 flex flex-col items-center">
                <div className="w-48 h-48 bg-white p-3 rounded-xl shadow-sm mb-4">
                  <img 
                    src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MOMO_PAYMENT_SIMULATION" 
                    alt="MoMo QR Code" 
                    className="w-full h-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-lg font-black text-pink-600">{formatPrice(totalAmount)}</div>
                <p className="text-xs text-gray-400 mt-1">Nội dung: BookFlip Order #{Math.floor(Math.random() * 100000)}</p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowMomoModal(false)}
                  className="flex-1 py-4 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={() => processOrder('paid')}
                  disabled={loading}
                  className="flex-2 bg-pink-600 text-white py-4 px-8 rounded-xl font-bold hover:bg-pink-700 transition-all shadow-lg shadow-pink-200"
                >
                  {loading ? 'Đang xác nhận...' : 'Tôi đã thanh toán'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm sticky top-24">
            <h2 className="text-xl font-bold mb-6">Đơn hàng của bạn</h2>
            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2 no-scrollbar">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="w-12 h-16 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                    <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.title}</h4>
                    <p className="text-xs text-gray-500">Số lượng: {item.quantity}</p>
                    <p className="text-sm font-bold text-brand">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100 mb-6">
              <div className="flex justify-between text-gray-500 text-sm">
                <span>Tạm tính</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-gray-500 text-sm">
                <span>Phí vận chuyển</span>
                <span className="text-green-600 font-bold">Miễn phí</span>
              </div>
              <div className="flex justify-between font-black text-xl pt-2">
                <span>Tổng cộng</span>
                <span className="text-brand">{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <div className="bg-brand/5 p-4 rounded-2xl flex items-start gap-3">
              <ShieldCheck className="text-brand flex-shrink-0" size={20} />
              <p className="text-[10px] text-brand leading-relaxed">
                BookFlip cam kết bảo mật thông tin cá nhân của bạn và đảm bảo quyền lợi khách hàng 100%.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
