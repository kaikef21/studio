import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

// Os dados agora serão gerenciados por um banco de dados.
// Estas listas estão vazias e serão preenchidas dinamicamente.
export let users: User[] = [];

export let areas: Area[] = [
    { id: 'area-1', name: 'Engenharia de Produto', type: 'Viabilidade Industrial' },
    { id: 'area-2', name: 'Manufatura', type: 'Viabilidade Industrial' },
    { id: 'area-3', name: 'Qualidade', type: 'Comitê de Mudanças' },
    { id: 'area-4', name: 'Logística', type: 'Comitê de Mudanças' },
    { id: 'area-5', name: 'Finanças', type: 'Comitê de Mudanças' }
];

export let units: string[] = [
    'Alvoar - Matriz (SP)',
    'Alvoar - Filial (RJ)',
    'Alvoar - Centro de Distribuição (MG)'
];

export let changeRequests: ChangeRequest[] = [];

export const getRequestById = (id: string): ChangeRequest | undefined => {
  const request = changeRequests.find(req => req.id === id);
  if (!request) return undefined;
  
  if (request.status === 'Aguardando Revisão Inicial') {
    return request;
  }

  const impactedAreasDetails = request.impactedAreaIds.map(id => areas.find(a => a.id === id)).filter(Boolean) as Area[];

  const getApprovalsForAreaType = (type: 'Viabilidade Industrial' | 'Comitê de Mudanças') => {
    return impactedAreasDetails
      .filter(area => area.type === type)
      .map(area => {
        const existing = request.approvals[type === 'Viabilidade Industrial' ? 'viability' : 'committee'].find(app => app.areaId === area.id);
        return existing || { areaId: area.id, areaName: area.name, status: 'Pendente' };
      });
  }

  if (request.workflow === 'Viabilidade Industrial') {
    request.approvals.viability = getApprovalsForAreaType('Viabilidade Industrial');
    const viabilityApproved = request.approvals.viability.every(a => a.status === 'Aprovado');
    if (viabilityApproved) {
        request.approvals.committee = getApprovalsForAreaType('Comitê de Mudanças');
    }
  } else {
    request.approvals.committee = getApprovalsForAreaType('Comitê de Mudanças');
  }

  return request;
};