import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  CoverLetterRecord,
  UserProfileRecord,
  UserSettingsRecord,
} from '../types/coverLetter';
import { sanitizeString } from '../utils/letterValidation';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGooglePopup() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export async function upsertUserProfileInFirestore(
  uid: string,
  profile: Partial<UserProfileRecord> & { name: string; email: string }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    const cleanPayload = {
      name: sanitizeString(profile.name, 120) || 'User',
      email: sanitizeString(profile.email, 200),
      phone: sanitizeString(profile.phone, 40),
      location: sanitizeString(profile.location, 120),
      linkedinUrl: sanitizeString(profile.linkedinUrl, 300),
      defaultResume: sanitizeString(profile.defaultResume, 20000),
      defaultExperience: sanitizeString(profile.defaultExperience, 8000),
      defaultSkills: sanitizeString(profile.defaultSkills, 3000),
      defaultEducation: sanitizeString(profile.defaultEducation, 3000),
      updatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        ...cleanPayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, cleanPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfileFromFirestore(uid: string): Promise<UserProfileRecord | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: data.uid,
      name: data.name || '',
      email: data.email || '',
      phone: data.phone || '',
      location: data.location || '',
      linkedinUrl: data.linkedinUrl || '',
      defaultResume: data.defaultResume || '',
      defaultExperience: data.defaultExperience || '',
      defaultSkills: data.defaultSkills || '',
      defaultEducation: data.defaultEducation || '',
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserSettingsInFirestore(
  uid: string,
  settings: Omit<UserSettingsRecord, 'userId' | 'updatedAt'>
): Promise<void> {
  const path = `users/${uid}/settings/preferences`;
  const ref = doc(db, 'users', uid, 'settings', 'preferences');
  try {
    const snap = await getDoc(ref);
    const payload = {
      defaultTone: settings.defaultTone,
      defaultTemplate: settings.defaultTemplate,
      defaultLanguage: sanitizeString(settings.defaultLanguage, 40) || 'English (US)',
      subscriptionPlan: settings.subscriptionPlan,
      updatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        userId: uid,
        ...payload,
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserSettingsFromFirestore(uid: string): Promise<UserSettingsRecord | null> {
  const path = `users/${uid}/settings/preferences`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'settings', 'preferences'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      userId: data.userId,
      defaultTone: data.defaultTone,
      defaultTemplate: data.defaultTemplate,
      defaultLanguage: data.defaultLanguage,
      subscriptionPlan: data.subscriptionPlan,
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCoverLetterInFirestore(
  uid: string,
  letter: CoverLetterRecord,
  isNew: boolean
): Promise<void> {
  const safeId = letter.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120) || `letter_${Date.now()}`;
  const path = `coverLetters/${safeId}`;
  const ref = doc(db, 'coverLetters', safeId);

  const sanitizedData = {
    fullName: sanitizeString(letter.fullName, 120) || 'Candidate',
    email: sanitizeString(letter.email, 200) || 'candidate@example.com',
    phone: sanitizeString(letter.phone, 40),
    location: sanitizeString(letter.location, 120),
    jobTitle: sanitizeString(letter.jobTitle, 160) || 'Role',
    companyName: sanitizeString(letter.companyName, 160) || 'Company',
    hiringManagerName: sanitizeString(letter.hiringManagerName, 120),
    jobDescription: sanitizeString(letter.jobDescription, 20000) || 'Job description',
    professionalExperience: sanitizeString(letter.professionalExperience, 8000),
    skills: sanitizeString(letter.skills, 3000),
    education: sanitizeString(letter.education, 3000),
    resumeContent: sanitizeString(letter.resumeContent, 25000),
    additionalAchievements: sanitizeString(letter.additionalAchievements, 4000),
    generatedContent: sanitizeString(letter.generatedContent, 15000) || 'Draft letter',
    emailVersion: sanitizeString(letter.emailVersion, 8000),
    writingTone: letter.writingTone,
    templateId: letter.templateId,
    language: sanitizeString(letter.language, 40) || 'English (US)',
    status: letter.status,
    matchScore: Math.max(0, Math.min(100, Number(letter.matchScore) || 0)),
    matchedKeywords: (letter.matchedKeywords || []).slice(0, 30).map((k) => sanitizeString(k, 120)),
    missingKeywords: (letter.missingKeywords || []).slice(0, 30).map((k) => sanitizeString(k, 120)),
    versions: (letter.versions || []).slice(0, 10).map((v) => ({
      id: sanitizeString(v.id, 60),
      label: sanitizeString(v.label, 80),
      tone: v.tone,
      content: sanitizeString(v.content, 15000),
      createdAt: sanitizeString(v.createdAt, 40),
    })),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(ref, {
        userId: uid,
        ...sanitizedData,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, sanitizedData);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCoverLetterFromFirestore(letterId: string): Promise<void> {
  const path = `coverLetters/${letterId}`;
  try {
    await deleteDoc(doc(db, 'coverLetters', letterId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserCoverLetters(
  uid: string,
  onData: (letters: CoverLetterRecord[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'coverLetters';
  const q = query(
    collection(db, path),
    where('userId', '==', uid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CoverLetterRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: d.userId,
          fullName: d.fullName || '',
          email: d.email || '',
          phone: d.phone || '',
          location: d.location || '',
          jobTitle: d.jobTitle || '',
          companyName: d.companyName || '',
          hiringManagerName: d.hiringManagerName || '',
          jobDescription: d.jobDescription || '',
          professionalExperience: d.professionalExperience || '',
          skills: d.skills || '',
          education: d.education || '',
          resumeContent: d.resumeContent || '',
          additionalAchievements: d.additionalAchievements || '',
          generatedContent: d.generatedContent || '',
          emailVersion: d.emailVersion || '',
          writingTone: d.writingTone || 'Professional',
          templateId: d.templateId || 'classic',
          language: d.language || 'English (US)',
          status: d.status || 'draft',
          matchScore: typeof d.matchScore === 'number' ? d.matchScore : 0,
          matchedKeywords: Array.isArray(d.matchedKeywords) ? d.matchedKeywords : [],
          missingKeywords: Array.isArray(d.missingKeywords) ? d.missingKeywords : [],
          versions: Array.isArray(d.versions) ? d.versions : [],
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });
      items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}
