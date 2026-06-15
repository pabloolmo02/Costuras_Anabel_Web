'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, firebaseClient } from '@/lib/firebase';
import { onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import AuthModal from '@/components/AuthModal';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => void;      // Abre el modal
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let unsubscribeSnapshot: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(firebaseClient.auth, async (firebaseUser) => {
      // Cancelar listener anterior si cambia el usuario
      if (unsubscribeSnapshot) { unsubscribeSnapshot(); unsubscribeSnapshot = null; }

      if (firebaseUser) {
        try {
          const userRef = doc(firebaseClient.db, 'users', firebaseUser.uid);

          // Aseguramos que el documento existe antes de escuchar
          const userDoc = await getDoc(userRef);
          if (!userDoc.exists()) {
            const appUser: User = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuaria',
              isPremium: false,
              purchasedPatterns: [],
              cancelAtPeriodEnd: false,
            };
            await setDoc(userRef, appUser);
          }

          // Escuchar cambios en tiempo real (isPremium, purchasedPatterns, etc.)
          unsubscribeSnapshot = onSnapshot(userRef, (snap) => {
            if (snap.exists()) {
              setUser(snap.data() as User);
            }
            setLoading(false);
            setModalOpen(false);
          });

        } catch (error) {
          console.warn('Advertencia: Permisos de Firestore insuficientes.', error);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Usuaria',
            isPremium: false,
            purchasedPatterns: [],
            cancelAtPeriodEnd: false,
          });
          setLoading(false);
          setModalOpen(false);
        }
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  // Abre el modal
  const login = () => setModalOpen(true);

  const logout = async () => {
    await fbSignOut(firebaseClient.auth);
  };

  // Sign-in con Email y Contraseña
  const handleEmailSignIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(firebaseClient.auth, email, password);
  };

  // Registro con Email, Contraseña y Nombre
  const handleEmailSignUp = async (email: string, password: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(firebaseClient.auth, email, password);
    // Actualizamos el perfil de Firebase Auth con el nombre
    await updateProfile(cred.user, { displayName: name });
    // Creamos el documento en Firestore manualmente ya que el onAuthStateChanged
    // puede pillar el displayName antes de hacer updateProfile
    const userRef = doc(firebaseClient.db, 'users', cred.user.uid);
    const appUser: User = {
      uid: cred.user.uid,
      email: email,
      displayName: name,
      isPremium: false,
      purchasedPatterns: [],
      cancelAtPeriodEnd: false,
    };
    await setDoc(userRef, appUser);
    setUser(appUser);
  };

  // Sign-in con Google
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(firebaseClient.auth, provider);
  };

  const handlePasswordReset = async (email: string) => {
    await sendPasswordResetEmail(firebaseClient.auth, email);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, resetPassword: handlePasswordReset }}>
      {children}
      <AuthModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
        onGoogleSignIn={handleGoogleSignIn}
        onPasswordReset={handlePasswordReset}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
