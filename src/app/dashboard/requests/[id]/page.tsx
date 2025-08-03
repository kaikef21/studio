
"use client";

import { useState } from "react";
import { getRequestById, users, areas, changeRequests } from "@/lib/data";
import { notFound, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { File, Paperclip, Calendar, Briefcase, CheckCircle, XCircle, Clock, GanttChartSquare, Building, AlertTriangle } from "lucide-react";
import { RequestTimeline } from "@/components/requests/request-timeline";
import { AreaApprovalCard } from "@/components/requests/area-approval-card";
import { cn } from "@/lib/utils";
import type { ChangeRequest, ChangeRequestStatus, Area, AreaApproval, ApprovalStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useUserContext } from "@/context/user-context";
import { useToast } from "@/hooks/use-toast";

const statusColorMap: Record<ChangeRequestStatus, string> = {
    'Aprovado': 'bg-green-500',
    'Em Aprovação': 'bg-blue-500',
    'Rejeitado': 'bg-red-500',
    'Aguardando Revisão Inicial': 'bg-yellow-500',
}

const approvalStatusIcon: Record<ApprovalStatus, React.ReactElement> = {
    'Aprovado': <CheckCircle className="h-5 w-5 text-green-500" />,
    'Rejeitado': <XCircle className="h-5 w-5 text-red-500" />,
    'Pendente': <Clock className="h-5 w-5 text-yellow-500" />,
}

function ApprovalStage({ title, approvals }: { title: string, approvals: AreaApproval[] }) {
    if (approvals.length === 0) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>Parecer das áreas responsáveis.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {approvals.map(approval => (
                    <AreaApprovalCard key={approval.areaId} approval={approval} />
                ))}
            </CardContent>
        </Card>
    )
}

function AdminInitialReviewCard({ request, onUpdateRequest }: { request: ChangeRequest, onUpdateRequest: (updatedRequest: ChangeRequest) => void }) {
    const { currentUser } = useUserContext();
    const { toast } = useToast();
    const [comments, setComments] = useState("");

    // This component will only be shown for the Admin for requests awaiting initial review.
    if (request.status !== 'Aguardando Revisão Inicial' || !currentUser?.roles.includes('SGI/Admin')) {
        return null;
    }

    const handleInitialReview = (newStatus: 'Em Aprovação' | 'Rejeitado') => {
        if (!currentUser) return;

        const updatedRequest: ChangeRequest = {
            ...request,
            status: newStatus,
            timeline: [
                ...request.timeline,
                {
                    id: `event-${Date.now()}`,
                    user: currentUser,
                    action: newStatus === 'Em Aprovação' ? 'Aprovou a revisão inicial' : 'Rejeitou a solicitação',
                    date: new Date().toISOString(),
                    comment: comments || (newStatus === 'Rejeitado' ? 'Rejeitado na revisão inicial pelo administrador.' : 'Fluxo de aprovação iniciado.'),
                }
            ]
        };

        const requestIndex = changeRequests.findIndex(r => r.id === request.id);
        if (requestIndex !== -1) {
            changeRequests[requestIndex] = updatedRequest;
        }

        onUpdateRequest(updatedRequest);
        toast({
            title: "Revisão Concluída",
            description: `A solicitação foi ${newStatus === 'Em Aprovação' ? 'aprovada para o próximo estágio' : 'rejeitada'}.`,
        });
    };

    return (
        <Card className="bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800/50">
            <CardHeader>
                <CardTitle>Revisão Inicial do Administrador</CardTitle>
                <CardDescription>A solicitação precisa ser aprovada para iniciar o fluxo de avaliação das áreas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <Label htmlFor="admin-comments">Comentários (Opcional)</Label>
                    <Textarea id="admin-comments" placeholder="Adicione comentários ou instruções para as áreas..." value={comments} onChange={(e) => setComments(e.target.value)} />
                </div>
                 <div>
                    <Label>Prazo para Avaliação</Label>
                    <p className="text-sm text-muted-foreground">Defina o prazo final para as áreas enviarem seus pareceres.</p>
                    {/* Date picker would go here */}
                </div>
                <div className="flex gap-4">
                    <Button variant="destructive" className="w-full" onClick={() => handleInitialReview('Rejeitado')}>
                        <XCircle className="mr-2" /> Rejeitar Solicitação
                    </Button>
                    <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => handleInitialReview('Em Aprovação')}>
                        <CheckCircle className="mr-2" /> Iniciar Fluxo de Aprovação
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}


function DirectorApprovalCard({ approval }: { approval: any }) {
    const { currentUser } = useUserContext();
    const allPreviousStepsApproved = approval.allPreviousStepsApproved;

    const canDirectorApprove = currentUser?.roles.includes('Diretor');

    return (
        <Card>
            <CardHeader>
                <CardTitle>Validação da Diretoria</CardTitle>
                <CardDescription>Aprovação final para a implementação da mudança.</CardDescription>
            </CardHeader>
            {approval.status !== 'Pendente' ? (
                 <CardContent>
                    <div className="flex items-start gap-4 p-4 border rounded-lg">
                        {approvalStatusIcon[approval.status]}
                        <div className="flex-1">
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-lg">{approval.status}</span>
                                {approval.user && <span className="text-sm text-muted-foreground">por {approval.user.name} em {new Date(approval.date).toLocaleDateString()}</span>}
                            </div>
                            {approval.comment && <p className="mt-2 text-muted-foreground">{approval.comment}</p>}
                        </div>
                    </div>
                </CardContent>
            ) : (
                <CardContent>
                    {!allPreviousStepsApproved ? (
                        <div className="text-center text-muted-foreground p-6 bg-muted rounded-lg">
                            Aguardando a aprovação de todas as etapas anteriores.
                        </div>
                    ) : (
                        canDirectorApprove ? (
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="director-comments">Comentários da Diretoria (Obrigatório)</Label>
                                    <Textarea id="director-comments" placeholder="Adicione os comentários da diretoria..." />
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
                        ) : (
                             <div className="text-center text-muted-foreground p-6 bg-muted rounded-lg">
                                Aguardando a aprovação da diretoria.
                            </div>
                        )
                    )}
                </CardContent>
            )}
        </Card>
    )
}


