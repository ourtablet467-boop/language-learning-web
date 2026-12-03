import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import firebaseAppletConfig from '../firebase-applet-config.json';
import { getLeagueTierForXP } from './data/coursesData';
import {
  CourseId,
  LeaderboardEntry,
  LearnerProfile,
} from './types/language';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || firebaseAppletConfig.apiKey,
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig.authDomain,
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseAppletConfig.appId,
  storageBucket: firebaseAppletConfig.storageBucket,
  messagingSenderId: firebaseAppletConfig.messagingSenderId,
};

const databaseId =
  import.meta.env.VITE_FIREBASE_DATABASE_ID ||
  firebaseAppletConfig.firestoreDatabaseId;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, databaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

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

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export async function signInWithGoogleAccount(): Promise<User | null> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function sanitizeDisplayName(name?: string | null): string {
  const cleaned = (name || 'Scholar').trim().slice(0, 64);
  return cleaned.length > 0 ? cleaned : 'Scholar';
}

function detectCountryFlag(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Dhaka')) return '🇧🇩';
    if (tz.includes('Tokyo')) return '🇯🇵';
    if (tz.includes('Seoul')) return '🇰🇷';
    if (tz.includes('Berlin')) return '🇩🇪';
    if (tz.includes('Paris')) return '🇫🇷';
    if (tz.includes('Madrid')) return '🇪🇸';
    if (tz.includes('Riyadh') || tz.includes('Dubai')) return '🇸🇦';
    if (tz.includes('London')) return '🇬🇧';
    if (tz.includes('New_York') || tz.includes('Los_Angeles') || tz.includes('Chicago')) {
      return '🇺🇸';
    }
  } catch {
    return '🌍';
  }
  return '🌍';
}

