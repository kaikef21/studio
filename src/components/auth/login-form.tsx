
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithPopup, AuthErrorCodes } from "firebase/auth";
import Image from "next/image";

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.658-3.356-11.303-8H6.306C9.656,39.663,16.318,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.012,35.836,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
      </svg>
    );
}

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  async function handleGoogleLogin() {
    setIsLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast({
        title: "Login bem-sucedido",
        description: "Bem-vindo de volta! Redirecionando para o seu dashboard.",
      });
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Erro no login com Google:", error);
      let description = "Ocorreu um erro desconhecido. Tente novamente.";
      
      switch (error.code) {
        case AuthErrorCodes.ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL:
          description = "Já existe uma conta com o mesmo endereço de e-mail de outra fonte.";
          break;
        case AuthErrorCodes.AUTH_DOMAIN_ERROR:
          description = "Houve um problema com o domínio de autenticação.";
          break;
        case AuthErrorCodes.OPERATION_NOT_ALLOWED:
           description = "O login com Google não está habilitado no Firebase.";
           break;
        case AuthErrorCodes.POPUP_BLOCKED_BY_BROWSER:
            description = "O pop-up de login foi bloqueado pelo seu navegador. Por favor, habilite os pop-ups para este site.";
            break;
        case AuthErrorCodes.POPUP_CLOSED_BY_USER:
            description = "A janela de login foi fechada antes da autenticação ser concluída.";
            setIsLoading(false);
            return; // Don't show a toast for this
        case 'auth/api-key-not-valid':
            description = "A chave de API do Firebase não é válida. Verifique a configuração.";
            break;
      }

      toast({
        variant: "destructive",
        title: "Falha no Login",
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-sm shadow-2xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Bem-vindo</CardTitle>
        <CardDescription>Use sua conta Google para acessar o sistema.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          type="button" 
          className="w-full" 
          disabled={isLoading} 
          onClick={handleGoogleLogin}
          variant="outline"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <GoogleIcon className="mr-2 h-5 w-5" />
          )}
          Entrar com Google
        </Button>
      </CardContent>
    </Card>
  );
}
