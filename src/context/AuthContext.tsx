import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_OWNER_EMAIL,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_PLATFORM_SETTINGS,
  type PlatformSettings,
  type StaffUser,
  type UserRole,
} from '../types/sosfly';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  staffProfile: StaffUser | null;
  accessDeniedReason: string | null;
  settings: PlatformSettings;
  refreshSettings: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function emailToSlug(email: string): string {
  return email.toLowerCase().replace(/[^a-z0-9]/g, '_');
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function applyThemeTokens(settings: PlatformSettings) {
  const root = document.documentElement;
  if (/^#[0-9A-Fa-f]{6}$/.test(settings.accentColor)) {
    root.style.setProperty('--fly-accent', settings.accentColor);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [staffProfile, setStaffProfile] = useState<StaffUser | null>(null);
  const [accessDeniedReason, setAccessDeniedReason] = useState<string | null>(null);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);

  const refreshSettings = async () => {
    try {
      const snap = await getDoc(doc(db, 'settings', 'public_config'));
      if (snap.exists()) {
        const data = snap.data();
        const loaded: PlatformSettings = {
          brandName: typeof data.brandName === 'string' ? data.brandName : DEFAULT_PLATFORM_SETTINGS.brandName,
          accentColor: typeof data.accentColor === 'string' ? data.accentColor : DEFAULT_PLATFORM_SETTINGS.accentColor,
          surfaceTone: data.surfaceTone === 'studio-dark' ? 'studio-dark' : 'editorial-light',
          officialEmail: typeof data.officialEmail === 'string' ? data.officialEmail : '',
          officialPhone: typeof data.officialPhone === 'string' ? data.officialPhone : '',
          instagramHandle: typeof data.instagramHandle === 'string' ? data.instagramHandle : '@flypodcastoficial',
          acceptingRequests: typeof data.acceptingRequests === 'boolean' ? data.acceptingRequests : true,
          retentionDays: typeof data.retentionDays === 'number' ? data.retentionDays : 365,
          updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : 'system',
          updatedAt: timestampToIso(data.updatedAt),
        };
        setSettings(loaded);
        applyThemeTokens(loaded);
      }
    } catch {
      // Public settings fallback gracefully to defaults before initial admin save
    }
  };

  useEffect(() => {
    void refreshSettings();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAccessDeniedReason(null);

      if (!user) {
        setStaffProfile(null);
        setAuthReady(true);
        return;
      }

      if (!user.email || !user.emailVerified) {
        setStaffProfile(null);
        setAccessDeniedReason('A sua conta Google precisa de ter o endereço de e-mail verificado.');
        setAuthReady(true);
        return;
      }

      const userRef = doc(db, 'users', user.uid);
      try {
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          if (data.active !== true) {
            setStaffProfile(null);
            setAccessDeniedReason('Esta conta administrativa encontra-se desactivada. Contacte o administrador principal.');
          } else {
            setStaffProfile({
              uid: user.uid,
              name: String(data.name || user.displayName || user.email),
              email: String(data.email || user.email),
              role: (data.role as UserRole) || 'viewer',
              active: true,
              createdAt: timestampToIso(data.createdAt),
              updatedAt: timestampToIso(data.updatedAt),
            });
          }
          setAuthReady(true);
          return;
        }

        // First-time sign in: check bootstrapped owner OR staff_whitelist
        const isOwner = user.email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL;
        if (isOwner) {
          const displayName = (user.displayName || 'Administrador Principal').slice(0, 120);
          await setDoc(userRef, {
            uid: user.uid,
            name: displayName,
            email: user.email,
            role: 'admin',
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setStaffProfile({
            uid: user.uid,
            name: displayName,
            email: user.email,
            role: 'admin',
            active: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          setAuthReady(true);
          return;
        }

        // Check staff_whitelist for invited team member
        const slug = emailToSlug(user.email);
        const whitelistRef = doc(db, 'staff_whitelist', slug);
        const whitelistSnap = await getDoc(whitelistRef);
        if (whitelistSnap.exists() && whitelistSnap.data().active === true) {
          const wl = whitelistSnap.data();
          const role = (wl.role as UserRole) || 'viewer';
          const name = String(wl.name || user.displayName || user.email).slice(0, 120);
          await setDoc(userRef, {
            uid: user.uid,
            name,
            email: user.email,
            role,
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setStaffProfile({
            uid: user.uid,
            name,
            email: user.email,
            role,
            active: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        } else {
          setStaffProfile(null);
          setAccessDeniedReason(
            'Esta conta não está autorizada a aceder ao painel administrativo do SOS FLY. O acesso deve ser previamente autorizado pelo administrador principal.',
          );
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
        setStaffProfile(null);
        setAccessDeniedReason('Não foi possível validar as permissões da sua conta.');
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAccessDeniedReason(null);
    await signInWithPopup(auth, googleAuthProvider);
  };

  const logout = async () => {
    await signOut(auth);
    setStaffProfile(null);
    setAccessDeniedReason(null);
  };

  const getIdToken = async () => {
    if (!auth.currentUser) {
      throw new Error('Utilizador não autenticado.');
    }
    return auth.currentUser.getIdToken();
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        staffProfile,
        accessDeniedReason,
        settings,
        refreshSettings,
        signInWithGoogle,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return ctx;
}
