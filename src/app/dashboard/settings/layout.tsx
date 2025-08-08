
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building, Users, Library } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const settingsNavItems = [
  {
    name: 'Áreas',
    value: 'areas',
    href: '/dashboard/settings/areas',
    icon: Library,
  },
  {
    name: 'Unidades',
    value: 'units',
    href: '/dashboard/settings/units',
    icon: Building,
  },
  {
    name: 'Usuários',
    value: 'users',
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
  const activeTab = pathname.split('/').pop() || 'areas';

  return (
    <div className="space-y-6">
       <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Configurações</h1>
            <p className="text-muted-foreground">Gerencie as configurações e cadastros do sistema.</p>
        </div>
      
      <Tabs value={activeTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
            {settingsNavItems.map((item) => (
              <TabsTrigger key={item.value} value={item.value} asChild>
                  <Link href={item.href}>
                    <item.icon className="mr-2 h-4 w-4"/>
                    {item.name}
                  </Link>
              </TabsTrigger>
            ))}
        </TabsList>
      </Tabs>

      <div className="mt-6">
        {children}
      </div>
    </div>
  );
}
