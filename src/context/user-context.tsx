
"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { User } from '@/lib/types';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

interface UserContextType {
  currentUser: User | null;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // Usuário autenticado no Firebase, buscar perfil no Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          // Usuário encontrado no Firestore, definir como usuário atual
          setCurrentUser({ id: userDoc.id, ...userDoc.data() } as User);
        } else {
          // Usuário autenticado mas sem perfil no Firestore. 
          // Isso pode acontecer se o cadastro no Firestore falhar.
          // Por enquanto, criamos um usuário básico para a sessão.
          console.warn("Usuário autenticado no Firebase mas não encontrado no Firestore.");
          const basicUser: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email!,
            name: firebaseUser.displayName || firebaseUser.email!.split('@')[0],
            avatarUrl: firebaseUser.photoURL || `https://placehold.co/100x100.png`,
            roles: ['Solicitante'],
          };
          setCurrentUser(basicUser);
        }
      } else {
        // Nenhum usuário autenticado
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
