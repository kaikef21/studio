
"use client";

import Link from "next/link";
import { PlusCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestsTable } from "@/components/requests/requests-table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect, useCallback, useMemo } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import type { ChangeRequest, ChangeRequestStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DateRange } from "react-day-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AllRequestsPage() {
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<ChangeRequestStatus | "all">("all");
  const [dateFilter, setDateFilter] = useState<DateRange | undefined>(undefined);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
        const requestsCollection = collection(db, "changeRequests");
        const q = query(requestsCollection, orderBy("submittedDate", "desc"));
        const querySnapshot = await getDocs(q);
        const requestsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChangeRequest));
        setRequests(requestsList);
    } catch (error) {
        console.error("Erro ao buscar solicitações: ", error);
        toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar as solicitações." });
    } finally {
        setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filteredRequests = useMemo(() => {
    return requests.filter(request => {
      const statusMatch = statusFilter === 'all' || request.status === statusFilter;

      if (!dateFilter || (!dateFilter.from && !dateFilter.to)) {
        return statusMatch;
      }
      
      const requestDate = new Date(request.submittedDate as string);
      const dateMatch = 
        (!dateFilter.from || requestDate >= dateFilter.from) &&
        (!dateFilter.to || requestDate <= dateFilter.to);
        
      return statusMatch && dateMatch;
    });
  }, [requests, statusFilter, dateFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Solicitações de Mudança</h1>
          <p className="text-muted-foreground">Gerencie e revise todas as solicitações de mudança.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/requests/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Solicitação
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
             <div>
                <CardTitle>Todas as Solicitações</CardTitle>
                <CardDescription>Filtre e revise todas as solicitações do sistema.</CardDescription>
             </div>
             <div className="flex gap-2">
                 <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrar por Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos os Status</SelectItem>
                        <SelectItem value="Aguardando Revisão Inicial">Aguardando Revisão</SelectItem>
                        <SelectItem value="Em Aprovação">Em Aprovação</SelectItem>
                        <SelectItem value="Aprovado">Aprovado</SelectItem>
                        <SelectItem value="Rejeitado">Rejeitado</SelectItem>
                    </SelectContent>
                </Select>
                 <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        id="date"
                        variant={"outline"}
                        className="w-[260px] justify-start text-left font-normal"
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFilter?.from ? (
                        dateFilter.to ? (
                            <>
                            {format(dateFilter.from, "LLL dd, y", { locale: ptBR })} -{" "}
                            {format(dateFilter.to, "LLL dd, y", { locale: ptBR })}
                            </>
                        ) : (
                            format(dateFilter.from, "LLL dd, y", { locale: ptBR })
                        )
                        ) : (
                        <span>Selecione a data</span>
                        )}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateFilter?.from}
                        selected={dateFilter}
                        onSelect={setDateFilter}
                        numberOfMonths={2}
                        locale={ptBR}
                    />
                    </PopoverContent>
                </Popover>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-60">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <RequestsTable requests={filteredRequests} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
