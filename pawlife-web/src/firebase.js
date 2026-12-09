import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  where
} from 'firebase/firestore';
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCNgrcU2tWoTf2IjSaGiBtmPvReSNzAwcw",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "pawlife-ced47.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "pawlife-ced47",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "pawlife-ced47.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "346326276764",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:346326276764:web:pawlife-web-app"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const GoogleAuthProviderClass = GoogleAuthProvider;
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export {
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  where,
  onAuthStateChanged
};
