import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { RequestEvent, ApprovalStatus } from "@/lib/types";
import { MessageSquare, CheckCircle, XCircle, Clock } from "lucide-react";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";
  
type RequestTimelineProps = {
    timeline: RequestEvent[];
};

const statusIcon: Record<ApprovalStatus, React.ReactNode> = {
    Aprovado: <CheckCircle className="h-4 w-4 text-green-500" />,
    Rejeitado: <XCircle className="h-4 w-4 text-red-500" />,
    Pendente: <Clock className="h-4 w-4 text-yellow-500" />,
};

const statusColor: Record<ApprovalStatus, string> = {
    Aprovado: 'text-green-600 dark:text-green-400',
    Rejeitado: 'text-red-600 dark:text-red-400',
    Pendente: 'text-yellow-600 dark:text-yellow-400',
}
  
export function RequestTimeline({ timeline }: RequestTimelineProps) {
    if (!timeline) {
        return null;
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Histórico de Mudanças</CardTitle>
                <CardDescription>Um registro de todas as atividades relacionadas a esta solicitação.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative pl-6">
                    <div className="absolute left-[35px] top-0 h-full border-l-2 border-border -translate-x-1/2"></div>
                    {timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((event, index) => (
                        <div key={index} className="relative mb-8">
                            <div className="absolute left-0 top-1">
                                <Avatar className="h-10 w-10 border-2 border-background">
                                    <AvatarImage src={event.user?.avatarUrl} />
                                    <AvatarFallback>{event.user?.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                            </div>
                            <div className="ml-16">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold">{event.user?.name || 'Sistema'}</span>
                                    <span className="text-muted-foreground text-sm">{event.action}</span>
                                    {event.status && (
                                        <Badge variant="outline" className={cn("gap-1.5 pl-1.5", statusColor[event.status])}>
                                            {statusIcon[event.status]}
                                            {event.status}
                                        </Badge>
                                    )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {new Date(event.date).toLocaleString('pt-BR')}
                                </div>
                                {event.comment && (
                                    <div className="mt-2 text-sm p-3 bg-muted rounded-lg flex items-start gap-2">
                                        <MessageSquare className="h-4 w-4 mt-1 text-muted-foreground shrink-0"/>
                                        <p>{event.comment}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

    