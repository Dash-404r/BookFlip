import { 
  db, 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  query, 
  orderBy, 
  onSnapshot,
  addDoc
} from '../lib/firebase';
import { Book } from '../types';
import { MOCK_BOOKS } from '../constants/mockData';

const BOOKS_COLLECTION = 'books';

export const getBooks = async (): Promise<Book[]> => {
  try {
    const q = query(collection(db, BOOKS_COLLECTION), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book));
    
    // If Firestore is empty, we can seed it with mock data (for development)
    if (books.length === 0) {
      console.log('Firestore is empty, using mock data.');
      return MOCK_BOOKS;
    }
    
    return books;
  } catch (error) {
    console.error('Get books error:', error);
    return MOCK_BOOKS; // Fallback
  }
};

export const subscribeToBooks = (callback: (books: Book[]) => void) => {
  const q = query(collection(db, BOOKS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book));
    if (books.length > 0) {
      callback(books);
    } else {
      callback(MOCK_BOOKS);
    }
  });
};

export const getBookById = async (id: string): Promise<Book | null> => {
  try {
    const docRef = doc(db, BOOKS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Book;
    }
    // Check mock data as fallback
    return MOCK_BOOKS.find(b => b.id === id) || null;
  } catch (error) {
    console.error('Get book error:', error);
    return MOCK_BOOKS.find(b => b.id === id) || null;
  }
};

// Seed function for development
export const seedBooks = async () => {
  try {
    const snapshot = await getDocs(collection(db, BOOKS_COLLECTION));
    if (snapshot.empty) {
      console.log('Firestore is empty, seeding mock data...');
      for (const book of MOCK_BOOKS) {
        const { id, ...bookData } = book;
        await addDoc(collection(db, BOOKS_COLLECTION), {
          ...bookData,
          createdAt: Date.now()
        });
      }
      console.log('Seeded Firestore with mock books.');
    }
  } catch (error) {
    // Only log if it's not a permission error (which is expected for non-admins)
    if (error instanceof Error && !error.message.toLowerCase().includes('permission')) {
      console.error('Seed error:', error);
    }
  }
};
