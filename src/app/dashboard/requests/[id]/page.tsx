
"use client";

import { useState, useEffect, useCallback } from "react";
import { notFound, useRouter, useParams } from "next/navigation";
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
import { Calendar, CheckCircle, XCircle, Clock, GanttChartSquare, Building, AlertTriangle, Loader2, Pencil, Download, MessageSquare, Hash, Trash2 } from "lucide-react";
import { RequestTimeline } from "@/components/requests/request-timeline";
import { AreaApprovalCard } from "@/components/requests/area-approval-card";
import { cn } from "@/lib/utils";
import type { ChangeRequest, ChangeRequestStatus, Area, AreaApproval, ApprovalStatus, User, DirectorApproval, DirectorateName, RequestComment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useUserContext } from "@/context/user-context";
import { useToast } from "@/hooks/use-toast";
import { doc, getDoc, updateDoc, arrayUnion, getDocs, collection, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { alvoarLogoBase64 } from "@/lib/logo";
import { RequestComments } from "@/components/requests/request-comments";
import { v4 as uuidv4 } from 'uuid';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";


const statusColorMap: Record<ChangeRequestStatus, string> = {
    'Aprovado': 'bg-green-500',
    'Em andamento': 'bg-blue-500',
    'Rejeitado': 'bg-red-500',
    'Aguardando Revisão': 'bg-yellow-500',
}

const approvalStatusIcon: Record<ApprovalStatus, React.ReactElement> = {
    'Aprovado': <CheckCircle className="h-5 w-5 text-green-500" />,
    'Rejeitado': <XCircle className="h-5 w-5 text-red-500" />,
    'Pendente': <Clock className="h-5 w-5 text-yellow-500" />,
}

function ApprovalStage({ title, approvals, onUpdate }: { title: string, approvals: AreaApproval[], onUpdate: (areaId: string, newStatus: ApprovalStatus, comment: string, areaType: 'viability' | 'committee') => void, }) {
    if (approvals.length === 0) return null;

    const areaType = title === 'Aprovações de Viabilidade Industrial' ? 'viability' : 'committee';

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {approvals.map(approval => (
                    <AreaApprovalCard 
                        key={approval.areaId} 
                        approval={approval}
                        onApprove={(comment) => onUpdate(approval.areaId, 'Aprovado', comment, areaType)}
                        onReject={(comment) => onUpdate(approval.areaId, 'Rejeitado', comment, areaType)}
                    />
                ))}
            </CardContent>
        </Card>
    )
}

function AdminInitialReviewCard({ request, onUpdateRequest }: { request: ChangeRequest, onUpdateRequest: (updatedRequest: ChangeRequest) => void }) {
    const { currentUser } = useUserContext();
    const { toast } = useToast();
    const [comments, setComments] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    if (request.status !== 'Aguardando Revisão') return null;
    if (!currentUser?.roles.includes('SGI/Admin')) return null;

    const handleInitialReview = async (newStatus: 'Em andamento' | 'Rejeitado') => {
        if (!currentUser) return;
        setIsSubmitting(true);

        const newTimelineEvent = {
            userId: currentUser.id,
            user: { name: currentUser.name, avatarUrl: currentUser.avatarUrl },
            action: newStatus === 'Em andamento' ? 'Aprovou a revisão inicial' : 'Rejeitou a solicitação',
            status: newStatus === 'Em andamento' ? 'Aprovado' : 'Rejeitado',
            date: new Date().toISOString(),
            comment: comments || (newStatus === 'Rejeitado' ? 'Rejeitado na revisão inicial pelo administrador.' : 'Fluxo de aprovação iniciado.'),
        };

        try {
            const requestDocRef = doc(db, "changeRequests", request.id);
            const updatePayload: any = {
                status: newStatus,
                timeline: arrayUnion(newTimelineEvent)
            };
            
            // Set the deadline when moving to 'Em andamento'
            if (newStatus === 'Em andamento') {
                const deadline = new Date();
                deadline.setDate(deadline.getDate() + 7); // 7 days from now
                updatePayload.deadline = deadline.toISOString();
            }

            await updateDoc(requestDocRef, updatePayload);

            const updatedRequest = { ...request, status: newStatus, timeline: [...request.timeline, newTimelineEvent], ...(updatePayload.deadline && { deadline: updatePayload.deadline }) };
            onUpdateRequest(updatedRequest);

            toast({
                title: "Revisão Concluída",
                description: `A solicitação foi ${newStatus === 'Em andamento' ? 'aprovada para o próximo estágio' : 'rejeitada'}.`,
            });
        } catch (error) {
            console.error("Erro ao atualizar revisão inicial:", error);
            toast({ variant: "destructive", title: "Erro", description: "Não foi possível processar a revisão." });
        } finally {
            setIsSubmitting(false);
        }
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
                    <Textarea id="admin-comments" placeholder="Adicione comentários ou instruções para as áreas..." value={comments} onChange={(e) => setComments(e.target.value)} disabled={isSubmitting} />
                </div>
                <div className="flex gap-4">
                    <Button variant="destructive" className="w-full" onClick={() => handleInitialReview('Rejeitado')} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <XCircle className="mr-2" />} Rejeitar
                    </Button>
                    <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => handleInitialReview('Em andamento')} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <CheckCircle className="mr-2" />} Iniciar Fluxo
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}


