
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration, provided by the user.
const firebaseConfig = {
  apiKey: "AIzaSyAfCtVPaALWSYpcgL25DCG09qqJyYtB8hQ",
  authDomain: "controle-mudancas---alvoar.firebaseapp.com",
  projectId: "controle-mudancas---alvoar",
  storageBucket: "controle-mudancas---alvoar.firebasestorage.app",
  messagingSenderId: "945858675054",
  appId: "1:945858675054:web:861f0fd98495389400417f",
  measurementId: "G-PZ2QP91NX8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the Firebase services you will use
// We are not using Firestore (db) for now, but keeping the export pattern.
export const db = {}; // Placeholder for now
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});
