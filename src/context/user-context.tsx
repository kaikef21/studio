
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
        // Simula a busca do usuário no nosso sistema. Em uma aplicação real, isso viria de um DB.
        const appUser = users.find(u => u.email === firebaseUser.email);
        setCurrentUser(appUser || null);
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Só executa a lógica de redirecionamento DEPOIS que o carregamento inicial terminar.
    if (!isLoading) {
      const isAuthPage = pathname === '/';
      
      // Se o usuário não está logado e tenta acessar uma página protegida, redireciona para o login.
      if (!currentUser && !isAuthPage) {
        router.push('/');
      }
      
      // Se o usuário está logado e tenta acessar a página de login, redireciona para o dashboard.
      if (currentUser && isAuthPage) {
        router.push('/dashboard');
      }
    }
  }, [currentUser, isLoading, pathname, router]);

  // Enquanto o Firebase verifica a autenticação, mostramos uma tela de carregamento.
  // Também mostramos o carregamento se estamos prestes a redirecionar para evitar piscar a tela.
  if (isLoading || (!currentUser && pathname !== '/')) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Carregando...</p>
            </div>
        </div>
    );
  }

  return (
    <UserContext.Provider value={{ currentUser, setCurrentUser, isLoading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUserContext must be used within a UserProvider');
  }
  return context;
};
