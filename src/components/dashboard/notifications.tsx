
"use client"

import { Bell, Check, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

// Sample notifications for demonstration
const notifications = [
    { id: 1, title: 'Nova avaliação pendente', description: 'Solicitação CM-1234 precisa da sua aprovação.', time: '5 min atrás', read: false, type: 'action' },
    { id: 2, title: 'Prazo se aproximando', description: 'Solicitação CM-0987 vence em 2 dias.', time: '1 hora atrás', read: false, type: 'deadline' },
    { id: 3, title: 'Solicitação aprovada', description: 'Sua solicitação CM-5678 foi aprovada!', time: 'ontem', read: true, type: 'info' },
    { id: 4, title: 'Comentário adicionado', description: 'João adicionou um comentário na solicitação CM-1234.', time: '2 dias atrás', read: true, type: 'action' },
]

export function Notifications() {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
             <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {unreadCount}
             </span>
          )}
          <span className="sr-only">Abrir notificações</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Notificações</h4>
            <p className="text-sm text-muted-foreground">
              Você tem {unreadCount} notificações não lidas.
            </p>
          </div>
          <Tabs defaultValue="todas" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="todas">Todas</TabsTrigger>
                <TabsTrigger value="nao-lidas">Não Lidas</TabsTrigger>
            </TabsList>
            <div className="max-h-96 overflow-y-auto mt-4 pr-2">
                <TabsContent value="todas">
                    {notifications.map((notification) => (
                        <NotificationItem key={notification.id} {...notification} />
                    ))}
                </TabsContent>
                <TabsContent value="nao-lidas">
                    {notifications.filter(n => !n.read).map((notification) => (
                        <NotificationItem key={notification.id} {...notification} />
                    ))}
                </TabsContent>
            </div>
          </Tabs>
          <Button size="sm" variant="outline">
            <Check className="mr-2 h-4 w-4" />
            Marcar todas como lidas
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}


function NotificationItem(notification: {id: number, title: string, description: string, time: string, read: boolean, type: string}) {
    return (
        <div className="mb-2 flex items-start gap-3 rounded-lg border p-3 last:mb-0">
             <div className="mt-1">
                {notification.type === 'deadline' ? <Clock className="h-5 w-5 text-yellow-500" /> : <Bell className="h-5 w-5 text-primary" />}
            </div>
            <div className="flex-1">
                <p className={cn("font-medium text-sm", !notification.read && "font-bold")}>{notification.title}</p>
                <p className="text-xs text-muted-foreground">{notification.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
            </div>
             {!notification.read && (
                <div className="h-2 w-2 rounded-full bg-blue-500 mt-2" title="Não lida"></div>
            )}
        </div>
    )
}
