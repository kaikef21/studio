// firebase.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, OAuthProvider } from "firebase/auth";

// Configuração do Firebase para o projeto controle-mudancas---alvoar
const firebaseConfig = {
  apiKey: "AIzaSyAfCtVPaALWSYpcgL25DCG09qqJyYtB8hQ",
  authDomain: "controle-mudancas---alvoar.firebaseapp.com",
  projectId: "controle-mudancas---alvoar",
  storageBucket: "controle-mudancas---alvoar.appspot.com",
  messagingSenderId: "1006593956239",
  appId: "1:1006593956239:web:a296a1a89f7b1f31c2c366"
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

// Provedor de autenticação da Microsoft
export const microsoftProvider = new OAuthProvider('microsoft.com');
microsoftProvider.setCustomParameters({
  prompt: "select_account",
});