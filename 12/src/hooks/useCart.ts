import { toast } from 'sonner';
import { useCartStore } from '../store/useCartStore';
import { Book } from '../types';

/**
 * Custom hook to manage shopping cart operations.
 * Wraps the zustand store to provide a clean interface and toast notifications.
 */
export const useCart = () => {
  const { 
    items, 
    addItem, 
    removeItem, 
    updateQuantity, 
    clearCart, 
    totalItems, 
    totalPrice 
  } = useCartStore();

  const addToCart = (book: Book) => {
    addItem(book);
    toast.success(`Đã thêm "${book.title}" vào giỏ hàng!`, {
      description: `Tác giả: ${book.author}`,
      duration: 2000,
    });
  };

  const removeFromCart = (bookId: string) => {
    removeItem(bookId);
    toast.info('Đã xóa sách khỏi giỏ hàng.');
  };

  const changeQuantity = (bookId: string, quantity: number) => {
    updateQuantity(bookId, quantity);
  };

  const emptyCart = () => {
    clearCart();
    toast.info('Đã làm trống giỏ hàng.');
  };

  return {
    cartItems: items,
    addToCart,
    removeFromCart,
    changeQuantity,
    emptyCart,
    clearCart,
    totalCount: totalItems(),
    totalAmount: totalPrice(),
    isEmpty: items.length === 0,
  };
};
