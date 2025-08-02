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

const statusVariantMap: Record<ChangeRequestStatus, "default" | "secondary" | "destructive" | "outline"> = {
    'Aprovado': 'default',
    'Em Revisão': 'secondary',
    'Rejeitado': 'destructive',
    'Pendente': 'outline',
    'Viabilidade Industrial': 'outline',
};

const statusColorMap: Record<ChangeRequestStatus, string> = {
    'Aprovado': 'bg-green-500',
    'Em Revisão': 'bg-blue-500',
    'Rejeitado': 'bg-red-500',
    'Pendente': 'bg-yellow-500',
    'Viabilidade Industrial': 'bg-purple-500',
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
            <TableHead>Status</TableHead>
            <TableHead>Enviado Por</TableHead>
            <TableHead className="text-right">Data</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id} onClick={() => handleRowClick(request.id)} className="cursor-pointer">
              <TableCell className="font-medium">{request.id}</TableCell>
              <TableCell>{request.title}</TableCell>
              <TableCell>
                <Badge variant={statusVariantMap[request.status]} className="flex items-center gap-2 w-fit">
                    <span className={cn("h-2 w-2 rounded-full", statusColorMap[request.status])}></span>
                    <span>{request.status}</span>
                </Badge>
              </TableCell>
              <TableCell>{request.submittedBy.name}</TableCell>
              <TableCell className="text-right">
                {new Date(request.submittedDate).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
