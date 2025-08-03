
"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { type ChangeRequest, type ChangeRequestStatus, type User } from "@/lib/types";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useEffect, useState, useCallback } from "react";
import { doc, getDoc, getDocs, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "../ui/button";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type RequestsTableProps = {
  requests: ChangeRequest[];
};

const statusColorMap: Record<ChangeRequestStatus, string> = {
    'Aprovado': 'bg-green-500',
    'Em Aprovação': 'bg-blue-500',
    'Rejeitado': 'bg-red-500',
    'Aguardando Revisão Inicial': 'bg-yellow-500',
}

const getSubmittedDate = (date: ChangeRequest['submittedDate']) => {
    if (!date) return 'N/A';
    if (typeof date === 'string') {
        return new Date(date).toLocaleDateString('pt-BR');
    }
    // Assuming it's a Firestore Timestamp object
    if ('toDate' in date && typeof date.toDate === 'function') {
         return date.toDate().toLocaleDateString('pt-BR');
    }
    return 'Data inválida';
}


const handleDownloadReport = async (request: ChangeRequest) => {
    const userDocRef = doc(db, "users", request.submittedById);
    const userDoc = await getDoc(userDocRef);
    const submittedByUser = userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } as User : null;

    if (!submittedByUser) {
        console.error("Solicitante não encontrado para o relatório");
        return;
    }

    const areasSnapshot = await getDocs(collection(db, "areas"));
    const allAreas = areasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));

    const getApprovalsForAreaType = (type: 'Viabilidade Industrial' | 'Comitê de Mudanças') => {
        const impactedAreas = request.impactedAreaIds.map(id => allAreas.find(a => a.id === id)).filter(Boolean);
        return impactedAreas
          .filter(area => area.type === type)
          .map(area => {
            const approvalType = type === 'Viabilidade Industrial' ? 'viability' : 'committee';
            const existing = (request.approvals[approvalType] || []).find(app => app.areaId === area.id);
            return existing || { areaId: area.id, areaName: area.name, status: 'Pendente' };
          });
      }

    const viabilityApprovals = request.workflow === 'Viabilidade Industrial' ? getApprovalsForAreaType('Viabilidade Industrial') : [];
    const committeeApprovals = getApprovalsForAreaType('Comitê de Mudanças');

    const docPDF = new jsPDF();
    const pageWidth = docPDF.internal.pageSize.getWidth();
    const margin = 15;
    
    docPDF.setFontSize(22);
    docPDF.text(`Relatório de Solicitação de Mudança`, pageWidth / 2, 20, { align: 'center' });
    docPDF.setFontSize(12);
    docPDF.text(`ID: ${request.id}`, pageWidth / 2, 28, { align: 'center' });
    
    let yPos = 40;

    autoTable(docPDF, {
        startY: yPos,
        head: [['Detalhes da Solicitação']],
        body: [
            ['Título', request.title],
            ['Status', request.status],
            ['Solicitante', submittedByUser.name],
            ['Email do Solicitante', submittedByUser.email],
            ['Data de Envio', getSubmittedDate(request.submittedDate)],
            ['Workflow', request.workflow],
            ['Tipo', request.type],
            ['Unidade', request.unit],
        ],
        theme: 'grid',
        headStyles: { fillColor: [22, 163, 74] },
    });
    yPos = (docPDF as any).lastAutoTable.finalY + 10;

    const addDescriptionSection = (title: string, content: string) => {
        docPDF.setFontSize(14);
        docPDF.text(title, margin, yPos);
        yPos += 6;
        docPDF.setFontSize(10);
        const splitText = docPDF.splitTextToSize(content, pageWidth - margin * 2);
        docPDF.text(splitText, margin, yPos);
        yPos += (splitText.length * 5) + 10;
    }
    
    addDescriptionSection("Justificativa", request.justification);
    addDescriptionSection("Situação Atual", request.description.currentSituation);
    addDescriptionSection("Mudança Proposta", request.description.proposedChange);
    addDescriptionSection("Objetivo da Mudança", request.description.objective);

    const generateApprovalTable = (title: string, approvals: any[]) => {
        if(approvals.length === 0) return;
        const head = [['Área/Diretoria', 'Status', 'Avaliador', 'Data', 'Comentário']];
        const body = approvals.map(app => [
            app.areaName || app.directorateName,
            app.status,
            app.user?.name || '-',
            app.date ? new Date(app.date).toLocaleDateString('pt-BR') : '-',
            app.comment || '-',
        ]);

        if (yPos + 30 > docPDF.internal.pageSize.getHeight()) { docPDF.addPage(); yPos = 20; }

        autoTable(docPDF, { startY: yPos, head: [[title]], body: [], theme: 'striped', headStyles: { fillColor: [41, 128, 185] } });
        autoTable(docPDF, { startY: (docPDF as any).lastAutoTable.finalY, head, body, theme: 'grid' });
        yPos = (docPDF as any).lastAutoTable.finalY + 10;
    };

    if(viabilityApprovals.length > 0) generateApprovalTable('Aprovações de Viabilidade Industrial', viabilityApprovals);
    if(committeeApprovals.length > 0) generateApprovalTable('Aprovações do Comitê de Mudanças', committeeApprovals);
    if(request.approvals.directors.length > 0) generateApprovalTable('Validação das Diretorias', request.approvals.directors);
    
    const sanitizedTitle = request.title.replace(/[\W_]+/g, "_").toLowerCase();
    docPDF.save(`relatorio_${sanitizedTitle}.pdf`);
  };

