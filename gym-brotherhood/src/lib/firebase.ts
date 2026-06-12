import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0683342814",
  appId: "1:944577787494:web:329d4c54fa08e364d09fa7",
  apiKey: "AIzaSyAYnIEFpIQTB99sf06dLVRHUoc8OcZqxGE",
  authDomain: "gen-lang-client-0683342814.firebaseapp.com",
  databaseURL: `https://ai-studio-d010bc2c-abe6-4b36-bb6b-061bd59bbfde`,
  storageBucket: "gen-lang-client-0683342814.firebasestorage.app",
  messagingSenderId: "944577787494",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-d010bc2c-abe6-4b36-bb6b-061bd59bbfde");
export const googleProvider = new GoogleAuthProvider();
