
export type UserRole = 'SGI/Admin' | 'Diretor' | 'Avaliador' | 'Solicitante';

export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  areaId?: string;
  unit?: string; // Sede do usuário
  roles: UserRole[];
};

export type AreaType = 'Viabilidade Industrial' | 'Comitê de Mudanças';

export type Area = {
  id: string;
  name: string;
  type: AreaType;
};

export type ChangeRequestStatus = 'Aguardando Revisão Inicial' | 'Em Aprovação' | 'Aprovado' | 'Rejeitado' ;

export type RequestEvent = {
  id: string;
  user: User;
  action: string;
  date: string;
  comment?: string;
};

export type ApprovalStatus = 'Pendente' | 'Aprovado' | 'Rejeitado';

export type AreaApproval = {
  areaId: string;
  areaName: string;
  status: ApprovalStatus;
  user?: User;
  date?: string;
  comment?: string;
};

export type DirectorApproval = {
  status: ApprovalStatus;
  user?: User;
  date?: string;
  comment?: string;
}

export type ChangeRequestDescription = {
  currentSituation: string;
  proposedChange: string;
  objective: string;
}

export type ChangeRequest = {
  id: string;
  title: string;
  justification: string;
  description: ChangeRequestDescription;
  submittedBy: User;
  submittedDate: string;
  status: ChangeRequestStatus;
  workflow: AreaType;
  impactedAreaIds: string[];
  attachments: { name: string; url: string }[];
  timeline: RequestEvent[];
  approvals: {
    viability: AreaApproval[];
    committee: AreaApproval[];
    director: DirectorApproval;
  };
  type: 'Permanente' | 'Temporária';
  deadline?: string;
  unit: string;
};
