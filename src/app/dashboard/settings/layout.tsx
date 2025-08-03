
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building, Users, Library, Loader2, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserContext } from '@/context/user-context';
import React, { useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const settingsNavItems = [
  {
    name: 'Áreas',
    href: '/dashboard/settings/areas',
    icon: Library,
  },
  {
    name: 'Unidades',
    href: '/dashboard/settings/units',
    icon: Building,
  },
  {
      name: 'Usuários',
      href: '/dashboard/settings/users',
      icon: Users,
  }
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isLoading } = useUserContext();

  useEffect(() => {
    // Apenas redireciona se o carregamento terminou e o usuário NÃO é admin
    if (!isLoading && !currentUser?.roles.includes('SGI/Admin')) {
      router.push('/dashboard');
    }
  }, [currentUser, isLoading, router]);

  // Enquanto carrega, mostra um spinner
  if (isLoading) {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <h2 className="text-xl font-semibold">Carregando Configurações</h2>
            <p className="text-muted-foreground">Verificando permissões...</p>
        </div>
    );
  }

  // Se o carregamento terminou e o usuário não é admin (ele será redirecionado, mas podemos mostrar uma mensagem)
  if (!currentUser?.roles.includes('SGI/Admin')) {
     return (
        <div className="flex flex-col items-center justify-center p-8 text-center">
            <Alert variant="destructive" className="max-w-md">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Acesso Negado</AlertTitle>
                <AlertDescription>
                    Você não tem permissão para acessar esta página. Você será redirecionado para o painel.
                </AlertDescription>
            </Alert>
        </div>
    );
  }
  
  // Se o carregamento terminou e o usuário é admin, mostra o conteúdo
  return (
    <div className="space-y-6">
       <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Configurações</h1>
            <p className="text-muted-foreground">Gerencie as configurações e cadastros do sistema.</p>
        </div>
      <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
        <aside className="-mx-4 lg:w-1/5">
          <nav className="flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1">
            {settingsNavItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground',
                  pathname === item.href ? 'bg-accent' : 'transparent'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
