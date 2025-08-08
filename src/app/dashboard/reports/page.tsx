
"use client";

import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ChangeRequest, Unit } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RequestsByStatusChart } from '@/components/dashboard/requests-by-status-chart';
import { RequestsByUnitChart } from '@/components/dashboard/requests-by-unit-chart';

export default function ReportsPage() {
    const [requests, setRequests] = useState<ChangeRequest[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const fetchReportData = useCallback(async () => {
        setIsLoading(true);
        try {
            const requestsCollection = collection(db, "changeRequests");
            const unitsCollection = collection(db, "units");

            const reqQuery = query(requestsCollection, orderBy("submittedDate", "desc"));

            const [requestsSnapshot, unitsSnapshot] = await Promise.all([
                getDocs(reqQuery),
                getDocs(unitsCollection)
            ]);

            const allRequests = requestsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChangeRequest));
            const allUnits = unitsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Unit));
            
            setRequests(allRequests);
            setUnits(allUnits);

        } catch (error) {
            console.error("Erro ao buscar dados para relatórios: ", error);
            toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar as informações para os relatórios." });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchReportData();
    }, [fetchReportData]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
                <p className="text-muted-foreground">Análise visual do sistema de controle de mudanças.</p>
            </div>

            {isLoading ? (
                 <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Solicitações por Status</CardTitle>
                            <CardDescription>Distribuição do status de todas as solicitações.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <RequestsByStatusChart requests={requests} />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Solicitações por Unidade</CardTitle>
                            <CardDescription>Volume de solicitações originadas em cada unidade.</CardDescription>
                        </CardHeader>
                        <CardContent className="pl-0">
                            <RequestsByUnitChart requests={requests} units={units} />
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
