
"use client";

import Link from "next/link";
import { PlusCircle, Loader2, FileText, CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { RequestsTable } from "@/components/requests/requests-table";
import { useState, useEffect, useCallback } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import type { ChangeRequest } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { RequestsOverTimeChart } from "@/components/dashboard/requests-over-time-chart";

export default function Dashboard() {
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [stats, setStats] = useState({ total: 0, emAprovacao: 0, aprovado: 0, rejeitado: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      const requestsCollection = collection(db, "changeRequests");
      const q = query(requestsCollection, orderBy("submittedDate", "desc"));
      const querySnapshot = await getDocs(q);
      const allRequests = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChangeRequest));
      
      const total = allRequests.length;
      const emAprovacao = allRequests.filter(r => r.status === 'Em Aprovação' || r.status === 'Aguardando Revisão Inicial').length;
      const aprovado = allRequests.filter(r => r.status === 'Aprovado').length;
      const rejeitado = allRequests.filter(r => r.status === 'Rejeitado').length;

      setStats({ total, emAprovacao, aprovado, rejeitado });
      setRequests(allRequests); 

    } catch (error) {
      console.error("Erro ao buscar dados do painel: ", error);
      toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar as informações do painel." });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Painel de Controle</h1>
          <p className="text-muted-foreground">Visão geral do sistema de controle de mudanças.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild>
            <Link href="/dashboard/requests/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Nova Solicitação
            </Link>
          </Button>
        </div>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-60">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard Icon={FileText} title="Total de Solicitações" value={stats.total.toString()} description="Todas as solicitações criadas." />
            <StatCard Icon={Clock} title="Em Aprovação" value={stats.emAprovacao.toString()} description="Aguardando revisão ou aprovação." cardClassName="bg-blue-100 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800" />
            <StatCard Icon={CheckCircle} title="Aprovadas" value={stats.aprovado.toString()} description="Solicitações concluídas com sucesso." cardClassName="bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800" />
            <StatCard Icon={XCircle} title="Rejeitadas" value={stats.rejeitado.toString()} description="Solicitações que foram rejeitadas." cardClassName="bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800" />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                  <CardTitle>Solicitações Recentes</CardTitle>
                  <CardDescription>As últimas 5 solicitações enviadas ao sistema.</CardDescription>
              </CardHeader>
              <CardContent>
                  <RequestsTable requests={requests.slice(0, 5)} showPagination={false} showIdColumn={false} />
              </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Volume de Solicitações</CardTitle>
                    <CardDescription>Volume de novas solicitações criadas nos últimos meses.</CardDescription>
                </CardHeader>
                <CardContent className="pl-0">
                    <RequestsOverTimeChart requests={requests} />
                </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
