
"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { User } from '@/lib/types';
import { users } from '@/lib/data';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // User is signed in.
        // Find the corresponding user in our data.ts file by email.
        const appUser = users.find(u => u.email === firebaseUser.email);
        setCurrentUser(appUser || null);
      } else {
        // User is signed out.
        setCurrentUser(null);
        // Redirect to login page if not already there.
        if (pathname !== '/') {
            router.push('/');
        }
      }
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router, pathname]);

  // Render a loading state or null while checking auth status
  if (isLoading) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Carregando...</p>
            </div>
        </div>
    );
  }
  
  // Se não estiver carregando e não houver usuário, mas o usuário estiver tentando acessar uma página protegida
  if (!isLoading && !currentUser && pathname.startsWith('/dashboard')) {
    router.push('/');
    return null; // ou um loader, enquanto redireciona
  }

  // Se o usuário estiver logado ou na página de login, renderize o conteúdo
  if (currentUser || pathname === '/') {
    return (
        <UserContext.Provider value={{ currentUser, setCurrentUser, isLoading }}>
        {children}
        </UserContext.Provider>
    );
  }

  return null;
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUserContext must be used within a UserProvider');
  }
  return context;
};
