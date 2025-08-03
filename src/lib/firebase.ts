
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration, provided by the user.
const firebaseConfig = {
  apiKey: "AIzaSyAfCtVPaALWSYpcgL25DCG09qqJyYtB8hQ",
  authDomain: "controle-mudancas---alvoar.firebaseapp.com",
  projectId: "controle-mudancas---alvoar",
  storageBucket: "controle-mudancas---alvoar.appspot.com",
  messagingSenderId: "945858675054",
  appId: "1:945858675054:web:861f0fd98495389400417f",
  measurementId: "G-PZ2QP91NX8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the Firebase services you will use
export const storage = getStorage(app);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});
