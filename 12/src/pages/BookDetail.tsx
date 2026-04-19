import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, ArrowLeft, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import { MOCK_BOOKS } from '../constants/mockData';
import { useCart } from '../hooks/useCart';
import { motion } from 'motion/react';

export const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const book = MOCK_BOOKS.find((b) => b.id === id);
  const { addToCart } = useCart();

  if (!book) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Không tìm thấy sách</h2>
        <Link to="/" className="text-blue-600 font-bold hover:underline">Quay lại trang chủ</Link>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-brand mb-8 transition-colors">
        <ArrowLeft size={20} />
        Quay lại danh sách
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Image Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl border border-gray-100 flex items-center justify-center shadow-sm"
        >
          <img 
            src={book.coverImage} 
            alt={book.title} 
            className="w-full max-w-sm rounded-xl shadow-2xl" 
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Info Section */}
        <div className="flex flex-col">
          <div className="mb-6">
            <span className="bg-brand/10 text-brand px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              {book.category}
            </span>
            <h1 className="text-4xl font-black text-gray-900 mt-4 mb-2">{book.title}</h1>
            <p className="text-xl text-gray-500 font-medium">Tác giả: {book.author}</p>
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center gap-1 text-brand">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={20} fill={i < Math.floor(book.rating) ? "currentColor" : "none"} />
              ))}
              <span className="ml-2 font-bold text-gray-900">{book.rating}</span>
            </div>
            <span className="text-gray-300">|</span>
            <span className="text-gray-500 text-sm">Đã bán: 1.2k+</span>
          </div>

          <div className="text-3xl font-black text-brand mb-8">
            {formatPrice(book.price)}
          </div>

          <div className="prose prose-blue max-w-none mb-8">
            <h4 className="text-gray-900 font-bold mb-2">Mô tả nội dung:</h4>
            <p className="text-gray-600 leading-relaxed">
              {book.description}
            </p>
          </div>

          <div className="flex gap-4 mb-12">
            <button 
              onClick={() => addToCart(book)}
              className="flex-1 bg-cta text-white py-4 rounded-2xl font-bold hover:bg-cta-hover transition-all shadow-lg shadow-cta/20 flex items-center justify-center gap-2"
            >
              <ShoppingCart size={20} />
              Thêm vào giỏ hàng
            </button>
            <button className="flex-1 border-2 border-cta text-cta py-4 rounded-2xl font-bold hover:bg-cta/5 transition-all">
              Mua ngay
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-4 py-6 border-t border-gray-100">
            <div className="flex flex-col items-center text-center gap-2">
              <ShieldCheck className="text-green-500" size={24} />
              <span className="text-[10px] font-bold uppercase text-gray-400">Chính hãng</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <Truck className="text-blue-500" size={24} />
              <span className="text-[10px] font-bold uppercase text-gray-400">Giao nhanh</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <RefreshCcw className="text-blue-500" size={24} />
              <span className="text-[10px] font-bold uppercase text-gray-400">7 ngày đổi trả</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
