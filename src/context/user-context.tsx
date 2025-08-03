
"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { User } from '@/lib/types';
import { users } from '@/lib/data';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface UserContextType {
  currentUser: User | null;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // Primeiro, tentamos encontrar o usuário na nossa lista de dados para obter perfis e detalhes.
        let appUser = users.find(u => u.email === firebaseUser.email);

        // Se o usuário não for encontrado na nossa lista (por exemplo, um novo usuário),
        // criamos um objeto de usuário básico a partir dos dados do Firebase.
        // Isso garante que o login sempre funcione para qualquer usuário autenticado no Firebase.
        if (!appUser) {
          appUser = {
            id: firebaseUser.uid,
            email: firebaseUser.email!,
            name: firebaseUser.displayName || firebaseUser.email!.split('@')[0],
            avatarUrl: firebaseUser.photoURL || `https://placehold.co/100x100`,
            roles: ['Solicitante'], // Todo usuário começa como Solicitante
          };
        }
        
        setCurrentUser(appUser);
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{ currentUser, isLoading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUserContext deve ser usado dentro de um UserProvider');
  }
  return context;
};
