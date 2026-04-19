import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  db, 
  doc, 
  getDoc, 
  setDoc 
} from '../lib/firebase';
import { UserProfile } from '../types';

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const adminEmail = 'hau777007@gmail.com';

    // Check if user exists in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (!userDoc.exists()) {
      const newUser: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'User',
        photoURL: user.photoURL || '',
        role: user.email === adminEmail ? 'admin' : 'user',
      };
      await setDoc(userDocRef, newUser);
      return newUser;
    }

    const userData = userDoc.data() as UserProfile;
    
    // Safety check: ensure the designated admin always has the admin role
    if (user.email === adminEmail && userData.role !== 'admin') {
      const updatedUser = { ...userData, role: 'admin' as const };
      await setDoc(userDocRef, updatedUser, { merge: true });
      return updatedUser;
    }

    return userData;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const adminEmail = 'hau777007@gmail.com';
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data() as UserProfile;
      
      // Force admin role if it's the designated email but stored as regular user
      if (userData.email === adminEmail && userData.role !== 'admin') {
        const updatedUser = { ...userData, role: 'admin' as const };
        await setDoc(userDocRef, updatedUser, { merge: true });
        return updatedUser;
      }
      
      return userData;
    }
    return null;
  } catch (error) {
    console.error('Get profile error:', error);
    return null;
  }
};
