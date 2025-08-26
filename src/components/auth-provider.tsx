'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { FirebaseApp } from 'firebase/app';

const AuthContext = createContext<{ user: User | null; initialized: boolean }>({ user: null, initialized: false });

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const auth = getAuth(app);

  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setInitialized(true);
    });

    return () => unsubscribe();
  }, [auth]);

  return <AuthContext.Provider value={{ user, initialized }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
