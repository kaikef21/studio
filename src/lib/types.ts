export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  areaId?: string;
};

export type AreaType = 'Viabilidade Industrial' | 'Comitê de Mudanças';

export type Area = {
  id: string;
  name: string;
  type: AreaType;
};

export type ChangeRequestStatus = 'Pendente' | 'Em Aprovação' | 'Aprovado' | 'Rejeitado' ;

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

export type PostImplementationReview = {
  objectivesMet: 'Sim' | 'Não' | 'Pendente';
  comment?: string;
  user?: User;
  date?: string;
}

export type ChangeRequest = {
  id: string;
  title: string;
  justification: string;
  description: string;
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
  postImplementationReview: PostImplementationReview;
  type: 'Permanente' | 'Temporária';
  deadline?: string;
  unit: string;
};
