
"use client"

import type { AreaApproval, ApprovalStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckCircle, XCircle, Clock, MessageSquare } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { useUserContext } from "@/context/user-context";

const approvalStatusIcon: Record<ApprovalStatus, React.ReactElement> = {
    'Aprovado': <CheckCircle className="h-8 w-8 text-green-500" />,
    'Rejeitado': <XCircle className="h-8 w-8 text-red-500" />,
    'Pendente': <Clock className="h-8 w-8 text-yellow-500" />,
}

const approvalStatusText: Record<ApprovalStatus, string> = {
    'Aprovado': 'Aprovado',
    'Rejeitado': 'Rejeitado',
    'Pendente': 'Aprovação Pendente',
}

export function AreaApprovalCard({ approval }: { approval: AreaApproval }) {
    const { currentUser } = useUserContext();

    // The form is shown if the approval is pending AND the current user belongs to the area being approved.
    // The Admin (user-4) can see everything but not approve on behalf of an area.
    const canApprove = approval.status === 'Pendente' && currentUser?.areaId === approval.areaId && currentUser?.id !== 'user-4';


    // Render a view-only card if status is not pending, or if the user cannot approve.
    if (!canApprove) {
        return (
            <div className="p-4 border rounded-lg flex items-start gap-4">
                <div className="mt-1">
                   {approvalStatusIcon[approval.status]}
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-center">
                        <h4 className="font-bold">{approval.areaName}</h4>
                        <span className="text-sm font-medium">{approvalStatusText[approval.status]}</span>
                    </div>
                    {approval.user && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <Avatar className="h-6 w-6">
                                <AvatarImage src={approval.user.avatarUrl} />
                                <AvatarFallback>{approval.user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{approval.user.name} - {new Date(approval.date!).toLocaleDateString()}</span>
                        </div>
                    )}
                    {approval.comment && (
                        <div className="mt-2 text-sm p-3 bg-muted rounded-lg flex items-start gap-2">
                            <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0"/>
                            <p className="text-muted-foreground">{approval.comment}</p>
                        </div>
                    )}
                </div>
            </div>
        )
    }

    // Render the approval form card if the user can approve.
    return (
        <Card className="bg-muted/30">
            <CardHeader>
                <CardTitle>{approval.areaName}</CardTitle>
                <CardDescription>Aguardando parecer da sua área.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor={`comment-${approval.areaId}`}>Impactos da Área (Obrigatório)</Label>
                        <Textarea id={`comment-${approval.areaId}`} placeholder="Descreva os impactos, formas de mitigação e prazos para a sua área." />
                    </div>
                    <div className="flex gap-4">
                        <Button variant="destructive" className="w-full">
                            <XCircle className="mr-2" /> Rejeitar
                        </Button>
                        <Button className="w-full bg-green-600 hover:bg-green-700">
                            <CheckCircle className="mr-2" /> Aprovar
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
