import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { motion } from 'motion/react';

export const Cart: React.FC = () => {
  const { cartItems, removeFromCart, changeQuantity, totalAmount, totalCount, isEmpty } = useCart();
  const navigate = useNavigate();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  if (isEmpty) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
          <ShoppingBag size={48} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng của bạn đang trống</h2>
        <p className="text-gray-500 mb-8">Hãy khám phá hàng ngàn cuốn sách hấp dẫn tại BookFlip nhé!</p>
        <Link to="/" className="bg-brand text-white px-8 py-3 rounded-full font-bold hover:bg-brand/90 transition-colors inline-flex items-center gap-2">
          <ArrowLeft size={20} />
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Giỏ hàng ({totalCount})</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <motion.div 
              layout
              key={item.id} 
              className="bg-white p-4 rounded-2xl border border-gray-100 flex gap-4 items-center"
            >
              <div className="w-20 h-28 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              
              <div className="flex-grow">
                <h3 className="font-bold text-gray-900 line-clamp-1">{item.title}</h3>
                <p className="text-sm text-gray-500 mb-2">{item.author}</p>
                <div className="font-bold text-brand">{formatPrice(item.price)}</div>
              </div>

              <div className="flex items-center gap-3 bg-gray-50 p-1 rounded-xl">
                <button 
                  onClick={() => changeQuantity(item.id, item.quantity - 1)}
                  className="p-1 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center font-bold">{item.quantity}</span>
                <button 
                  onClick={() => changeQuantity(item.id, item.quantity + 1)}
                  className="p-1 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button 
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 sticky top-24">
            <h2 className="text-xl font-bold mb-6">Tóm tắt đơn hàng</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-500">
                <span>Tạm tính</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Phí vận chuyển</span>
                <span>Miễn phí</span>
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between font-bold text-lg">
                <span>Tổng cộng</span>
                <span className="text-brand">{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-cta text-white py-4 rounded-2xl font-bold hover:bg-cta-hover transition-all shadow-lg shadow-cta/20"
            >
              Tiến hành thanh toán
            </button>
            
            <p className="text-center text-xs text-gray-400 mt-4">
              Bằng cách nhấn thanh toán, bạn đồng ý với các điều khoản của chúng tôi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
