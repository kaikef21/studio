
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Painel de Controle</h1>
          <p className="text-muted-foreground">Bem-vindo ao sistema de controle de mudanças.</p>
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
      
      <Card>
        <CardHeader>
            <CardTitle>Visão Geral</CardTitle>
            <CardDescription>Acompanhe o andamento das suas solicitações.</CardDescription>
        </CardHeader>
        <CardContent>
            <p>Em breve, os principais indicadores e suas solicitações recentes aparecerão aqui.</p>
        </CardContent>
      </Card>
    </div>
  );
}
