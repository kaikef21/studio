
import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

// Os dados agora serão gerenciados por um banco de dados. 
// Estas listas estão vazias e serão preenchidas dinamicamente.
export let users: User[] = [];

export let areas: Area[] = [];

export let units: string[] = [];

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

    