const RequestRow = ({ request }: { request: ChangeRequest }) => {
    const router = useRouter();
    const [submittedBy, setSubmittedBy] = useState<string>('Carregando...');

    const fetchUser = useCallback(async (userId: string) => {
        const userDocRef = doc(db, "users", userId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            setSubmittedBy((userDoc.data() as User).name);
        } else {
            setSubmittedBy('Usuário Desconhecido');
        }
    }, []);

    useEffect(() => {
        if (request.submittedById) {
            fetchUser(request.submittedById);
        }
    }, [request.submittedById, fetchUser]);

    const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement>, id: string) => {
        // Evita navegar para a página de detalhes se o clique for no botão de download
        if (e.target instanceof HTMLElement && e.target.closest('button')) {
            return;
        }
        router.push(`/dashboard/requests/${id}`);
    };
    
    return (
        <TableRow onClick={(e) => handleRowClick(e, request.id)} className="cursor-pointer">
            <TableCell className="font-medium" onClick={(e) => e.stopPropagation()}><a className="text-primary hover:underline" href={`/dashboard/requests/${request.id}`}>{request.id.substring(0,6)}...</a></TableCell>
            <TableCell>{request.title}</TableCell>
            <TableCell>{request.unit}</TableCell>
            <TableCell>
                <Badge variant="secondary" className="flex items-center gap-2 w-fit">
                    <span className={cn("h-2 w-2 rounded-full", statusColorMap[request.status])}></span>
                    <span>{request.status}</span>
                </Badge>
            </TableCell>
            <TableCell>
                <Badge variant={request.workflow === 'Viabilidade Industrial' ? 'outline' : 'default'}>
                    {request.workflow}
                </Badge>
            </TableCell>
            <TableCell>{submittedBy}</TableCell>
            <TableCell className="text-right">{getSubmittedDate(request.submittedDate)}</TableCell>
            <TableCell className="text-right">
                {(request.status === 'Aprovado' || request.status === 'Rejeitado') && (
                    <Button variant="outline" size="icon" onClick={() => handleDownloadReport(request)}>
                        <Download className="h-4 w-4" />
                        <span className="sr-only">Baixar Relatório</span>
                    </Button>
                )}
            </TableCell>
        </TableRow>
    );
};


export function RequestsTable({ requests }: RequestsTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">ID</TableHead>
            <TableHead>Título</TableHead>
            <TableHead>Unidade</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Workflow</TableHead>
            <TableHead>Enviado Por</TableHead>
            <TableHead className="text-right">Data</TableHead>
            <TableHead className="w-[50px]">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <RequestRow key={request.id} request={request} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
