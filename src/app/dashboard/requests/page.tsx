
"use client";

import Link from "next/link";
import { PlusCircle, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestsTable } from "@/components/requests/requests-table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect, useCallback, useMemo } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, where, documentId } from "firebase/firestore";
import type { ChangeRequest, ChangeRequestStatus, Unit, User } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DateRange } from "react-day-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";


export default function AllRequestsPage() {
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<ChangeRequestStatus | "all">("all");
  const [unitFilter, setUnitFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<DateRange | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const fetchInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
        const requestsCollection = collection(db, "changeRequests");
        const usersCollection = collection(db, "users");
        const unitsCollection = collection(db, "units");
        
        const reqQuery = query(requestsCollection, orderBy("submittedDate", "desc"));

        const [requestsSnapshot, usersSnapshot, unitsSnapshot] = await Promise.all([
          getDocs(reqQuery),
          getDocs(usersCollection),
          getDocs(unitsCollection)
        ]);

        const requestsList = requestsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChangeRequest));
        const usersList = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        const unitsList = unitsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Unit));
        
        setRequests(requestsList);
        setUsers(usersList);
        setUnits(unitsList);

    } catch (error) {
        console.error("Erro ao buscar dados: ", error);
        toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar as informações." });
    } finally {
        setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const filteredRequests = useMemo(() => {
    const lowerCaseQuery = debouncedSearchQuery.toLowerCase();

    const getUserName = (userId: string) => {
      return users.find(u => u.id === userId)?.name || '';
    };

    return requests.filter(request => {
      const statusMatch = statusFilter === 'all' || request.status === statusFilter;
      const unitMatch = unitFilter === 'all' || request.unit === unitFilter;

      let dateMatch = true;
      if (dateFilter?.from) {
        const requestDate = typeof request.submittedDate === 'string' ? new Date(request.submittedDate) : request.submittedDate.toDate();
        dateMatch = requestDate >= dateFilter.from && (!dateFilter.to || requestDate <= dateFilter.to);
      }

      let searchMatch = true;
      if(lowerCaseQuery) {
        const submittedByName = getUserName(request.submittedById).toLowerCase();
        searchMatch = 
          request.title.toLowerCase().includes(lowerCaseQuery) ||
          request.unit.toLowerCase().includes(lowerCaseQuery) ||
          request.status.toLowerCase().includes(lowerCaseQuery) ||
          submittedByName.includes(lowerCaseQuery);
      }
        
      return statusMatch && unitMatch && dateMatch && searchMatch;
    });
  }, [requests, users, statusFilter, unitFilter, dateFilter, debouncedSearchQuery]);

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
             <div className="flex-1">
                <CardTitle>Todas as Solicitações</CardTitle>
                <CardDescription>Filtre e revise todas as solicitações do sistema.</CardDescription>
             </div>
             <div className="relative flex-1 md:grow-0">
                <Search className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Pesquisar em tudo..."
                  className="w-full rounded-lg bg-background pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
          </div>
           <div className="flex flex-col md:flex-row gap-2 pt-4">
                 <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                    <SelectTrigger className="flex-1">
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
                 <Select value={unitFilter} onValueChange={(value) => setUnitFilter(value as any)}>
                    <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Filtrar por Unidade" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas as Unidades</SelectItem>
                        {units.map(unit => <SelectItem key={unit.id} value={unit.name}>{unit.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                 <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        id="date"
                        variant={"outline"}
                        className="flex-1 justify-start text-left font-normal min-w-[240px]"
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
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-60">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <RequestsTable requests={filteredRequests} showIdColumn={false} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
