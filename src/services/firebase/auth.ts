import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';
import type { User, UserRole, UserSettings } from '@/types';

// Default settings for new users
const defaultSettings: UserSettings = {
  theme: 'system',
  soundEnabled: true,
  soundVolume: 0.7,
  musicEnabled: true,
  musicVolume: 0.5,
  vibrationEnabled: true,
  notificationsEnabled: true,
  language: 'ko',
  fontSize: 'medium',
  highContrast: false,
  reducedMotion: false,
};

// Default stats for new users
const defaultStats = {
  totalGames: 0,
  totalCorrect: 0,
  totalQuestions: 0,
  totalScore: 0,
  winCount: 0,
  topThreeCount: 0,
  currentStreak: 0,
  bestStreak: 0,
  level: 1,
  exp: 0,
  expToNextLevel: 100,
  badges: [] as string[],
};

// Register new user
export const registerUser = async (
  email: string,
  password: string,
  displayName: string,
  role: UserRole = 'student'
): Promise<FirebaseUser> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const { user } = userCredential;

  // Update profile with display name
  await updateProfile(user, { displayName });

  // Create user document in Firestore
  const userData: Partial<User> = {
    uid: user.uid,
    email: user.email!,
    displayName,
    photoURL: user.photoURL || undefined,
    role,
    approved: role === 'student', // Students are auto-approved
    stats: defaultStats,
    subjectStats: {},
    settings: defaultSettings,
    createdAt: serverTimestamp() as never,
    updatedAt: serverTimestamp() as never,
    lastLoginAt: serverTimestamp() as never,
    loginCount: 1,
    deviceTokens: [],
  };

  await setDoc(doc(db, 'users', user.uid), userData);

  // Send email verification
  await sendEmailVerification(user);

  return user;
};

// Sign in
export const signIn = async (email: string, password: string): Promise<FirebaseUser> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);

  // Update last login
  await setDoc(
    doc(db, 'users', userCredential.user.uid),
    {
      lastLoginAt: serverTimestamp(),
      loginCount: (await getDoc(doc(db, 'users', userCredential.user.uid))).data()?.loginCount + 1 || 1,
    },
    { merge: true }
  );

  return userCredential.user;
};

// Sign out
export const signOut = async (): Promise<void> => {
  await firebaseSignOut(auth);
};

// Reset password
export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

// Get user data from Firestore
export const getUserData = async (uid: string): Promise<User | null> => {
  const docSnap = await getDoc(doc(db, 'users', uid));
  if (docSnap.exists()) {
    return docSnap.data() as User;
  }
  return null;
};

// Update user profile
export const updateUserProfile = async (
  uid: string,
  data: Partial<User>
): Promise<void> => {
  await setDoc(
    doc(db, 'users', uid),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
};

// Auth state observer
export const onAuthChange = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Check if user is teacher
export const isTeacher = async (uid: string): Promise<boolean> => {
  const userData = await getUserData(uid);
  return userData?.role === 'teacher' && userData?.approved === true;
};

// Check if user is admin
export const isAdmin = async (uid: string): Promise<boolean> => {
  const userData = await getUserData(uid);
  return userData?.role === 'super_admin';
};
