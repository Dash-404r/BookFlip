import React, { useState } from 'react';
import { LogIn, BookOpen, ShieldCheck } from 'lucide-react';
import { loginWithGoogle } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success('Đăng nhập thành công!');
      navigate('/');
    } catch (error) {
      console.error('Login failed', error);
      toast.error('Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-20 flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl max-w-md w-full text-center"
      >
        <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <BookOpen size={40} />
        </div>
        
        <h1 className="text-3xl font-black text-gray-900 mb-2">Chào mừng bạn!</h1>
        <p className="text-gray-500 mb-8">Đăng nhập để trải nghiệm đầy đủ tính năng tại BookFlip.</p>
        
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all mb-6 disabled:opacity-50"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          {loading ? 'Đang xử lý...' : 'Đăng nhập với Google'}
        </button>
        
        <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
          <ShieldCheck size={16} />
          <span>Bảo mật bởi Firebase Authentication</span>
        </div>
      </motion.div>
    </div>
  );
};
