import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  deleteCoverLetterFromFirestore,
  getUserProfileFromFirestore,
  getUserSettingsFromFirestore,
  saveCoverLetterInFirestore,
  saveUserSettingsInFirestore,
  signInWithGooglePopup,
  signOutUser,
  subscribeUserCoverLetters,
  testFirestoreConnection,
  upsertUserProfileInFirestore,
} from '../lib/firebase';
import { INITIAL_DEMO_LETTERS, SAMPLE_GENERATOR_INPUT } from '../data/sampleData';
import type {
  AppRoute,
  CoverLetterFormInput,
  CoverLetterRecord,
  UserProfileRecord,
  UserSettingsRecord,
} from '../types/coverLetter';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

const VALID_ROUTES = new Set<AppRoute>([
  '/',
  '/login',
  '/signup',
  '/dashboard',
  '/generator',
  '/preview',
  '/saved',
  '/analyzer',
  '/settings',
  '/about',
  '/contact',
]);

const LOCAL_LETTERS_KEY = 'clg_local_letters_v1';
const LOCAL_PROFILE_KEY = 'clg_local_profile_v1';
const LOCAL_SETTINGS_KEY = 'clg_local_settings_v1';

function parseRoute(pathname: string): AppRoute {
  const clean = (pathname.replace(/\/+$/, '') || '/') as AppRoute;
  return VALID_ROUTES.has(clean) ? clean : '/';
}

const DEFAULT_PROFILE: UserProfileRecord = {
  uid: 'demo-workspace',
  name: SAMPLE_GENERATOR_INPUT.fullName,
  email: SAMPLE_GENERATOR_INPUT.email,
  phone: SAMPLE_GENERATOR_INPUT.phone,
  location: SAMPLE_GENERATOR_INPUT.location,
  linkedinUrl: 'https://linkedin.com/in/claire-bennett-pm',
  defaultResume: SAMPLE_GENERATOR_INPUT.resumeContent,
  defaultExperience: SAMPLE_GENERATOR_INPUT.professionalExperience,
  defaultSkills: SAMPLE_GENERATOR_INPUT.skills,
  defaultEducation: SAMPLE_GENERATOR_INPUT.education,
  createdAt: '2026-11-18T08:00:00.000Z',
  updatedAt: '2026-11-26T09:00:00.000Z',
};

const DEFAULT_SETTINGS: UserSettingsRecord = {
  userId: 'demo-workspace',
  defaultTone: 'Professional',
  defaultTemplate: 'classic',
  defaultLanguage: 'English (US)',
  subscriptionPlan: 'pro',
  updatedAt: '2026-11-26T09:00:00.000Z',
};

function loadLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  route: AppRoute;
  navigate: (to: AppRoute) => void;
  user: User | null;
  authLoading: boolean;
  letters: CoverLetterRecord[];
  lettersLoading: boolean;
  activeLetterId: string | null;
  activeLetter: CoverLetterRecord | null;
  setActiveLetterId: (id: string | null) => void;
  draftGeneratorPrefill: Partial<CoverLetterFormInput> | null;
  setDraftGeneratorPrefill: (prefill: Partial<CoverLetterFormInput> | null) => void;
  profile: UserProfileRecord;
  settings: UserSettingsRecord;
  toasts: ToastMessage[];
  notify: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  saveLetter: (letter: CoverLetterRecord, isNew?: boolean) => Promise<void>;
  deleteLetter: (id: string) => Promise<void>;
  duplicateLetter: (letter: CoverLetterRecord) => Promise<CoverLetterRecord>;
  saveProfile: (updates: Partial<UserProfileRecord>) => Promise<void>;
  saveSettings: (updates: Partial<UserSettingsRecord>) => Promise<void>;
  openLetterInPreview: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return '/';
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && window.location.pathname === '/') {
      return '/dashboard';
    }
    return parseRoute(window.location.pathname);
  });

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [letters, setLetters] = useState<CoverLetterRecord[]>(() =>
    loadLocalJson<CoverLetterRecord[]>(LOCAL_LETTERS_KEY, INITIAL_DEMO_LETTERS)
  );
  const [lettersLoading, setLettersLoading] = useState(false);
  const [activeLetterId, setActiveLetterId] = useState<string | null>(() => {
    const initial = loadLocalJson<CoverLetterRecord[]>(LOCAL_LETTERS_KEY, INITIAL_DEMO_LETTERS);
    return initial[0]?.id ?? null;
  });
  const [draftGeneratorPrefill, setDraftGeneratorPrefill] =
    useState<Partial<CoverLetterFormInput> | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord>(() =>
    loadLocalJson<UserProfileRecord>(LOCAL_PROFILE_KEY, DEFAULT_PROFILE)
  );
  const [settings, setSettings] = useState<UserSettingsRecord>(() =>
    loadLocalJson<UserSettingsRecord>(LOCAL_SETTINGS_KEY, DEFAULT_SETTINGS)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((to: AppRoute) => {
    setRoute(to);
    if (typeof window !== 'undefined' && window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const handlePop = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Validate Firestore connection on startup (required by Firebase integration)
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Firebase Auth listener + Firestore user data sync
  useEffect(() => {
    let unsubscribeLetters: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubscribeLetters) {
        unsubscribeLetters();
        unsubscribeLetters = null;
      }

      setUser(firebaseUser);
      setAuthLoading(false);

      if (!firebaseUser) {
        const localLetters = loadLocalJson<CoverLetterRecord[]>(
          LOCAL_LETTERS_KEY,
          INITIAL_DEMO_LETTERS
        );
        setLetters(localLetters);
        setProfile(loadLocalJson<UserProfileRecord>(LOCAL_PROFILE_KEY, DEFAULT_PROFILE));
        setSettings(loadLocalJson<UserSettingsRecord>(LOCAL_SETTINGS_KEY, DEFAULT_SETTINGS));
        setLettersLoading(false);
        return;
      }

      setLettersLoading(true);
      try {
        await upsertUserProfileInFirestore(firebaseUser.uid, {
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          email: firebaseUser.email || 'user@example.com',
        });

        const [remoteProfile, remoteSettings] = await Promise.all([
          getUserProfileFromFirestore(firebaseUser.uid),
          getUserSettingsFromFirestore(firebaseUser.uid),
        ]);

        if (remoteProfile) {
          setProfile(remoteProfile);
        } else {
          setProfile({
            ...DEFAULT_PROFILE,
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'User',
            email: firebaseUser.email || '',
          });
        }

        if (remoteSettings) {
          setSettings(remoteSettings);
        } else {
          const initialSettings: UserSettingsRecord = {
            ...DEFAULT_SETTINGS,
            userId: firebaseUser.uid,
            updatedAt: new Date().toISOString(),
          };
          await saveUserSettingsInFirestore(firebaseUser.uid, {
            defaultTone: initialSettings.defaultTone,
            defaultTemplate: initialSettings.defaultTemplate,
            defaultLanguage: initialSettings.defaultLanguage,
            subscriptionPlan: initialSettings.subscriptionPlan,
          });
          setSettings(initialSettings);
        }

        unsubscribeLetters = subscribeUserCoverLetters(
          firebaseUser.uid,
          (remoteLetters) => {
            setLetters(remoteLetters);
            setLettersLoading(false);
            setActiveLetterId((curr) => {
              if (curr && remoteLetters.some((l) => l.id === curr)) return curr;
              return remoteLetters[0]?.id ?? null;
            });
          },
          () => {
            setLettersLoading(false);
            notify('error', 'Unable to sync cover letters from cloud storage.');
          }
        );
      } catch {
        setLettersLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeLetters) unsubscribeLetters();
    };
  }, [notify]);

  const persistLocalLetters = useCallback((next: CoverLetterRecord[]) => {
    try {
      window.localStorage.setItem(LOCAL_LETTERS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithGooglePopup();
      notify('success', 'Signed in with Google. Your workspace is now synced.');
      navigate('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      if (message.includes('popup-closed-by-user')) {
        notify('info', 'Sign-in popup was closed before completing.');
      } else {
        notify('error', 'Google sign-in could not be completed. Please try again.');
      }
    }
  }, [navigate, notify]);

  const logout = useCallback(async () => {
    try {
      await signOutUser();
      notify('info', 'You have been signed out.');
      navigate('/');
    } catch {
      notify('error', 'Could not complete sign out. Please try again.');
    }
  }, [navigate, notify]);

  const saveLetter = useCallback(
    async (letter: CoverLetterRecord, isNew = false) => {
      const now = new Date().toISOString();
      const updatedLetter: CoverLetterRecord = {
        ...letter,
        userId: user ? user.uid : 'demo-workspace',
        updatedAt: now,
        createdAt: isNew ? now : letter.createdAt || now,
      };

      if (user) {
        await saveCoverLetterInFirestore(user.uid, updatedLetter, isNew);
      } else {
        setLetters((prev) => {
          const exists = prev.some((item) => item.id === updatedLetter.id);
          const next = exists
            ? prev.map((item) => (item.id === updatedLetter.id ? updatedLetter : item))
            : [updatedLetter, ...prev];
          persistLocalLetters(next);
          return next;
        });
      }
      setActiveLetterId(updatedLetter.id);
    },
    [persistLocalLetters, user]
  );

  const deleteLetter = useCallback(
    async (id: string) => {
      if (user) {
        await deleteCoverLetterFromFirestore(id);
      } else {
        setLetters((prev) => {
          const next = prev.filter((item) => item.id !== id);
          persistLocalLetters(next);
          return next;
        });
      }
      setActiveLetterId((curr) => (curr === id ? null : curr));
      notify('info', 'Cover letter deleted.');
    },
    [notify, persistLocalLetters, user]
  );

  const duplicateLetter = useCallback(
    async (letter: CoverLetterRecord): Promise<CoverLetterRecord> => {
      const now = new Date().toISOString();
      const copy: CoverLetterRecord = {
        ...letter,
        id: `letter_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        jobTitle: `${letter.jobTitle} (Copy)`,
        status: 'draft',
        createdAt: now,
        updatedAt: now,
      };
      await saveLetter(copy, true);
      notify('success', 'Created a duplicate draft.');
      return copy;
    },
    [notify, saveLetter]
  );

  const saveProfile = useCallback(
    async (updates: Partial<UserProfileRecord>) => {
      const now = new Date().toISOString();
      const next: UserProfileRecord = {
        ...profile,
        ...updates,
        uid: user ? user.uid : 'demo-workspace',
        updatedAt: now,
      };
      if (user) {
        await upsertUserProfileInFirestore(user.uid, next);
      } else {
        try {
          window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
      setProfile(next);
      notify('success', 'Profile saved.');
    },
    [notify, profile, user]
  );

  const saveSettings = useCallback(
    async (updates: Partial<UserSettingsRecord>) => {
      const now = new Date().toISOString();
      const next: UserSettingsRecord = {
        ...settings,
        ...updates,
        userId: user ? user.uid : 'demo-workspace',
        updatedAt: now,
      };
      if (user) {
        await saveUserSettingsInFirestore(user.uid, {
          defaultTone: next.defaultTone,
          defaultTemplate: next.defaultTemplate,
          defaultLanguage: next.defaultLanguage,
          subscriptionPlan: next.subscriptionPlan,
        });
      } else {
        try {
          window.localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
      setSettings(next);
      notify('success', 'Preferences updated.');
    },
    [notify, settings, user]
  );

  const openLetterInPreview = useCallback(
    (id: string) => {
      setActiveLetterId(id);
      navigate('/preview');
    },
    [navigate]
  );

  const activeLetter = useMemo(() => {
    if (!letters.length) return null;
    if (activeLetterId) {
      return letters.find((l) => l.id === activeLetterId) || letters[0];
    }
    return letters[0];
  }, [activeLetterId, letters]);

  const value: AppContextValue = {
    route,
    navigate,
    user,
    authLoading,
    letters,
    lettersLoading,
    activeLetterId,
    activeLetter,
    setActiveLetterId,
    draftGeneratorPrefill,
    setDraftGeneratorPrefill,
    profile,
    settings,
    toasts,
    notify,
    dismissToast,
    signInWithGoogle,
    logout,
    saveLetter,
    deleteLetter,
    duplicateLetter,
    saveProfile,
    saveSettings,
    openLetterInPreview,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
