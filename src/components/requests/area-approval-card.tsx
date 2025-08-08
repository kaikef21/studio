
"use client"

import { useState } from "react";
import type { AreaApproval, ApprovalStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckCircle, XCircle, Clock, MessageSquare, Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { useUserContext } from "@/context/user-context";
import { useToast } from "@/hooks/use-toast";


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

interface AreaApprovalCardProps {
    approval: AreaApproval;
    onApprove: (comment: string) => void;
    onReject: (comment: string) => void;
}

export function AreaApprovalCard({ approval, onApprove, onReject }: AreaApprovalCardProps) {
    const { currentUser } = useUserContext();
    const { toast } = useToast();
    const [comment, setComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const canApprove = currentUser?.areaId === approval.areaId;

    const handleApproval = async () => {
        if (!comment.trim()) {
            toast({ variant: "destructive", title: "Comentário obrigatório", description: "Você deve fornecer uma análise de impacto para aprovar." });
            return;
        }
        setIsSubmitting(true);
        await onApprove(comment);
        setIsSubmitting(false);
    };

    const handleRejection = async () => {
        if (!comment.trim()) {
            toast({ variant: "destructive", title: "Comentário obrigatório", description: "Você deve fornecer uma justificativa para rejeitar." });
            return;
        }
        setIsSubmitting(true);
        await onReject(comment);
        setIsSubmitting(false);
    }

    if (approval.status !== 'Pendente') {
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

    return (
        <Card className="bg-muted/30">
            <CardHeader>
                <CardTitle>{approval.areaName}</CardTitle>
                <CardDescription>Aguardando parecer da sua área.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor={`comment-${approval.areaId}`}>Análise de Impacto (Obrigatório)</Label>
                        <Textarea 
                            id={`comment-${approval.areaId}`} 
                            placeholder="Descreva os impactos, formas de mitigação e prazos para a sua área." 
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            disabled={isSubmitting || !canApprove}
                        />
                    </div>
                    <div className="flex gap-4">
                        <Button variant="destructive" className="w-full" onClick={handleRejection} disabled={isSubmitting || !canApprove}>
                            {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <XCircle className="mr-2" />} 
                            Rejeitar
                        </Button>
                        <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleApproval} disabled={isSubmitting || !canApprove}>
                            {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <CheckCircle className="mr-2" />} 
                            Aprovar
                        </Button>
                    </div>
                     {!canApprove && (
                        <p className="text-xs text-center text-muted-foreground pt-2">Você não tem permissão para avaliar esta área.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
