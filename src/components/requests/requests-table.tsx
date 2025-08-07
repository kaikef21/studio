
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { differenceInDays, isPast } from "date-fns";

type RequestsTableProps = {
  requests: ChangeRequest[];
  showPagination?: boolean;
  showIdColumn?: boolean;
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
    if ('toDate' in date && typeof date.toDate === 'function') {
         return date.toDate().toLocaleDateString('pt-BR');
    }
    return 'Data inválida';
}

const DeadlineCell = ({ request }: { request: ChangeRequest }) => {
    if (request.status === 'Aprovado' || request.status === 'Rejeitado' || !request.deadline) {
        return <TableCell>-</TableCell>;
    }

    const deadlineDate = new Date(request.deadline);
    const remainingDays = differenceInDays(deadlineDate, new Date());
    
    if (isPast(deadlineDate)) {
        return <TableCell className="text-red-500 font-medium">Vencido</TableCell>
    }

    const dayText = remainingDays <= 1 ? 'dia' : 'dias';

    if (remainingDays <= 2) {
         return <TableCell className="text-yellow-600 font-medium">{remainingDays} {dayText}</TableCell>
    }

    return <TableCell>{remainingDays} {dayText}</TableCell>
}


const RequestRow = ({ request, showIdColumn }: { request: ChangeRequest, showIdColumn: boolean }) => {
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

    const handleRowClick = () => {
        router.push(`/dashboard/requests/${request.id}`);
    };
    
    return (
        <TableRow onClick={handleRowClick} className="cursor-pointer">
            {showIdColumn && <TableCell className="font-medium" onClick={(e) => e.stopPropagation()}><a className="text-primary hover:underline" href={`/dashboard/requests/${request.id}`}>{request.id.substring(0,6)}...</a></TableCell>}
            <TableCell>{request.title}</TableCell>
            <TableCell>{request.unit}</TableCell>
            <TableCell>
                <Badge variant="secondary" className="flex items-center gap-2 w-fit">
                    <span className={cn("h-2 w-2 rounded-full", statusColorMap[request.status])}></span>
                    <span>{request.status}</span>
                </Badge>
            </TableCell>
            <TableCell>{submittedBy}</TableCell>
            <DeadlineCell request={request} />
            <TableCell className="text-right">{getSubmittedDate(request.submittedDate)}</TableCell>
        </TableRow>
    );
};


export function RequestsTable({ requests, showPagination = true, showIdColumn = true }: RequestsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(requests.length / itemsPerPage);

  const paginatedRequests = requests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  return (
    <div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {showIdColumn && <TableHead className="w-[100px]">ID</TableHead>}
              <TableHead>Título</TableHead>
              <TableHead>Unidade</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Enviado Por</TableHead>
              <TableHead>Tempo Restante</TableHead>
              <TableHead className="text-right">Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedRequests.map((request) => (
              <RequestRow key={request.id} request={request} showIdColumn={showIdColumn} />
            ))}
          </TableBody>
        </Table>
      </div>
       {showPagination && totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <span className="text-sm text-muted-foreground">
            Página {currentPage} de {totalPages}
          </span>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(prev => Math.max(1, prev - 1));
                  }}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                     e.preventDefault();
                    setCurrentPage(prev => Math.min(totalPages, prev + 1));
                  }}
                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}

    