import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { Language, UserProfile } from '../types';
import { useToast } from '../components/Toast';

const BOOTSTRAP_ADMIN_EMAIL = 'kishukishorsv123@gmail.com';

interface AuthContextType {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  syncPrivateProfile: (profile: UserProfile, savedSchemeIds: string[]) => Promise<void>;
  loadPrivateProfile: () => Promise<{ profile?: Partial<UserProfile>; savedSchemeIds?: string[] } | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        // Check admin privileges via bootstrapped email OR /admins/{uid}
        let adminFlag = currentUser.email === BOOTSTRAP_ADMIN_EMAIL;
        if (!adminFlag) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            if (adminSnap.exists()) adminFlag = true;
          } catch {
            // Normal citizens won't have admin doc; keep false cleanly
          }
        }
        setIsAdmin(adminFlag);

        // Ensure /users/{uid} summary exists (never auto-escalate role)
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const existingUser = await getDoc(userRef);
          if (!existingUser.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: (currentUser.displayName || 'Citizen').slice(0, 120),
              photoURL: (currentUser.photoURL || '').slice(0, 500),
              role: adminFlag ? 'admin' : 'citizen',
              preferredLanguage: 'en' as Language,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.warn('Unable to initialize user summary doc:', err);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(
        'Signed in to GOVAI NEXUS',
        `Welcome, ${cred.user.displayName || cred.user.email}`,
        'success'
      );
    } catch (err: any) {
      const message = err?.message || 'Sign-in was cancelled or blocked by popup settings.';
      showToast('Authentication Notice', message, 'warning');
    } finally {
      setSigningIn(false);
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      showToast('Signed out', 'Your session has been securely closed.', 'info');
    } catch (err: any) {
      showToast('Sign-out failed', err?.message || 'Unable to sign out right now.', 'error');
    }
  }, [showToast]);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const loadPrivateProfile = useCallback(async () => {
    if (!auth.currentUser) return null;
    const path = `users/${auth.currentUser.uid}/private/profile`;
    try {
      const snap = await getDoc(doc(db, 'users', auth.currentUser.uid, 'private', 'profile'));
      if (!snap.exists()) return null;
      const data = snap.data();
      return {
        profile: {
          name: auth.currentUser.displayName || 'Citizen',
          age: Number(data.age ?? 25),
          gender: data.gender || 'Prefer not to say',
          education: data.education || 'Undergraduate',
          occupation: data.occupation || 'Student',
          annualIncome: Number(data.annualIncome ?? 240000),
          category: data.category || 'General',
          state: data.state || 'Karnataka',
          district: data.district || 'Bengaluru Urban',
          isStudent: Boolean(data.isStudent),
          isFarmer: Boolean(data.isFarmer),
          hasDisability: Boolean(data.hasDisability),
          ownsLand: Boolean(data.ownsLand),
          declaredDocuments: Array.isArray(data.declaredDocuments) ? data.declaredDocuments : [],
        },
        savedSchemeIds: Array.isArray(data.savedSchemeIds) ? data.savedSchemeIds : [],
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }, []);

  const syncPrivateProfile = useCallback(
    async (profile: UserProfile, savedSchemeIds: string[]) => {
      if (!auth.currentUser || !auth.currentUser.emailVerified) return;
      const uid = auth.currentUser.uid;
      const email = auth.currentUser.email || 'citizen@govai-nexus.local';
      const userPath = `users/${uid}`;
      const privatePath = `users/${uid}/private/profile`;

      try {
        // Master Gate precondition: ensure /users/{uid} exists first
        const userSnap = await getDoc(doc(db, 'users', uid));
        if (!userSnap.exists()) {
          await setDoc(doc(db, 'users', uid), {
            uid,
            displayName: (profile.name || auth.currentUser.displayName || 'Citizen').slice(0, 120),
            photoURL: (auth.currentUser.photoURL || '').slice(0, 500),
            role: isAdmin ? 'admin' : 'citizen',
            state: (profile.state || '').slice(0, 80),
            district: (profile.district || '').slice(0, 80),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const existingPrivate = await getDoc(doc(db, 'users', uid, 'private', 'profile'));
        const payload = {
          uid,
          email: email.slice(0, 200),
          age: Math.max(0, Math.min(125, Number(profile.age) || 25)),
          gender: (profile.gender || 'Prefer not to say').slice(0, 40),
          education: (profile.education || 'Undergraduate').slice(0, 80),
          occupation: (profile.occupation || 'Student').slice(0, 80),
          annualIncome: Math.max(0, Math.min(1000000000, Number(profile.annualIncome) || 0)),
          category: (profile.category || 'General').slice(0, 40),
          state: (profile.state || 'Karnataka').slice(0, 80),
          district: (profile.district || 'Bengaluru Urban').slice(0, 80),
          isStudent: Boolean(profile.isStudent),
          isFarmer: Boolean(profile.isFarmer),
          hasDisability: Boolean(profile.hasDisability),
          ownsLand: Boolean(profile.ownsLand),
          savedSchemeIds: savedSchemeIds.slice(0, 50).map((id) => String(id).slice(0, 100)),
          declaredDocuments: (profile.declaredDocuments || []).slice(0, 25).map((d) => String(d).slice(0, 100)),
          updatedAt: serverTimestamp(),
        };

        await setDoc(doc(db, 'users', uid, 'private', 'profile'), payload, { merge: existingPrivate.exists() });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `${userPath} -> ${privatePath}`);
      }
    },
    [isAdmin]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        signingIn,
        signInWithGoogle,
        logout,
        getIdToken,
        syncPrivateProfile,
        loadPrivateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
