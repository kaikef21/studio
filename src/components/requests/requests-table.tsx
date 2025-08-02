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
import { type ChangeRequest, type ChangeRequestStatus } from "@/lib/types";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type RequestsTableProps = {
  requests: ChangeRequest[];
};

const statusColorMap: Record<ChangeRequestStatus, string> = {
    'Aprovado': 'bg-green-500',
    'Em Aprovação': 'bg-blue-500',
    'Rejeitado': 'bg-red-500',
    'Aguardando Revisão Inicial': 'bg-gray-500',
}

export function RequestsTable({ requests }: RequestsTableProps) {
  const router = useRouter();

  const handleRowClick = (id: string) => {
    router.push(`/dashboard/requests/${id}`);
  };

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
            <TableRow key={request.id} onClick={() => handleRowClick(request.id)} className="cursor-pointer">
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
              <TableCell>{request.submittedBy.name}</TableCell>
              <TableCell className="text-right">
                {new Date(request.submittedDate).toLocaleDateString('pt-BR')}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
