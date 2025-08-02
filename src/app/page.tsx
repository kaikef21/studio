import { LoginForm } from '@/components/auth/login-form';
import { Beaker } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-full flex-col">
      <div className="absolute inset-0 bg-primary/10"></div>
      <div className="relative flex flex-1 flex-col items-center justify-center pb-16">
        <div className="flex items-center gap-3 mb-8">
            <div className="bg-primary p-3 rounded-lg text-primary-foreground">
                <Beaker className="h-8 w-8" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
            ChangeFlow
            </h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
