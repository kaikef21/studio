
"use client";

import Link from "next/link";
import {
  Home,
  FileText,
  Settings,
  PanelLeft,
  Search,
  User,
  LogOut,
  BarChart,
  Bell,
} from "lucide-react";
import { AppLogo } from "@/components/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { usePathname } from "next/navigation";
import React, { useState, useEffect } from "react";
import { useUserContext } from "@/context/user-context";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Skeleton } from "../ui/skeleton";
import { ThemeToggle } from "./theme-toggle";
import { useSearchContext } from "@/context/search-context";
import { Notifications } from "./notifications";
import { doc, getDoc } from "firebase/firestore";


const navItems = [
    { href: "/dashboard", icon: Home, label: "Dashboard" },
    { href: "/dashboard/requests", icon: FileText, label: "Solicitações" },
    { href: "/dashboard/reports", icon: BarChart, label: "Relatórios" },
    { href: "/dashboard/profile", icon: User, label: "Meu Perfil" },
    { href: "/dashboard/settings/areas", icon: Settings, label: "Configurações" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isLoading } = useUserContext();
  const { searchQuery, setSearchQuery } = useSearchContext();
  const pathSegments = pathname.split("/").filter(Boolean);
  const [requestCode, setRequestCode] = useState<string | null>(null);

  useEffect(() => {
    const fetchRequestCode = async () => {
      const isRequestDetailPage = pathSegments.length === 3 && pathSegments[0] === 'dashboard' && pathSegments[1] === 'requests';
      if (isRequestDetailPage) {
        const requestId = pathSegments[2];
        try {
          const requestDoc = await getDoc(doc(db, "changeRequests", requestId));
          if (requestDoc.exists()) {
            setRequestCode(requestDoc.data().requestCode || `ID: ${requestId.substring(0,6)}...`);
          } else {
             setRequestCode("Solicitação não encontrada");
          }
        } catch (error) {
           setRequestCode("Detalhes da Solicitação");
        }
      } else {
        setRequestCode(null);
      }
    };
    fetchRequestCode();
  }, [pathname, pathSegments]);


  const translateSegment = (segment: string, index: number) => {
    // Check if this segment is a request ID
    if (index === 2 && pathSegments[1] === 'requests' && requestCode) {
      return requestCode;
    }

    switch (segment) {
      case 'requests':
        return 'solicitações';
      case 'settings':
        return 'configurações';
      case 'areas':
        return 'áreas';
      case 'users':
          return 'usuários';
      case 'units':
          return 'unidades';
      case 'profile':
          return 'perfil';
      case 'reports':
          return 'relatórios';
      default:
        // Return a loading state or the segment itself if title is not ready
        return index === 2 && pathSegments[1] === 'requests' ? "Carregando..." : segment;
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  }

  const isRequestsPage = pathname.startsWith('/dashboard/requests');

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Abrir Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs">
          <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="/dashboard"
              className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
            >
              <AppLogo className="h-6 w-6 transition-all group-hover:scale-110" />
              <span className="sr-only">ChangeFlow - Alvoar Lácteos</span>
            </Link>
            {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">
                    <item.icon className="h-5 w-5" />
                    {item.label}
                </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      <Breadcrumb className="hidden md:flex">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/dashboard">Dashboard</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {pathSegments.slice(1).map((segment, index) => {
            const isLast = index === pathSegments.length - 2;
            const translatedSegment = translateSegment(segment, index + 1);

            return (
              <React.Fragment key={segment}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage className="capitalize max-w-48 truncate md:max-w-md">
                      {translatedSegment}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={`/${pathSegments.slice(0, index + 2).join("/")}`} className="capitalize">
                         {translatedSegment}
                      </Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
      
      <div className="relative ml-auto flex-1 md:grow-0">
         {isRequestsPage && (
          <>
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Pesquisar..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </>
         )}
      </div>

      <Notifications />
      <ThemeToggle />

      {isLoading ? (
        <Skeleton className="h-9 w-9 rounded-full" />
      ) : (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button
                variant="outline"
                size="icon"
                className="overflow-hidden rounded-full"
            >
                <Image
                src={currentUser?.avatarUrl || "https://placehold.co/36x36.png"}
                width={36}
                height={36}
                alt="Avatar"
                className="overflow-hidden rounded-full"
                data-ai-hint="person avatar"
                />
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8}>
                <DropdownMenuLabel>{currentUser?.name || 'Minha Conta'}</DropdownMenuLabel>
                <p className="text-xs text-muted-foreground px-2 mb-2">{currentUser?.email}</p>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
