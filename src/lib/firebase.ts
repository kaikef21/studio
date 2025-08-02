// firebase.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Configuração do Firebase fornecida pelo usuário
const firebaseConfig = {
  apiKey: "AIzaSyAfCtVPaALWSYpcgL25DCG09qqJyYtB8hQ",
  authDomain: "controle-mudancas---alvoar.firebaseapp.com",
  projectId: "controle-mudancas---alvoar",
  storageBucket: "controle-mudancas---alvoar.firebasestorage.app",
  messagingSenderId: "945858675054",
  appId: "1:945858675054:web:861f0fd98495389400417f",
  measurementId: "G-PZ2QP91NX8"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta os serviços do Firebase que você vai usar
export const db = getFirestore(app);
export const auth = getAuth(app);

// Provedor de autenticação do Google
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});
