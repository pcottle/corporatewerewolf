import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

// Public web config — safe to hardcode; security lives in Firestore rules.
const firebaseConfig = {
  apiKey: "AIzaSyBQd-6Hg7SWdDSgyzkZZ_Pi8IJUuKxy0D0",
  authDomain: "corporatewerewolf.firebaseapp.com",
  projectId: "corporatewerewolf",
  storageBucket: "corporatewerewolf.firebasestorage.app",
  messagingSenderId: "248049394271",
  appId: "1:248049394271:web:61973f294adbc552a4b1ea",
  measurementId: "G-LT3D9H8G0X",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);

// Resolves with the signed-in (anonymous) user once auth has settled.
export const authReady: Promise<User> = new Promise((resolve, reject) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      unsubscribe();
      resolve(user);
    } else {
      signInAnonymously(auth).catch(reject);
    }
  });
});

export default app;
