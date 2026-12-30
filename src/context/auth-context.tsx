"use client";

import * as React from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!auth) {
      const id = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(id);
    }
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = React.useCallback(async () => {
    if (!auth || !googleProvider) {
      throw new Error("Firebase Auth is not configured.");
    }
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = React.useCallback(
    async (email: string, password: string) => {
      if (!auth) throw new Error("Firebase Auth is not configured.");
      await signInWithEmailAndPassword(auth, email, password);
    },
    []
  );

  const signUpWithEmail = React.useCallback(
    async (name: string, email: string, password: string) => {
      if (!auth) throw new Error("Firebase Auth is not configured.");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
    },
    []
  );

  const logout = React.useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      loading,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      logout,
    }),
    [user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
