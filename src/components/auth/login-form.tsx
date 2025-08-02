
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { auth, microsoftProvider } from "@/lib/firebase";
import { signInWithPopup, AuthErrorCodes } from "firebase/auth";
import Image from "next/image";

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  async function handleMicrosoftLogin() {
    setIsLoading(true);
    try {
      await signInWithPopup(auth, microsoftProvider);
      toast({
        title: "Login bem-sucedido",
        description: "Bem-vindo de volta! Redirecionando para o seu dashboard.",
      });
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Erro no login com Microsoft:", error);
      let description = "Ocorreu um erro desconhecido. Tente novamente.";
      
      switch (error.code) {
        case AuthErrorCodes.ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL:
          description = "Já existe uma conta com o mesmo endereço de e-mail de outra fonte.";
          break;
        case AuthErrorCodes.AUTH_DOMAIN_ERROR:
          description = "Houve um problema com o domínio de autenticação.";
          break;
        case AuthErrorCodes.OPERATION_NOT_ALLOWED:
           description = "O login com a Microsoft não está habilitado no Firebase.";
           break;
        case AuthErrorCodes.POPUP_BLOCKED_BY_BROWSER:
            description = "O pop-up de login foi bloqueado pelo seu navegador. Por favor, habilite os pop-ups para este site.";
            break;
        case AuthErrorCodes.POPUP_CLOSED_BY_USER:
            description = "A janela de login foi fechada antes da autenticação ser concluída.";
            setIsLoading(false);
            return; // Don't show a toast for this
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
        <CardDescription>Use sua conta Microsoft para acessar o sistema.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          type="button" 
          className="w-full" 
          disabled={isLoading} 
          onClick={handleMicrosoftLogin}
          variant="outline"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="mr-2 h-4 w-4">
                <title>Microsoft</title>
                <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"/>
            </svg>
          )}
          Entrar com Microsoft
        </Button>
      </CardContent>
    </Card>
  );
}
