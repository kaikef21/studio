
"use client"

import { Bell, Check, Clock, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { useUserContext } from "@/context/user-context"
import { useState, useEffect, useCallback, useMemo } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs, query, orderBy, where } from "firebase/firestore"
import type { ChangeRequest } from "@/lib/types"
import { useRouter } from "next/navigation"

interface Notification {
  id: string;
  requestId: string;
  title: string;
  description: string;
  type: 'action' | 'deadline' | 'info';
}

function NotificationItem({ notification, onNotificationClick }: { notification: Notification, onNotificationClick: (requestId: string) => void }) {
    return (
        <div 
          className="mb-2 flex items-start gap-3 rounded-lg border p-3 last:mb-0 cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => onNotificationClick(notification.requestId)}
        >
             <div className="mt-1">
                {notification.type === 'deadline' ? <Clock className="h-5 w-5 text-yellow-500" /> : <Bell className="h-5 w-5 text-primary" />}
            </div>
            <div className="flex-1">
                <p className="font-medium text-sm font-bold">{notification.title}</p>
                <p className="text-xs text-muted-foreground">{notification.description}</p>
            </div>
             <div className="h-2 w-2 rounded-full bg-blue-500 mt-2" title="Não lida"></div>
        </div>
    )
}

export function Notifications() {
  const { currentUser } = useUserContext();
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchRequests = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
        const requestsCollection = collection(db, "changeRequests");
        let q;

        // Create a query based on user role to fetch only relevant requests
        if (currentUser.roles.includes('SGI/Admin')) {
            // Admin sees all requests that need initial review
            q = query(requestsCollection, where('status', '==', 'Aguardando Revisão'));
        } else {
             // For others, we might need a more complex query, for now fetch all and filter client-side
             // A more optimized approach would involve storing user IDs in requests for direct querying
             q = query(requestsCollection, where('status', 'in', ['Em andamento', 'Aguardando Revisão']));
        }
        
        const querySnapshot = await getDocs(query(requestsCollection, orderBy("submittedDate", "desc")));
        const allRequests = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChangeRequest));
        setRequests(allRequests);

    } catch (error) {
        console.error("Erro ao buscar solicitações para notificações:", error);
    } finally {
        setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const userNotifications = useMemo<Notification[]>(() => {
    if (!currentUser) return [];

    const notifications: Notification[] = [];
    
    requests.forEach(req => {
        // Notification for Admins on 'Aguardando Revisão'
        if (req.status === 'Aguardando Revisão' && currentUser.roles.includes('SGI/Admin')) {
            notifications.push({
                id: `${req.id}-admin-review`,
                requestId: req.id,
                title: "Revisão Inicial Pendente",
                description: `A solicitação ${req.requestCode || req.id} aguarda sua análise.`,
                type: 'action',
            });
        }
        
        // Notifications for Area Approvers
        if (req.status === 'Em andamento') {
             const allApprovals = [...(req.approvals.viability || []), ...(req.approvals.committee || [])];
             const pendingAreaApproval = allApprovals.find(app => app.areaId === currentUser.areaId && app.status === 'Pendente');
             if (pendingAreaApproval) {
                 notifications.push({
                    id: `${req.id}-area-approval-${pendingAreaApproval.areaId}`,
                    requestId: req.id,
                    title: `Aprovação de Área Pendente`,
                    description: `${req.requestCode || ''}: Sua análise de impacto é necessária.`,
                    type: 'action',
                 });
             }
        }
        
        // Notifications for Directors
        if (req.status === 'Em andamento' && currentUser.roles.includes('Diretor')) {
             const pendingDirectorApproval = (req.approvals.directors || []).find(app => app.directorateName === currentUser.jobTitle && app.status === 'Pendente');
             if (pendingDirectorApproval) {
                  notifications.push({
                    id: `${req.id}-director-approval-${pendingDirectorApproval.directorateName}`,
                    requestId: req.id,
                    title: `Aprovação de Diretoria Pendente`,
                    description: `${req.requestCode || ''}: Sua aprovação final é necessária.`,
                    type: 'action',
                 });
             }
        }
    });

    return notifications;
  }, [currentUser, requests]);
  
  const handleNotificationClick = (requestId: string) => {
      router.push(`/dashboard/requests/${requestId}`);
  }


  const unreadCount = userNotifications.length;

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
            {unreadCount > 0 ? (
                <p className="text-sm text-muted-foreground">Você tem {unreadCount} ações pendentes.</p>
            ) : (
                <p className="text-sm text-muted-foreground">Nenhuma notificação nova.</p>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto mt-4 pr-2">
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : unreadCount > 0 ? (
                 userNotifications.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} onNotificationClick={handleNotificationClick} />
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <p>Tudo em dia!</p>
                </div>
              )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
