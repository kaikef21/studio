import { SignupForm } from '@/components/auth/signup-form';
import { AppLogo } from '@/components/logo';

export default function SignupPage() {
  return (
    <main className="flex min-h-full flex-col">
      <div className="absolute inset-0 bg-primary/10"></div>
      <div className="relative flex flex-1 flex-col items-center justify-center pb-16">
        <div className="flex flex-col items-center gap-3 mb-8">
            <AppLogo className="h-20 w-auto" />
            <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
              Criar uma Conta
            </h1>
        </div>
        <SignupForm />
      </div>
    </main>
  );
}
