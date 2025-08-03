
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
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type RequestsTableProps = {
  requests: ChangeRequest[];
};

const statusColorMap: Record<ChangeRequestStatus, string> = {
    'Aprovado': 'bg-green-500',
    'Em Aprovação': 'bg-blue-500',
    'Rejeitado': 'bg-red-500',
    'Aguardando Revisão Inicial': 'bg-yellow-500',
}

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

    const handleRowClick = (id: string) => {
        router.push(`/dashboard/requests/${id}`);
    };
    
    // Firestore timestamps can be objects. Convert them to JS Dates.
    const getSubmittedDate = () => {
        if (!request.submittedDate) return 'N/A';
        if (typeof request.submittedDate === 'string') {
            return new Date(request.submittedDate).toLocaleDateString('pt-BR');
        }
        // Assuming it's a Firestore Timestamp object
        if ('toDate' in request.submittedDate && typeof request.submittedDate.toDate === 'function') {
             return request.submittedDate.toDate().toLocaleDateString('pt-BR');
        }
        return 'Data inválida';
    }

    return (
        <TableRow onClick={() => handleRowClick(request.id)} className="cursor-pointer">
            <TableCell className="font-medium">{request.id}</TableCell>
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
            <TableCell className="text-right">{getSubmittedDate()}</TableCell>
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