function DirectorApprovalCard({ approval, onUpdate, allPreviousStepsApproved }: { approval: DirectorApproval, onUpdate: (directorateName: DirectorateName, status: ApprovalStatus, comment: string) => void, allPreviousStepsApproved: boolean }) {
    const { currentUser } = useUserContext();
    const { toast } = useToast();
    const [comment, setComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    let canApprove = false;
    // A user can approve if they have the 'Diretor' role AND their job title matches the directorate name for this card.
    if (currentUser?.roles.includes('Diretor') && currentUser?.jobTitle === approval.directorateName) {
        canApprove = true;
    }


    const handleDecision = async (status: ApprovalStatus) => {
        if (status === 'Rejeitado' && !comment.trim()) {
            toast({ variant: "destructive", title: "Comentário obrigatório", description: "A justificativa é obrigatória para rejeitar."});
            return;
        }
        setIsSubmitting(true);
        await onUpdate(approval.directorateName, status, comment);
        setIsSubmitting(false);
    }
    
    const isActionable = approval.status === 'Pendente' && allPreviousStepsApproved && canApprove;
    
    const directorateTitle = approval.directorateName;


    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">{directorateTitle}</CardTitle>
            </CardHeader>
            {approval.status !== 'Pendente' ? (
                 <CardContent>
                    <div className="flex items-start gap-4 p-4 border rounded-lg">
                        {approvalStatusIcon[approval.status]}
                        <div className="flex-1">
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-lg">{approval.status}</span>
                                {approval.user && <span className="text-sm text-muted-foreground">por {approval.user.name} em {new Date(approval.date!).toLocaleDateString()}</span>}
                            </div>
                            {approval.comment && (
                                <div className="mt-2 text-sm p-3 bg-muted rounded-lg flex items-start gap-2">
                                     <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0"/>
                                     <p className="text-muted-foreground whitespace-pre-wrap">{approval.comment}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
            ) : (
                <CardContent>
                    {!allPreviousStepsApproved ? (
                        <div className="text-center text-muted-foreground p-4 bg-muted rounded-lg text-sm">
                            Aguardando a aprovação de todas as etapas anteriores.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <Label htmlFor={`director-comments-${approval.directorateName}`} className="text-sm">Comentários (Obrigatório para rejeição)</Label>
                            <Textarea 
                                id={`director-comments-${approval.directorateName}`} 
                                placeholder="Adicione os comentários..." 
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                disabled={isSubmitting || !isActionable}
                                rows={3}
                            />
                            <div className="flex gap-4">
                                <Button variant="destructive" className="w-full" onClick={() => handleDecision('Rejeitado')} disabled={isSubmitting || !isActionable}>
                                    {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <XCircle className="mr-2" />} 
                                    Rejeitar
                                </Button>
                                <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => handleDecision('Aprovado')} disabled={isSubmitting || !isActionable}>
                                    {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <CheckCircle className="mr-2" />} 
                                    Aprovar
                                </Button>
                            </div>
                            {!isActionable && (
                                <p className="text-xs text-center text-muted-foreground">Você não tem permissão para avaliar esta diretoria.</p>
                            )}
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
    )
}


type EditableRequestData = {
    title: string;
    justification: string;
    description: {
        currentSituation: string;
        proposedChange: string;
        objective: string;
    }
}

export default function RequestDetailPage() {
  const [request, setRequest] = useState<ChangeRequest | null>(null);
  const [submittedByUser, setSubmittedByUser] = useState<User | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { currentUser } = useUserContext();
  const router = useRouter();
  const params = useParams();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editableRequestData, setEditableRequestData] = useState<EditableRequestData | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const getSubmittedDate = () => {
    if (!request?.submittedDate) return 'N/A';
    if (typeof request.submittedDate === 'string') {
        return new Date(request.submittedDate).toLocaleString('pt-BR');
    }
    // Handle Firestore Timestamp
    if (request.submittedDate && 'toDate' in request.submittedDate && typeof request.submittedDate.toDate === 'function') {
         return request.submittedDate.toDate().toLocaleString('pt-BR');
    }
    return 'Data inválida';
  }

  const handleEditToggle = () => {
      if (!request) return;
      if (!isEditing) {
          setEditableRequestData({
              title: request.title,
              justification: request.justification,
              description: { ...request.description }
          });
      }
      setIsEditing(!isEditing);
  }

  const handleInputChange = (field: keyof EditableRequestData, value: string) => {
    if (!editableRequestData) return;
    setEditableRequestData(prev => ({ ...prev!, [field]: value }));
  }

  const handleDescriptionChange = (field: keyof EditableRequestData['description'], value: string) => {
    if (!editableRequestData) return;
    setEditableRequestData(prev => ({
        ...prev!,
        description: {
            ...prev!.description,
            [field]: value
        }
    }));
  }

  const handleSaveChanges = async () => {
      if (!editableRequestData || !request) return;
      setIsSaving(true);
      try {
          const requestDocRef = doc(db, "changeRequests", request.id);
          await updateDoc(requestDocRef, {
              title: editableRequestData.title,
              justification: editableRequestData.justification,
              description: editableRequestData.description
          });

          // Update local state to reflect changes
          setRequest(prev => prev ? { ...prev, ...editableRequestData } : null);
          
          toast({ title: "Sucesso", description: "Solicitação atualizada com sucesso."});
          setIsEditing(false);
      } catch (error) {
          console.error("Erro ao salvar alterações:", error);
          toast({ variant: "destructive", title: "Erro", description: "Não foi possível salvar as alterações." });
      } finally {
          setIsSaving(false);
      }
  }

  const handleAreaApprovalUpdate = async (
    areaId: string, 
    newStatus: ApprovalStatus, 
    comment: string,
    areaType: 'viability' | 'committee'
  ) => {
      if (!request || !currentUser) return;
      
      const area = areas.find(a => a.id === areaId);
      if (!area) return;
      
      if (!currentUser.areaId || currentUser.areaId !== areaId) {
          toast({ variant: "destructive", title: "Acesso Negado", description: "Você não tem permissão para avaliar esta área."});
          return;
      }

      const newApproval: AreaApproval = {
          areaId,
          areaName: area.name,
          status: newStatus,
          userId: currentUser.id,
          user: { name: currentUser.name, avatarUrl: currentUser.avatarUrl },
          date: new Date().toISOString(),
          comment: comment,
      };

      const newTimelineEvent = {
        userId: currentUser.id,
        user: { name: currentUser.name, avatarUrl: currentUser.avatarUrl },
        action: `Avaliação da área ${area.name}`,
        status: newStatus,
        date: new Date().toISOString(),
        comment: comment,
    };

      try {
          const requestDocRef = doc(db, "changeRequests", request.id);
          
          const existingApprovals = (request.approvals[areaType] || []).filter(a => a.areaId !== areaId);
          const updatedApprovals = [...existingApprovals, newApproval];

          const updateData: any = {
              timeline: arrayUnion(newTimelineEvent),
              [`approvals.${areaType}`]: updatedApprovals
          };
          
          // If this rejection automatically rejects the whole request
          if (newStatus === 'Rejeitado') {
              updateData.status = 'Rejeitado';
          }
          
          await updateDoc(requestDocRef, updateData);
          
          // Optimistically update the local state
          setRequest(prev => {
              if (!prev) return null;
              
              const updatedRequestApprovals = { ...prev.approvals };
              updatedRequestApprovals[areaType] = updatedApprovals;

              return {
                  ...prev,
                  approvals: updatedRequestApprovals,
                  timeline: [...prev.timeline, newTimelineEvent],
                  ...(newStatus === 'Rejeitado' && { status: 'Rejeitado' })
              }
          });

          toast({ title: "Avaliação Registrada", description: `Sua decisão para a área ${area.name} foi salva.`});

      } catch (error) {
          console.error("Erro ao registrar avaliação da área: ", error);
          toast({ variant: "destructive", title: "Erro", description: "Não foi possível salvar sua avaliação." });
      }
  }

    const handleDirectorApprovalUpdate = async (
        directorateName: DirectorateName,
        newStatus: ApprovalStatus,
        comment: string
    ) => {
        if (!request || !currentUser) return;

        const newDirectorApproval: DirectorApproval = {
            directorateName,
            status: newStatus,
            userId: currentUser.id,
            user: { name: currentUser.name, avatarUrl: currentUser.avatarUrl },
            date: new Date().toISOString(),
            comment: comment || (newStatus === 'Aprovado' ? `Aprovado pela ${directorateName}.` : ''),
        };

        const newTimelineEvent = {
            userId: currentUser.id,
            user: { name: currentUser.name, avatarUrl: currentUser.avatarUrl },
            action: `Aprovação da ${directorateName}`,
            status: newStatus,
            date: new Date().toISOString(),
            comment: comment,
        };
        
        const updatedDirectorApprovals = (request.approvals.directors || []).map(app => 
            app.directorateName === directorateName ? newDirectorApproval : app
        );
        
        let finalStatus: ChangeRequestStatus = request.status;

        if (newStatus === 'Rejeitado') {
            finalStatus = 'Rejeitado';
        } else {
            const allApproved = updatedDirectorApprovals.every(app => app.status === 'Aprovado');
            if (allApproved) {
                finalStatus = 'Aprovado';
            }
        }

        try {
            const requestDocRef = doc(db, "changeRequests", request.id);
            await updateDoc(requestDocRef, {
                status: finalStatus,
                'approvals.directors': updatedDirectorApprovals,
                timeline: arrayUnion(newTimelineEvent),
            });

            setRequest(prev => {
                if (!prev) return null;
                return {
                    ...prev,
                    status: finalStatus,
                    approvals: { ...prev.approvals, directors: updatedDirectorApprovals },
                    timeline: [...prev.timeline, newTimelineEvent]
                }
            });

            toast({ title: "Decisão Registrada", description: `A decisão da ${directorateName} foi registrada.` });

        } catch (error) {
            console.error("Erro ao registrar aprovação da diretoria:", error);
            toast({ variant: "destructive", title: "Erro", description: "Não foi possível registrar a decisão da diretoria." });
        }
    };


  const fetchRequestData = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
        const requestDocRef = doc(db, "changeRequests", id);
        const requestDoc = await getDoc(requestDocRef);

        if (!requestDoc.exists()) {
            notFound();
            return;
        }

        let requestData = { id: requestDoc.id, ...requestDoc.data() } as ChangeRequest;

        // Ensure approvals object and its keys exist to avoid runtime errors with old data.
        // This is a robust way to handle backward compatibility.
        if (!requestData.approvals) {
            requestData.approvals = { viability: [], committee: [], directors: [] };
        }
        if (!requestData.approvals.viability) requestData.approvals.viability = [];
        if (!requestData.approvals.committee) requestData.approvals.committee = [];
        if (!requestData.approvals.directors) requestData.approvals.directors = [];
        
        if(requestData.submittedById) {
            const userDocRef = doc(db, "users", requestData.submittedById);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                setSubmittedByUser({ id: userDoc.id, ...userDoc.data() } as User);
            }
        }

        const areasSnapshot = await getDocs(collection(db, "areas"));
        const allAreas = areasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Area));
        setAreas(allAreas);
        
        setRequest(requestData);

    } catch (error) {
        console.error("Erro ao buscar dados da solicitação:", error);
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível carregar os dados da solicitação." });
        notFound();
    } finally {
        setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = params.id as string;
    if (id) {
        fetchRequestData(id);
    }
  }, [params.id, fetchRequestData]);

  const handleUpdateRequest = (updatedRequest: ChangeRequest) => {
      setRequest(updatedRequest);
  }

  const handleDeleteRequest = async () => {
    if (!request) return;
    try {
        await deleteDoc(doc(db, "changeRequests", request.id));
        toast({ title: "Solicitação Excluída", description: "A solicitação foi removida com sucesso." });
        router.push("/dashboard/requests");
    } catch (error) {
        console.error("Erro ao excluir solicitação:", error);
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível excluir a solicitação." });
    }
  }

  const handleAddComment = async (comment: string) => {
      if (!request || !currentUser) return;
      
      const newComment: RequestComment = {
          id: uuidv4(),
          userId: currentUser.id,
          user: {
              name: currentUser.name,
              avatarUrl: currentUser.avatarUrl
          },
          message: comment,
          date: new Date().toISOString()
      };

      try {
          const requestDocRef = doc(db, "changeRequests", request.id);
          await updateDoc(requestDocRef, {
              comments: arrayUnion(newComment)
          });
          
          setRequest(prev => prev ? ({ ...prev, comments: [...(prev.comments || []), newComment] }) : null);

      } catch (error) {
           console.error("Erro ao adicionar comentário:", error);
          toast({ variant: "destructive", title: "Erro", description: "Não foi possível adicionar seu comentário." });
      }
  }
  
  const handleDownloadReport = async () => {
    if (!request || !submittedByUser) return;
    
    setIsGeneratingPdf(true);
    // Allow the UI to update with the loading state before starting heavy work
    await new Promise(resolve => requestAnimationFrame(resolve));

    try {
        const doc = new jsPDF({ compress: true, putOnlyUsedFonts: true });
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 15;
    
        // Colors
        const primaryColor = '#003366'; // Dark Blue
        const secondaryColor = '#00AEEF'; // Cyan
        const textColor = '#333333';
        const mutedColor = '#777777';
        const headerColor = '#FFFFFF';
    
        // Fonts
        doc.setFont('helvetica');
    
        // Header
        doc.addImage(alvoarLogoBase64, 'JPG', margin, 10, 40, 15);
        doc.setFontSize(22);
        doc.setTextColor(primaryColor);
        doc.text('Relatório de Solicitação de Mudança', pageWidth - margin, 20, { align: 'right' });
        
        // Title Section
        doc.setFillColor(primaryColor);
        doc.rect(margin, 32, pageWidth - margin * 2, 1, 'F');
        doc.setFontSize(16);
        doc.setTextColor(primaryColor);
        doc.text(request.title, margin, 40);
        
        // AutoTable Styling
        const headStyles = { fillColor: primaryColor, textColor: headerColor, fontStyle: 'bold' };
        const subheadStyles = { fillColor: '#EFEFEF', textColor: primaryColor, fontStyle: 'bold', fontSize: 11 };
        const commonStyles = { overflow: 'linebreak' as const, cellPadding: 2 };
    
        // Basic Info Table
        autoTable(doc, {
            startY: 50,
            head: [[{ content: `Detalhes da Solicitação ${request.requestCode || ''}`, colSpan: 2 }]],
            body: [
                [{ content: 'Status', styles: { fontStyle: 'bold' } }, { content: request.status, styles: {} }],
                [{ content: 'Solicitante', styles: { fontStyle: 'bold' } }, submittedByUser.name],
                [{ content: 'Email', styles: { fontStyle: 'bold' } }, submittedByUser.email],
                [{ content: 'Data de Envio', styles: { fontStyle: 'bold' } }, getSubmittedDate()],
                [{ content: 'Workflow', styles: { fontStyle: 'bold' } }, request.workflow],
                [{ content: 'Tipo', styles: { fontStyle: 'bold' } }, request.type],
                [{ content: 'Unidade', styles: { fontStyle: 'bold' } }, request.unit],
            ],
            theme: 'grid',
            headStyles: headStyles,
            columnStyles: { 0: { cellWidth: 40 } },
            styles: commonStyles,
        });
    
        // Description Sections
        const addDescriptionSection = (title: string, content: string) => {
            autoTable(doc, {
                head: [[{ content: title, colSpan: 2 }]],
                body: [[content]],
                theme: 'grid',
                headStyles: subheadStyles,
                bodyStyles: { textColor: textColor },
                styles: commonStyles,
            });
        }
        
        addDescriptionSection("Justificativa da Mudança", request.justification);
        addDescriptionSection("Situação Atual", request.description.currentSituation);
        addDescriptionSection("Mudança Proposta", request.description.proposedChange);
        addDescriptionSection("Objetivo e Benefícios Esperados", request.description.objective);
    
        const getApprovalsForAreaTypeReport = (type: 'Viabilidade Industrial' | 'Comitê de Mudanças') => {
            const impactedAreasDetails = request.impactedAreaIds.map(id => areas.find(a => a.id === id)).filter(Boolean) as Area[];
            return impactedAreasDetails
              .filter(area => area.type === type)
              .map(area => {
                const approvalType = type === 'Viabilidade Industrial' ? 'viability' : 'committee';
                const existing = (request.approvals[approvalType] || []).find(app => app.areaId === area.id);
                return existing || { areaId: area.id, areaName: area.name, status: 'Pendente' };
              });
        }
    
        const viabilityApprovalsForReport = request.workflow === 'Viabilidade Industrial' ? getApprovalsForAreaTypeReport('Viabilidade Industrial') : [];
        const committeeApprovalsForReport = getApprovalsForAreaTypeReport('Comitê de Mudanças');
    
        // Approvals Tables
        const generateApprovalTable = (title: string, approvals: (AreaApproval | DirectorApproval)[]) => {
            if(!approvals || approvals.length === 0) return;
            
            const head = [['Área/Diretoria', 'Status', 'Avaliador', 'Data', 'Comentário']];
            const body = approvals.map(app => {
                let name = (app as AreaApproval).areaName || (app as DirectorApproval).directorateName;
                if (name === 'Diretoria de Vendas e Comércio Exterior') name = 'Diretoria de Vendas';
                return [
                    name,
                    app.status,
                    app.user?.name || '-',
                    app.date ? new Date(app.date).toLocaleDateString('pt-BR') : '-',
                    app.comment || '-',
                ];
            });
    
            autoTable(doc, {
                head: [[{ content: title, colSpan: 5 }]],
                headStyles: subheadStyles,
                styles: commonStyles,
            });
            
            autoTable(doc, {
                head: head,
                body: body,
                theme: 'grid',
                headStyles: { fillColor: secondaryColor, textColor: headerColor, fontSize: 9 },
                bodyStyles: { fontSize: 8 },
                columnStyles: { 4: { cellWidth: 70 } },
                styles: commonStyles,
            });
        };
    
        if(viabilityApprovalsForReport.length > 0) generateApprovalTable('Aprovações de Viabilidade Industrial', viabilityApprovalsForReport);
        if(committeeApprovalsForReport.length > 0) generateApprovalTable('Aprovações do Comitê de Mudanças', committeeApprovalsForReport);
        if(request.approvals.directors && request.approvals.directors.length > 0) generateApprovalTable('Aprovações das Diretorias', request.approvals.directors);
        
        // Footer (simplified)
        const finalY = (doc as any).lastAutoTable.finalY || doc.internal.pageSize.getHeight() - 20;
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(mutedColor);
            doc.text(`Página ${i} de ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
            doc.text(`Relatório gerado em: ${new Date().toLocaleString('pt-BR')}`, margin, doc.internal.pageSize.getHeight() - 10);
        }
        
        const sanitizedTitle = request.title.replace(/[\W_]+/g, "_").toLowerCase();
        
        // Use blob for smoother download
        const blob = doc.output('blob');
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `relatorio_${request.requestCode || sanitizedTitle}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch(error) {
        console.error("Erro ao gerar PDF:", error);
        toast({ variant: "destructive", title: "Erro ao gerar PDF", description: "Ocorreu um erro inesperado ao criar o relatório."})
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  if (isLoading || !request || !submittedByUser || (isEditing && !editableRequestData)) {
    return <div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }
  
  const impactedAreasDetails = request.impactedAreaIds.map(id => areas.find(a => a.id === id)).filter(Boolean) as Area[];
  
  const getApprovalsForAreaType = (type: 'Viabilidade Industrial' | 'Comitê de Mudanças') => {
    return impactedAreasDetails
      .filter(area => area.type === type)
      .map(area => {
        const approvalType = type === 'Viabilidade Industrial' ? 'viability' : 'committee';
        const existing = (request.approvals[approvalType] || []).find(app => app.areaId === area.id);
        return existing || { areaId: area.id, areaName: area.name, status: 'Pendente' };
      });
  }

  const viabilityApprovals = request.workflow === 'Viabilidade Industrial' ? getApprovalsForAreaType('Viabilidade Industrial') : [];
  const committeeApprovals = getApprovalsForAreaType('Comitê de Mudanças');

  const allViabilityApproved = viabilityApprovals.every(a => a.status === 'Aprovado');
  const allCommitteeApproved = committeeApprovals.every(a => a.status === 'Aprovado');
  
  let allPreviousStepsApprovedForDirectors = false;
  if (request.status === 'Em andamento') {
      if (request.workflow === 'Viabilidade Industrial') {
          allPreviousStepsApprovedForDirectors = viabilityApprovals.length > 0 ? (allViabilityApproved && allCommitteeApproved) : allCommitteeApproved;
      } else {
          allPreviousStepsApprovedForDirectors = allCommitteeApproved;
      }
  }

  const canEdit = (currentUser?.roles.includes('SGI/Admin') || currentUser?.id === request.submittedById) && (request.status === 'Aguardando Revisão');
  const canDelete = currentUser?.roles.includes('SGI/Admin') || (currentUser?.id === request.submittedById && request.status === 'Aguardando Revisão');

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                {isEditing ? (
                    <div className="space-y-1.5">
                        <Label htmlFor="title">Título</Label>
                        <Input id="title" value={editableRequestData?.title} onChange={(e) => handleInputChange('title', e.target.value)} className="text-2xl h-auto p-0 border-0 shadow-none focus-visible:ring-0" />
                    </div>
                ) : (
                    <>
                        <CardTitle className="text-2xl">{request.title}</CardTitle>
                        {request.requestCode && (
                            <CardDescription className="font-mono text-base text-primary pt-1">{request.requestCode}</CardDescription>
                        )}
                    </>
                )}
                <div className="text-sm text-muted-foreground pt-1">
                  <Badge variant="outline" className="flex items-center gap-2 w-fit">
                    <span className={cn("h-2 w-2 rounded-full", statusColorMap[request.status])}></span>
                    <span>{request.status}</span>
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {canEdit && !isEditing && (
                    <Button variant="outline" size="sm" onClick={handleEditToggle}>
                        <Pencil className="mr-2 h-4 w-4" /> Editar
                    </Button>
                )}
                {canDelete && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="sm">
                                <Trash2 className="mr-2 h-4 w-4" /> Excluir
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>Essa ação não pode ser desfeita. Isso irá excluir permanentemente a solicitação.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteRequest} className="bg-destructive hover:bg-destructive/90">
                                Excluir Solicitação
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {isEditing ? (
                <>
                  <div>
                    <Label htmlFor="justification">Justificativa</Label>
                    <Textarea id="justification" value={editableRequestData?.justification} onChange={(e) => handleInputChange('justification', e.target.value)} rows={3}/>
                  </div>
                  <Separator />
                  <div>
                    <Label htmlFor="currentSituation">Situação Atual</Label>
                    <Textarea id="currentSituation" value={editableRequestData?.description.currentSituation} onChange={(e) => handleDescriptionChange('currentSituation', e.target.value)} rows={5}/>
                  </div>
                  <div>
                    <Label htmlFor="proposedChange">Mudança Proposta</Label>
                    <Textarea id="proposedChange" value={editableRequestData?.description.proposedChange} onChange={(e) => handleDescriptionChange('proposedChange', e.target.value)} rows={5}/>
                  </div>
                  <div>
                    <Label htmlFor="objective">Objetivo da Mudança</Label>
                    <Textarea id="objective" value={editableRequestData?.description.objective} onChange={(e) => handleDescriptionChange('objective', e.target.value)} rows={5}/>
                  </div>
                </>
            ) : (
                <>
                    <div><h3 className="font-semibold mb-2">Justificativa</h3><p className="text-muted-foreground">{request.justification}</p></div>
                    <Separator />
                    <div><h3 className="font-semibold mb-2">Situação Atual</h3><p className="text-muted-foreground whitespace-pre-wrap">{request.description.currentSituation}</p></div>
                    <div><h3 className="font-semibold mb-2">Mudança Proposta</h3><p className="text-muted-foreground whitespace-pre-wrap">{request.description.proposedChange}</p></div>
                    <div><h3 className="font-semibold mb-2">Objetivo da Mudança</h3><p className="text-muted-foreground whitespace-pre-wrap">{request.description.objective}</p></div>
                </>
            )}
          </CardContent>
          {isEditing && (
              <CardFooter className="justify-end gap-4">
                  <Button variant="ghost" onClick={handleEditToggle} disabled={isSaving}>Cancelar</Button>
                  <Button onClick={handleSaveChanges} disabled={isSaving}>
                      {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Salvar Alterações
                  </Button>
              </CardFooter>
          )}
        </Card>
        
        <RequestComments
            comments={request.comments || []}
            onAddComment={handleAddComment}
        />

        <AdminInitialReviewCard request={request} onUpdateRequest={handleUpdateRequest} />

        <div className="space-y-6">
          <ApprovalStage title="Aprovações de Viabilidade Industrial" approvals={viabilityApprovals} onUpdate={handleAreaApprovalUpdate} />
          
          {(request.workflow === 'Viabilidade Industrial' && viabilityApprovals.length > 0 && !allViabilityApproved && request.status !== 'Rejeitado') ? (
              <Card>
                  <CardHeader><CardTitle>Aprovações do Comitê de Mudanças</CardTitle></CardHeader>
                  <CardContent className="text-center text-muted-foreground p-6 bg-muted rounded-lg">
                      Aguardando a aprovação da etapa de Viabilidade Industrial.
                  </CardContent>
              </Card>
          ) : (
              <ApprovalStage title="Aprovações do Comitê de Mudanças" approvals={committeeApprovals} onUpdate={handleAreaApprovalUpdate} />
          )}
          
          <Card>
              <CardHeader>
                  <CardTitle>Aprovações das Diretorias</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(request.approvals.directors || []).map(approval => (
                      <DirectorApprovalCard 
                          key={approval.directorateName} 
                          approval={approval} 
                          onUpdate={handleDirectorApprovalUpdate}
                          allPreviousStepsApproved={allPreviousStepsApprovedForDirectors} 
                      />
                  ))}
              </CardContent>
          </Card>

        </div>

        <RequestTimeline timeline={request.timeline} />
      </div>

      <div className="lg:col-span-1 space-y-6">
        <Card>
          <CardHeader><CardTitle>Detalhes da Solicitação</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm p-6">
             <div className="flex items-start justify-between"><span className="text-muted-foreground flex items-center gap-2"><GanttChartSquare className="h-4 w-4" /> Workflow</span><Badge variant={request.workflow === 'Viabilidade Industrial' ? 'outline' : 'default'}>{request.workflow}</Badge></div>
             <div className="flex items-start justify-between"><span className="text-muted-foreground flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Tipo</span><Badge variant={request.type === 'Permanente' ? 'secondary' : 'destructive'}>{request.type}</Badge></div>
             <div className="flex items-start justify-between"><span className="text-muted-foreground flex items-center gap-2"><Building className="h-4 w-4" /> Unidade</span><span>{request.unit}</span></div>
            <Separator />
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10"><AvatarImage src={submittedByUser.avatarUrl} /><AvatarFallback>{submittedByUser.name.charAt(0)}</AvatarFallback></Avatar>
              <div><p className="font-semibold">{submittedByUser.name}</p><p className="text-muted-foreground">{submittedByUser.email}</p></div>
            </div>
            <Separator />
            <div className="flex items-start justify-between"><span className="text-muted-foreground flex items-center gap-2"><Calendar className="h-4 w-4" /> Enviado Em</span><span>{getSubmittedDate()}</span></div>
            {request.deadline && <div className="flex items-start justify-between"><span className="text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4" /> Prazo Final</span><span className="font-medium">{new Date(request.deadline).toLocaleDateString('pt-BR')}</span></div>}
          </CardContent>
           {(request.status === 'Aprovado' || request.status === 'Rejeitado') && (
            <CardFooter>
                 <Button onClick={handleDownloadReport} className="w-full" disabled={isGeneratingPdf}>
                    {isGeneratingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    {isGeneratingPdf ? 'Gerando...' : 'Baixar Relatório em PDF'}
                </Button>
            </CardFooter>
           )}
        </Card>

        <Card>
          <CardHeader><CardTitle>Áreas Impactadas</CardTitle></CardHeader>
          <CardContent><div className="flex flex-wrap gap-2">{impactedAreasDetails.map(area => (<Badge key={area.id} variant="secondary">{area.name}</Badge>))}</div></CardContent>
        </Card>
      </div>
    </div>
  );
}
