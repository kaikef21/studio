
'use client';

import { LoginForm } from '@/components/auth/login-form';
import { AppLogo } from '@/components/logo';
import { useUserContext } from '@/context/user-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { currentUser, isLoading } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    // Se o usuário já estiver logado, redireciona para o dashboard.
    if (!isLoading && currentUser) {
      router.push('/dashboard');
    }
  }, [currentUser, isLoading, router]);
  
  // Enquanto verifica, ou se estiver logado e prestes a redirecionar, mostra um loader.
  if (isLoading || currentUser) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  // Se não estiver carregando e não houver usuário, mostra a página de login.
  return (
    <main className="flex min-h-full flex-col bg-muted/40">
      <div className="relative flex flex-1 flex-col items-center justify-center pb-16">
        <div className="flex flex-col items-center gap-3 mb-8">
            <AppLogo className="h-20 w-auto" />
            <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
              ChangeFlow
            </h1>
            <p className="text-muted-foreground">Controle de Mudanças | Alvoar Lácteos</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
