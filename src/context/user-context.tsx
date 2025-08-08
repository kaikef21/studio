
"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, Dispatch, SetStateAction } from 'react';
import type { User, UserActivity } from '@/lib/types';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: Dispatch<SetStateAction<User | null>>;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const recordUserActivity = async (userId: string, activity: string) => {
    const userDocRef = doc(db, "users", userId);
    const newActivity: UserActivity = {
        activity,
        timestamp: new Date().toISOString(),
    };
    try {
        await updateDoc(userDocRef, {
            activityHistory: arrayUnion(newActivity)
        });
    } catch (error) {
        console.error("Failed to record user activity:", error);
    }
}

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      try {
        if (firebaseUser) {
          // User is signed in, see if they are in Firestore
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            // User found in Firestore, set as current user
            const userData = { id: userDoc.id, ...userDoc.data() } as User;
            setCurrentUser(userData);
            
            // Don't record login on every single auth state change, only on initial load.
            // This prevents duplicate entries when hot-reloading.
            if (!currentUser) { 
                await recordUserActivity(firebaseUser.uid, 'Login realizado');
            }

          } else {
            // This case should ideally not happen in production if user creation is robust
            console.warn("User authenticated in Firebase but not found in Firestore.");
            setCurrentUser(null); // Treat as not fully logged in
          }
        } else {
          // No user signed in
          setCurrentUser(null);
        }
      } catch (error) {
        console.error("Error during auth state change:", error);
        setCurrentUser(null);
      } finally {
        setIsLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{ currentUser, isLoading, setCurrentUser }}>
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
