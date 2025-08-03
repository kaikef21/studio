
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building, Users, Library } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserContext } from '@/context/user-context';
import React, { useEffect } from 'react';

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
    // Wait until authentication status is resolved
    if (isLoading) {
      return;
    }

    // If user is not an admin, redirect them away from settings
    if (currentUser?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [currentUser, isLoading, router]);

  // Render a loading state or null to prevent flicker
  if (isLoading || currentUser?.role !== 'admin') {
    return (
        <div className="flex h-full w-full items-center justify-center">
            <p>Carregando ou redirecionando...</p>
        </div>
    );
  }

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
