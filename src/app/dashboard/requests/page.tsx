import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestsTable } from "@/components/requests/requests-table";
import { changeRequests } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AllRequestsPage() {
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
            Nova Solicitação de Mudança
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Todas as Solicitações</CardTitle>
          <CardDescription>Clique em uma solicitação para ver seus detalhes e fluxo de aprovação.</CardDescription>
        </CardHeader>
        <CardContent>
          <RequestsTable requests={changeRequests} />
        </CardContent>
      </Card>
    </div>
  );
}
