'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import api from '@/lib/axios';

export interface DbUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'user' | 'admin';
  emailVerified?: boolean;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  dbUser: DbUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (data: { displayName?: string; photoURL?: string; phone?: string }) => Promise<void>;
  refreshDbUser: () => Promise<DbUser | null>;
  logout: () => Promise<void>;
  getToken: () => Promise<string | null>;
  isLoaded: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  dbUser: null,
  loading: true,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  resetPassword: async () => {},
  updateUserProfile: async () => {},
  refreshDbUser: async () => null,
  logout: async () => {},
  getToken: async () => null,
  isLoaded: false,
});

export function formatFirebaseAuthError(error: unknown): string {
  const authError = error as {
    code?: string;
    message?: string;
    response?: { data?: { message?: string } };
  } | null;
  const code = authError?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/unauthorized-domain':
      return 'This site is not authorized for Firebase sign-in. In Firebase Console, open Authentication > Settings > Authorized domains and add ayanbastralaya.vercel.app.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in popup was closed before completing.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return authError?.response?.data?.message || authError?.message || 'Authentication failed. Please try again.';
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<DbUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshDbUser = useCallback(async (): Promise<DbUser | null> => {
    if (!auth.currentUser) {
      setDbUser(null);
      return null;
    }
    try {
      const token = await auth.currentUser.getIdToken();
      const { data } = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDbUser(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setDbUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    if (cred.user) {
      const token = await cred.user.getIdToken();
      const { data } = await api.post(
        '/auth/sync',
        { name: cred.user.displayName || '', avatar: cred.user.photoURL || '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDbUser(data);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
    if (cred.user) {
      const token = await cred.user.getIdToken();
      const { data } = await api.post(
        '/auth/sync',
        { name: cred.user.displayName || '', avatar: cred.user.photoURL || '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDbUser(data);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    const trimmedName = name.trim();
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
    if (cred.user) {
      await firebaseUpdateProfile(cred.user, { displayName: trimmedName });
      const refreshedToken = await cred.user.getIdToken(true);
      const { data } = await api.post(
        '/auth/sync',
        { name: trimmedName, forceNameSync: true },
        { headers: { Authorization: `Bearer ${refreshedToken}` } }
      );
      setUser({ ...cred.user, displayName: trimmedName } as User);
      setDbUser(data);
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const updateUserProfile = async (payload: { displayName?: string; photoURL?: string; phone?: string }) => {
    if (!auth.currentUser) throw new Error('Not authenticated');
    if (payload.displayName !== undefined || payload.photoURL !== undefined) {
      await firebaseUpdateProfile(auth.currentUser, {
        displayName: payload.displayName ?? auth.currentUser.displayName,
        photoURL: payload.photoURL ?? auth.currentUser.photoURL,
      });
    }
    const token = await auth.currentUser.getIdToken(true);
    const { data } = await api.put(
      '/users/profile',
      {
        name: payload.displayName,
        avatar: payload.photoURL,
        phone: payload.phone,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setDbUser(data);
    setUser(auth.currentUser ? ({ ...auth.currentUser } as User) : null);
  };

  const logout = async () => {
    await signOut(auth);
    setDbUser(null);
  };

  const getToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        dbUser,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        updateUserProfile,
        refreshDbUser,
        logout,
        getToken,
        isLoaded: !loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export const useUser = () => {
  const context = useContext(AuthContext);
  return {
    user: context.user
      ? {
          id: context.user.uid,
          fullName: context.dbUser?.name || context.user.displayName,
          primaryEmailAddress: { emailAddress: context.user.email },
          imageUrl: context.dbUser?.avatar || context.user.photoURL,
          role: context.dbUser?.role || 'user',
        }
      : null,
    isLoaded: !context.loading,
    isSignedIn: !!context.user,
  };
};
