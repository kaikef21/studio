
"use client";

import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ChangeRequest, Unit, RequestEvent } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, TrendingUp, Clock, Type, BarChart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RequestsByStatusChart } from '@/components/dashboard/requests-by-status-chart';
import { RequestsByUnitChart } from '@/components/dashboard/requests-by-unit-chart';
import { RequestsOverTimeChart } from '@/components/dashboard/requests-over-time-chart';
import { RequestsByTypeChart } from '@/components/dashboard/requests-by-type-chart';
import { StatCard } from '@/components/dashboard/stat-card';
import { differenceInDays } from 'date-fns';

const getDateFromRequest = (dateValue: ChangeRequest['submittedDate'] | RequestEvent['date']): Date | null => {
    if (!dateValue) return null;
    if (typeof dateValue === 'string') {
        const d = new Date(dateValue);
        return isNaN(d.getTime()) ? null : d;
    }
    if (dateValue && 'toDate' in dateValue && typeof dateValue.toDate === 'function') {
        return dateValue.toDate();
    }
    return null;
}


export default function ReportsPage() {
    const [requests, setRequests] = useState<ChangeRequest[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const [avgApprovalTime, setAvgApprovalTime] = useState<number>(0);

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
            
            // Filter out 'Aguardando Revisão' status from all report calculations
            const allRequests = requestsSnapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() } as ChangeRequest))
                .filter(req => req.status !== 'Aguardando Revisão');

            const allUnits = unitsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Unit));
            
            // Calculate average approval time
            const approvedRequests = allRequests.filter(r => r.status === 'Aprovado');
            if (approvedRequests.length > 0) {
                const totalDays = approvedRequests.reduce((acc, req) => {
                    const submittedDate = getDateFromRequest(req.submittedDate);
                    const finalApprovalEvent = req.timeline.find(t => t.action === 'Validação da Diretoria de Marketing' && t.status === 'Aprovado'); // Assuming this is the last step
                    const approvalDate = finalApprovalEvent ? getDateFromRequest(finalApprovalEvent.date) : null;
                    if (submittedDate && approvalDate) {
                        return acc + differenceInDays(approvalDate, submittedDate);
                    }
                    return acc;
                }, 0);
                setAvgApprovalTime(Math.round(totalDays / approvedRequests.length));
            }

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
        <div className="space-y-6 pb-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Relatórios e Análises</h1>
                <p className="text-muted-foreground">Análise visual do sistema de controle de mudanças.</p>
            </div>

            {isLoading ? (
                 <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <StatCard Icon={BarChart} title="Volume Total de Solicitações" value={requests.length.toString()} description="Total de solicitações no sistema." />
                        <StatCard Icon={Clock} title="Tempo Médio de Aprovação" value={`${avgApprovalTime} dias`} description="Média para solicitações concluídas." />
                        <StatCard Icon={Type} title="Tipo Mais Comum" value="Permanente" description="Análise de tipo de mudança." />
                    </div>

                    <Card className="col-span-1 md:col-span-2 lg:col-span-3">
                        <CardHeader>
                            <CardTitle>Volume de Solicitações ao Longo do Tempo</CardTitle>
                            <CardDescription>Novas solicitações criadas nos últimos meses.</CardDescription>
                        </CardHeader>
                        <CardContent className="pl-0">
                            <RequestsOverTimeChart requests={requests} />
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Solicitações por Status</CardTitle>
                                <CardDescription>Distribuição do status de todas as solicitações.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[350px] flex items-center justify-center">
                                <RequestsByStatusChart requests={requests} />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Solicitações por Tipo</CardTitle>
                                <CardDescription>Distribuição entre solicitações permanentes e temporárias.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[350px] flex items-center justify-center">
                                <RequestsByTypeChart requests={requests} />
                            </CardContent>
                        </Card>
                    </div>
                    
                    <Card className="col-span-1 md:col-span-2 lg:col-span-3">
                        <CardHeader>
                            <CardTitle>Solicitações por Unidade</CardTitle>
                            <CardDescription>Volume de solicitações originadas em cada unidade.</CardDescription>
                        </CardHeader>
                        <CardContent className="pl-0 h-[300px]">
                            <RequestsByUnitChart requests={requests} units={units} />
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}

    