export async function fetchRemoteLearnerProfile(
  uid: string
): Promise<Partial<LearnerProfile> | null> {
  const docPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid,
      displayName: String(data.displayName || 'Scholar'),
      photoURL: data.photoURL ? String(data.photoURL) : undefined,
      nativeLang: data.nativeLang === 'bn' ? 'bn' : 'en',
      targetCourseId: data.targetCourseId as CourseId,
      dailyGoal: Number(data.dailyGoal || 50),
      totalXP: Number(data.totalXP || 0),
      weeklyXP: Number(data.weeklyXP || 0),
      dailyXP: Number(data.dailyXP || 0),
      streak: Number(data.streak || 1),
      lastActiveDate: String(data.lastActiveDate || ''),
      hearts: Number(data.hearts ?? 5),
      lastHeartLostAt: Number(data.lastHeartLostAt || 0),
      completedLessons: Array.isArray(data.completedLessons)
        ? (data.completedLessons as string[])
        : [],
      dailyXpLessonsCount: Number(data.dailyXpLessonsCount || 0),
      lastResetDate: String(data.lastResetDate || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function syncProfileToFirestore(
  user: User,
  profile: LearnerProfile
): Promise<void> {
  if (!user?.uid) return;
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const publicPath = `publicProfiles/${uid}`;
  const displayName = sanitizeDisplayName(user.displayName || profile.displayName);
  const photoURL = (user.photoURL || profile.photoURL || '').slice(0, 512);
  const completedLessons = profile.completedLessons.slice(0, 120);

  try {
    const existingSnap = await getDoc(doc(db, 'users', uid));
    if (!existingSnap.exists()) {
      const initialTotal = Math.min(500, Math.max(0, Math.floor(profile.totalXP)));
      const initialWeekly = Math.min(500, Math.max(0, Math.floor(profile.weeklyXP)));
      await setDoc(doc(db, 'users', uid), {
        uid,
        displayName,
        photoURL,
        nativeLang: profile.nativeLang,
        targetCourseId: profile.targetCourseId,
        dailyGoal: profile.dailyGoal,
        totalXP: initialTotal,
        weeklyXP: initialWeekly,
        dailyXP: Math.max(0, Math.floor(profile.dailyXP)),
        streak: Math.max(1, Math.floor(profile.streak)),
        lastActiveDate: profile.lastActiveDate,
        hearts: Math.min(5, Math.max(0, Math.floor(profile.hearts))),
        lastHeartLostAt: Math.max(0, Math.floor(profile.lastHeartLostAt)),
        completedLessons,
        dailyXpLessonsCount: Math.max(0, Math.floor(profile.dailyXpLessonsCount)),
        lastResetDate: profile.lastResetDate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prev = existingSnap.data();
      const prevTotal = Number(prev.totalXP || 0);
      const prevWeekly = Number(prev.weeklyXP || 0);
      const nextTotal = Math.min(
        prevTotal + 50,
        Math.max(prevTotal, Math.floor(profile.totalXP))
      );
      const nextWeekly = Math.min(
        prevWeekly + 50,
        Math.max(prevWeekly, Math.floor(profile.weeklyXP))
      );

      await setDoc(
        doc(db, 'users', uid),
        {
          displayName,
          photoURL,
          nativeLang: profile.nativeLang,
          targetCourseId: profile.targetCourseId,
          dailyGoal: profile.dailyGoal,
          totalXP: nextTotal,
          weeklyXP: nextWeekly,
          dailyXP: Math.max(0, Math.floor(profile.dailyXP)),
          streak: Math.max(1, Math.floor(profile.streak)),
          lastActiveDate: profile.lastActiveDate,
          hearts: Math.min(5, Math.max(0, Math.floor(profile.hearts))),
          lastHeartLostAt: Math.max(0, Math.floor(profile.lastHeartLostAt)),
          completedLessons,
          dailyXpLessonsCount: Math.max(0, Math.floor(profile.dailyXpLessonsCount)),
          lastResetDate: profile.lastResetDate,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  try {
    const publicSnap = await getDoc(doc(db, 'publicProfiles', uid));
    const prevPubTotal = publicSnap.exists() ? Number(publicSnap.data().totalXP || 0) : 0;
    const prevPubWeekly = publicSnap.exists() ? Number(publicSnap.data().weeklyXP || 0) : 0;

    const safeTotal = publicSnap.exists()
      ? Math.min(prevPubTotal + 50, Math.max(prevPubTotal, Math.floor(profile.totalXP)))
      : Math.min(500, Math.max(0, Math.floor(profile.totalXP)));

    const safeWeekly = publicSnap.exists()
      ? Math.min(prevPubWeekly + 50, Math.max(prevPubWeekly, Math.floor(profile.weeklyXP)))
      : Math.min(500, Math.max(0, Math.floor(profile.weeklyXP)));

    const leagueTier = getLeagueTierForXP(safeWeekly).id;

    await setDoc(
      doc(db, 'publicProfiles', uid),
      {
        uid,
        displayName,
        photoURL,
        countryFlag: detectCountryFlag(),
        targetCourseId: profile.targetCourseId,
        weeklyXP: safeWeekly,
        totalXP: safeTotal,
        streak: Math.max(1, Math.floor(profile.streak)),
        leagueTier,
        isPublic: true,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }
}

export async function logLessonAttemptToFirestore(params: {
  uid: string;
  courseId: CourseId;
  lessonId: string;
  accuracy: number;
  durationSeconds: number;
  xpAwarded: number;
  isValid: boolean;
}): Promise<void> {
  const path = 'lessonAttempts';
  try {
    await addDoc(collection(db, path), {
      uid: params.uid,
      courseId: params.courseId,
      lessonId: params.lessonId.slice(0, 64),
      accuracy: Math.min(100, Math.max(0, Math.floor(params.accuracy))),
      durationSeconds: Math.max(0, Math.floor(params.durationSeconds)),
      xpAwarded: Math.min(50, Math.max(0, Math.floor(params.xpAwarded))),
      isValid: Boolean(params.isValid),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchPublicLeaderboard(): Promise<LeaderboardEntry[]> {
  const path = 'publicProfiles';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      orderBy('weeklyXP', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || 'Scholar'),
        photoURL: data.photoURL ? String(data.photoURL) : undefined,
        countryFlag: String(data.countryFlag || '🌍'),
        targetCourseId: (data.targetCourseId || 'en-mastery') as CourseId,
        weeklyXP: Number(data.weeklyXP || 0),
        totalXP: Number(data.totalXP || 0),
        streak: Number(data.streak || 1),
        leagueTier: getLeagueTierForXP(Number(data.weeklyXP || 0)).id,
      };
    });
  } catch {
    return [];
  }
}
