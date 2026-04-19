import React, { useEffect, useState } from 'react';
import { BookCard } from '../components/books/BookCard';
import { Book } from '../types';
import { subscribeToBooks } from '../services/bookService';
import { useSearchStore } from '../store/useSearchStore';
import { motion } from 'motion/react';

export const Home: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const { query } = useSearchStore();

  useEffect(() => {
    const unsubscribe = subscribeToBooks((data) => {
      setBooks(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Lấy danh sách các thể loại duy nhất từ dữ liệu sách
  const categories = ['Tất cả', ...new Set(books.map((book) => book.category))];

  // Hàm lọc sách theo thể loại và tìm kiếm
  const filteredBooks = books.filter((book) => {
    const matchesCategory = selectedCategory === 'Tất cả' || book.category === selectedCategory;
    const matchesSearch = 
      book.title.toLowerCase().includes(query.toLowerCase()) || 
      book.author.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="mb-12 rounded-3xl bg-gradient-to-r from-brand to-brand/80 p-8 md:p-12 text-white overflow-hidden relative shadow-xl shadow-brand/20">
        <div className="max-w-xl relative z-10">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-6xl font-black mb-4 leading-tight"
          >
            Thế Giới Sách <br /> Trong Tầm Tay
          </motion.h1>
          <p className="text-white/80 mb-8 text-lg">
            Khám phá hàng ngàn cuốn sách hấp dẫn với giá ưu đãi nhất. Miễn phí vận chuyển cho đơn hàng từ 500k.
          </p>
          <button className="bg-white text-brand px-8 py-3 rounded-full font-bold hover:bg-paper transition-colors shadow-lg">
            Khám phá ngay
          </button>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 translate-y-1/2 translate-x-1/4 w-64 h-64 bg-white/5 rounded-full blur-2xl" />
      </section>

      {/* Category Filter */}
      <section className="mb-8 overflow-x-auto pb-4 no-scrollbar">
        <div className="flex items-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                selectedCategory === category
                  ? 'bg-brand text-white shadow-lg shadow-brand/20'
                  : 'bg-white text-gray-600 border border-gray-100 hover:border-brand/20 hover:text-brand'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Book Grid */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedCategory === 'Tất cả' ? 'Sách Mới Nhất' : `Sách: ${selectedCategory}`}
          </h2>
          <span className="text-gray-400 text-sm font-medium">{filteredBooks.length} cuốn sách</span>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}

        {!loading && filteredBooks.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-gray-500">
              {query 
                ? `Không tìm thấy cuốn sách nào phù hợp với từ khóa "${query}"` 
                : "Không tìm thấy cuốn sách nào trong thể loại này."}
            </p>
          </div>
        )}
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8 py-12 border-t border-gray-200">
        <div className="flex flex-col items-center text-center p-6">
          <div className="w-16 h-16 bg-brand/10 text-brand rounded-2xl flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <h3 className="font-bold text-lg mb-2">Sách Chính Hãng</h3>
          <p className="text-gray-500 text-sm">Cam kết 100% sách thật từ các nhà xuất bản uy tín.</p>
        </div>
        <div className="flex flex-col items-center text-center p-6">
          <div className="w-16 h-16 bg-brand/10 text-brand rounded-2xl flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h3 className="font-bold text-lg mb-2">Giao Hàng Nhanh</h3>
          <p className="text-gray-500 text-sm">Nhận sách trong vòng 24h tại các thành phố lớn.</p>
        </div>
        <div className="flex flex-col items-center text-center p-6">
          <div className="w-16 h-16 bg-brand/10 text-brand rounded-2xl flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
          </div>
          <h3 className="font-bold text-lg mb-2">Thanh Toán An Toàn</h3>
          <p className="text-gray-500 text-sm">Hỗ trợ nhiều hình thức thanh toán tiện lợi và bảo mật.</p>
        </div>
      </section>
    </div>
  );
};
