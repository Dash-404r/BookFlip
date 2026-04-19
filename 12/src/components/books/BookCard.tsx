import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Star } from 'lucide-react';
import { Book } from '../../types';
import { useCart } from '../../hooks/useCart';
import { motion } from 'motion/react';

interface BookCardProps {
  book: Book;
}

export const BookCard: React.FC<BookCardProps> = ({ book }) => {
  const { addToCart } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden group"
    >
      <Link to={`/book/${book.id}`} className="block aspect-[2/3] overflow-hidden bg-gray-50">
        <img
          src={book.coverImage}
          alt={book.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>
      
      <div className="p-4">
        <div className="flex items-center gap-1 text-brand mb-1">
          <Star size={14} fill="currentColor" />
          <span className="text-xs font-semibold">{book.rating}</span>
        </div>
        
        <Link to={`/book/${book.id}`} className="block">
          <h3 className="font-bold text-gray-900 line-clamp-1 group-hover:text-brand transition-colors">
            {book.title}
          </h3>
        </Link>
        
        <p className="text-xs text-gray-500 mb-3">{book.author}</p>
        
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-brand">{formatPrice(book.price)}</span>
          <button
            onClick={() => addToCart(book)}
            className="p-2 bg-cta/10 text-cta rounded-lg hover:bg-cta hover:text-white transition-all shadow-sm hover:shadow-cta/20"
            title="Thêm vào giỏ hàng"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
