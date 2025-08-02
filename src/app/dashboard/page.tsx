
import Link from "next/link";
import { PlusCircle, Activity, CheckCircle2, AlertCircle, Hourglass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { RequestsTable } from "@/components/requests/requests-table";
import { changeRequests } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const recentRequests = changeRequests.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Painel de Controle</h1>
          <p className="text-muted-foreground">Monitore e gerencie todas as solicitações de mudança.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild>
            <Link href="/dashboard/requests/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Nova Solicitação de Mudança
            </Link>
          </Button>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total de Solicitações"
          value={changeRequests.length.toString()}
          description="Todas as solicitações de mudança enviadas"
          Icon={Activity}
        />
        <StatCard 
          title="Aprovadas"
          value={changeRequests.filter(r => r.status === 'Aprovado').length.toString()}
          description="Solicitações concluídas com sucesso"
          Icon={CheckCircle2}
        />
        <StatCard 
          title="Em Aprovação"
          value={changeRequests.filter(r => r.status === 'Em Aprovação').length.toString()}
          description="Solicitações atualmente em avaliação"
          Icon={Hourglass}
        />
        <StatCard 
          title="Revisão Inicial"
          value={changeRequests.filter(r => r.status === 'Aguardando Revisão Inicial').length.toString()}
          description="Aguardando liberação do admin"
          Icon={AlertCircle}
        />
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Solicitações de Mudança Recentes</CardTitle>
            <CardDescription>Uma lista das solicitações de mudança atualizadas mais recentemente.</CardDescription>
        </CardHeader>
        <CardContent>
            <RequestsTable requests={recentRequests} />
        </CardContent>
      </Card>
    </div>
  );
}
