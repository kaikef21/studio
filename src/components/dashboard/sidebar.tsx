
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  FileText,
  Settings,
  LogOut,
  Building,
  Users,
  Library,
} from "lucide-react"
import { AppLogo } from "@/components/logo";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useUserContext } from "@/context/user-context"

const navItems = [
    { href: "/dashboard", icon: Home, label: "Dashboard" },
    { href: "/dashboard/requests", icon: FileText, label: "Solicitações de Mudança" },
]

const settingsItems = [
    { href: "/dashboard/settings/areas", icon: Library, label: "Áreas" },
    { href: "/dashboard/settings/units", icon: Building, label: "Unidades" },
    { href: "/dashboard/settings/users", icon: Users, label: "Usuários" },
]

export function Sidebar() {
    const pathname = usePathname();
    const { currentUser, isLoading } = useUserContext();

    const isActive = (href: string) => {
        if (href === "/dashboard") return pathname === href;
        if (href.startsWith("/dashboard/settings")) {
            return pathname.startsWith(href);
        }
        return pathname.startsWith(href) && !pathname.includes("/settings/");
    }
    
    const areSettingsActive = pathname.startsWith("/dashboard/settings");

  
    return (
        <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
            <TooltipProvider>
                <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
                    <Link
                        href="/dashboard"
                        className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
                    >
                        <AppLogo className="h-5 w-5 transition-all group-hover:scale-110" />
                        <span className="sr-only">Controle de Mudanças</span>
                    </Link>

                    {navItems.map((item) => (
                        <Tooltip key={item.href}>
                            <TooltipTrigger asChild>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        "flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:h-8 md:w-8",
                                        isActive(item.href)
                                        ? "bg-accent text-accent-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <item.icon className="h-5 w-5" />
                                    <span className="sr-only">{item.label}</span>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">{item.label}</TooltipContent>
                        </Tooltip>
                    ))}
                    {!isLoading && currentUser?.role === 'admin' && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href="/dashboard/settings/areas"
                                    className={cn(
                                        "flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:h-8 md:w-8",
                                        areSettingsActive
                                        ? "bg-accent text-accent-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <Settings className="h-5 w-5" />
                                    <span className="sr-only">Configurações</span>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">Configurações</TooltipContent>
                        </Tooltip>
                    )}
                </nav>
                <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href="/"
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                            >
                                <LogOut className="h-5 w-5" />
                                <span className="sr-only">Sair</span>
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right">Sair</TooltipContent>
                    </Tooltip>
                </nav>
            </TooltipProvider>
        </aside>
    )
}
