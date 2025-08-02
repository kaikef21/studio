import { LoginForm } from '@/components/auth/login-form';
import { AlvoarLogo } from '@/components/logo';

export default function Home() {
  return (
    <main className="flex min-h-full flex-col">
      <div className="absolute inset-0 bg-primary/10"></div>
      <div className="relative flex flex-1 flex-col items-center justify-center pb-16">
        <div className="flex flex-col items-center gap-3 mb-8">
            <AlvoarLogo className="h-20 w-auto" />
            <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
              Controle de Mudanças
            </h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