export default function RequestDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const initialRequest = getRequestById(params.id);
  
  const [request, setRequest] = useState(initialRequest);

  if (!request) {
    notFound();
  }

  const handleUpdateRequest = (updatedRequest: ChangeRequest) => {
      setRequest(updatedRequest);
  }

  const impactedAreasDetails = request.impactedAreaIds.map(id => areas.find(a => a.id === id)).filter(Boolean) as Area[];

  const allViabilityApproved = request.approvals.viability.length > 0 && request.approvals.viability.every(a => a.status === 'Aprovado');
  const allCommitteeApproved = request.approvals.committee.length > 0 && request.approvals.committee.every(a => a.status === 'Aprovado');

  let allPreviousStepsApproved = false;
  if (request.workflow === 'Viabilidade Industrial') {
      allPreviousStepsApproved = allViabilityApproved && allCommitteeApproved;
  } else {
      allPreviousStepsApproved = allCommitteeApproved;
  }
  
  const directorApprovalData = { ...request.approvals.director, allPreviousStepsApproved };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{request.title}</CardTitle>
                <CardDescription>ID da Solicitação: {request.id}</CardDescription>
              </div>
              <Badge variant="secondary" className="flex items-center gap-2 text-base">
                <span className={cn("h-3 w-3 rounded-full", statusColorMap[request.status])}></span>
                {request.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Justificativa</h3>
              <p className="text-muted-foreground">{request.justification}</p>
            </div>
            <Separator />
            <div>
              <h3 className="font-semibold mb-2">Situação Atual</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{request.description.currentSituation}</p>
            </div>
             <div>
              <h3 className="font-semibold mb-2">Mudança Proposta</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{request.description.proposedChange}</p>
            </div>
             <div>
              <h3 className="font-semibold mb-2">Objetivo da Mudança</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{request.description.objective}</p>
            </div>
          </CardContent>
        </Card>
        
        <AdminInitialReviewCard request={request} onUpdateRequest={handleUpdateRequest} />

        {request.status !== 'Aguardando Revisão Inicial' && (
          <>
            <ApprovalStage title="Aprovações de Viabilidade Industrial" approvals={request.approvals.viability} />
            
            {(!allViabilityApproved && request.workflow === 'Viabilidade Industrial') ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Comitê de Mudanças</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center text-muted-foreground p-6 bg-muted rounded-lg">
                        Aguardando a aprovação da etapa de Viabilidade Industrial.
                    </CardContent>
                </Card>
            ) : (
                <ApprovalStage title="Aprovações do Comitê de Mudanças" approvals={request.approvals.committee} />
            )}
          
            <DirectorApprovalCard approval={directorApprovalData} />
          </>
        )}

        <RequestTimeline timeline={request.timeline} />
      </div>

      <div className="lg:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
             <div className="flex items-start justify-between">
                <span className="text-muted-foreground flex items-center gap-2"><GanttChartSquare className="h-4 w-4" /> Workflow</span>
                <Badge variant={request.workflow === 'Viabilidade Industrial' ? 'outline' : 'default'}>{request.workflow}</Badge>
            </div>
             <div className="flex items-start justify-between">
                <span className="text-muted-foreground flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Tipo</span>
                <Badge variant={request.type === 'Permanente' ? 'secondary' : 'destructive'}>{request.type}</Badge>
            </div>
             <div className="flex items-start justify-between">
                <span className="text-muted-foreground flex items-center gap-2"><Building className="h-4 w-4" /> Unidade</span>
                <span>{request.unit}</span>
            </div>
            <Separator />
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={request.submittedBy.avatarUrl} />
                <AvatarFallback>{request.submittedBy.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{request.submittedBy.name}</p>
                <p className="text-muted-foreground">{request.submittedBy.email}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-start justify-between">
                <span className="text-muted-foreground flex items-center gap-2"><Calendar className="h-4 w-4" /> Enviado Em</span>
                <span>{new Date(request.submittedDate).toLocaleString('pt-BR')}</span>
            </div>
            {request.deadline && (
                 <div className="flex items-start justify-between">
                    <span className="text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4" /> Prazo Final</span>
                    <span className="font-medium">{new Date(request.deadline).toLocaleDateString('pt-BR')}</span>
                </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Áreas Impactadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {impactedAreasDetails.map(area => (
                <Badge key={area.id} variant="secondary">{area.name}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Anexos</CardTitle>
          </CardHeader>
          <CardContent>
            {request.attachments.length > 0 ? (
                <ul className="space-y-2">
                {request.attachments.map(att => (
                    <li key={att.name}>
                        <a href={att.url} className="flex items-center gap-2 text-primary hover:underline">
                            <Paperclip className="h-4 w-4" />
                            {att.name}
                        </a>
                    </li>
                ))}
                </ul>
            ) : (
                <p className="text-muted-foreground text-sm">Sem anexos.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
