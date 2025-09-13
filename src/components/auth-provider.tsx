'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { app } from '@/lib/firebase'; // Ensure app is imported to initialize Firebase

const AuthContext = createContext<{ user: User | null; initialized: boolean }>({ user: null, initialized: false });

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // getAuth() will use the initialized 'app' instance from firebase.ts
    const auth = getAuth(app); 
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setInitialized(true);
    });

    return () => unsubscribe();
  }, []);

  return <AuthContext.Provider value={{ user, initialized }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
