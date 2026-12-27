import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  deleteUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '@/src/lib/firebase';
import { deleteUserProfileAndData, getOrCreateUserProfile } from '@/src/services/wellnessService';
import type { UserProfile } from '@/src/types/wellness';

interface FirebaseContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<{ ok: boolean; error?: string }>;
  setProfile: (profile: UserProfile | null) => void;
  refreshProfile: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfileForUser = useCallback(async (firebaseUser: User) => {
    try {
      const loaded = await getOrCreateUserProfile(firebaseUser.uid, {
        displayName: firebaseUser.displayName,
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL,
      });
      setProfile(loaded);
      setAuthError(null);
    } catch (error) {
      console.error('Failed to load profile:', error);
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to load your profile. Please try again.'
      );
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadProfileForUser(firebaseUser);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadProfileForUser]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Please allow popups for this site to sign in with Google.');
      } else {
        setAuthError('Could not complete Google sign-in. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  const deleteAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    const current = auth.currentUser;
    if (!current) return { ok: false, error: 'You are not signed in.' };
    try {
      await deleteUserProfileAndData(current.uid);
      await deleteUser(current);
      setUser(null);
      setProfile(null);
      return { ok: true };
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/requires-recent-login') {
        return {
          ok: false,
          error:
            'Your saved data was cleared. Please sign out, sign back in with Google, and press Delete account again to remove your login.',
        };
      }
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Could not delete your account right now.',
      };
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadProfileForUser(auth.currentUser);
  }, [loadProfileForUser]);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        profile,
        authReady,
        authError,
        signingIn,
        signInWithGoogle,
        signOut,
        deleteAccount,
        setProfile,
        refreshProfile,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
