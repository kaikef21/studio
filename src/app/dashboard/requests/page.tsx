
"use client";

import Link from "next/link";
import { PlusCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestsTable } from "@/components/requests/requests-table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect, useCallback } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import type { ChangeRequest } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function AllRequestsPage() {
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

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
          {isLoading ? (
            <div className="flex justify-center items-center h-60">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <RequestsTable requests={requests} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

