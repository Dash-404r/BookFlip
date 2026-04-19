import React, { useEffect, useState } from 'react';
import { db, collection, getDocs, doc, deleteDoc, updateDoc, addDoc } from '../../lib/firebase';
import { Book } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Filter, 
  X,
  Image as ImageIcon,
  Save,
  ChevronLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export const ManageBooks: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    price: 0,
    category: '',
    stock: 0,
    description: '',
    coverImage: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const snap = await getDocs(collection(db, 'books'));
      setBooks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));
    } catch (error) {
      toast.error('Lỗi khi tải danh sách sách');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa cuốn sách này?')) {
      try {
        await deleteDoc(doc(db, 'books', id));
        setBooks(books.filter(b => b.id !== id));
        toast.success('Đã xóa sách thành công');
      } catch (error) {
        toast.error('Lỗi khi xóa sách');
      }
    }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      price: book.price,
      category: book.category,
      stock: book.stock,
      description: book.description,
      coverImage: book.coverImage
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await updateDoc(doc(db, 'books', editingBook.id), formData);
        toast.success('Đã cập nhật sách thành công');
      } else {
        await addDoc(collection(db, 'books'), {
          ...formData,
          rating: 0,
          createdAt: Date.now()
        });
        toast.success('Đã thêm sách mới thành công');
      }
      setIsModalOpen(false);
      fetchBooks();
    } catch (error) {
      toast.error('Lỗi khi lưu thông tin sách');
    }
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/admin" className="text-gray-400 hover:text-brand flex items-center gap-1 text-sm mb-2 transition-colors">
            <ChevronLeft size={16} /> Quay lại Dashboard
          </Link>
          <h1 className="text-3xl font-black text-gray-900">Quản lý kho sách</h1>
        </div>
        <button 
          onClick={() => {
            setEditingBook(null);
            setFormData({ title: '', author: '', price: 0, category: '', stock: 0, description: '', coverImage: '' });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-brand text-white px-6 py-3 rounded-2xl font-bold hover:bg-brand/90 transition-all shadow-lg shadow-brand/20"
        >
          <Plus size={20} />
          Thêm sách mới
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 mb-8">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Tìm kiếm theo tiêu đề hoặc tác giả..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-gray-50 border-transparent focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/20 rounded-2xl transition-all outline-none"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnimatePresence>
          {filteredBooks.map((book) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={book.id}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all group"
            >
              <div className="h-48 bg-gray-50 flex items-center justify-center relative overflow-hidden">
                <img 
                  src={book.coverImage} 
                  alt={book.title} 
                  className="w-32 h-44 object-contain shadow-xl transform group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button onClick={() => handleEdit(book)} className="p-3 bg-white text-gray-900 rounded-full hover:bg-brand hover:text-white transition-all">
                    <Edit2 size={20} />
                  </button>
                  <button onClick={() => handleDelete(book.id)} className="p-3 bg-white text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-all">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
              <div className="p-5">
                <span className="text-[10px] font-black text-brand uppercase tracking-tighter mb-1 block">{book.category}</span>
                <h3 className="font-bold text-gray-900 line-clamp-1 mb-1">{book.title}</h3>
                <p className="text-xs text-gray-500 mb-3">{book.author}</p>
                <div className="flex items-center justify-between">
                  <span className="font-black text-gray-900">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(book.price)}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${book.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {book.stock > 0 ? `Còn ${book.stock} cuốn` : 'Hết hàng'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal Tool */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h2 className="text-xl font-black text-gray-900">
                  {editingBook ? 'Chỉnh sửa thông tin sách' : 'Thêm sách mới'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="block">
                      <span className="text-xs font-bold text-gray-400 uppercase ml-2">Tiêu đề sách</span>
                      <input 
                        required
                        type="text" 
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-brand focus:bg-white rounded-xl outline-none" 
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-gray-400 uppercase ml-2">Tác giả</span>
                      <input 
                        required
                        type="text" 
                        value={formData.author}
                        onChange={(e) => setFormData({...formData, author: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-brand focus:bg-white rounded-xl outline-none" 
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-xs font-bold text-gray-400 uppercase ml-2">Giá (VND)</span>
                        <input 
                          required
                          type="number" 
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                          className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-brand focus:bg-white rounded-xl outline-none" 
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-bold text-gray-400 uppercase ml-2">Tồn kho</span>
                        <input 
                          required
                          type="number" 
                          value={formData.stock}
                          onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                          className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-brand focus:bg-white rounded-xl outline-none" 
                        />
                      </label>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <label className="block">
                      <span className="text-xs font-bold text-gray-400 uppercase ml-2">Danh mục</span>
                      <input 
                        required
                        type="text" 
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-brand focus:bg-white rounded-xl outline-none" 
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-gray-400 uppercase ml-2">Link Ảnh bìa</span>
                      <input 
                        required
                        type="text" 
                        value={formData.coverImage}
                        onChange={(e) => setFormData({...formData, coverImage: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-brand focus:bg-white rounded-xl outline-none" 
                      />
                    </label>
                    <div className="aspect-[3/4] bg-gray-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-200 overflow-hidden">
                      {formData.coverImage ? (
                        <img src={formData.coverImage} alt="Preview" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="text-center text-gray-400">
                          <ImageIcon size={32} className="mx-auto mb-2" />
                          <p className="text-xs font-bold uppercase">Xem trước ảnh</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-bold text-gray-400 uppercase ml-2">Mô tả sách</span>
                  <textarea 
                    required
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-brand focus:bg-white rounded-xl outline-none resize-none" 
                  />
                </label>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-brand text-white font-bold rounded-2xl hover:bg-brand/90 transition-all shadow-lg shadow-brand/20 flex items-center justify-center gap-2"
                  >
                    <Save size={20} />
                    {editingBook ? 'Lưu thay đổi' : 'Thêm sách ngay'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
