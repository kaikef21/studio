export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
};

export type Area = {
  id: string;
  name: string;
};

export type ChangeRequestStatus = 'Pendente' | 'Em Análise' | 'Aprovada' | 'Rejeitada' | 'Viabilidade Industrial';

export type RequestEvent = {
  id: string;
  user: User;
  action: string;
  date: string;
  comment?: string;
};

export type ImpactAssessment = {
    id: string;
    area: Area;
    user: User;
    impacts: string;
    mitigation: string;
    deadline: string;
};

export type ChangeRequest = {
  id: string;
  title: string;
  justification: string;
  description: string;
  submittedBy: User;
  submittedDate: string;
  status: ChangeRequestStatus;
  impactedAreas: Area[];
  attachments: { name: string; url: string }[];
  timeline: RequestEvent[];
  assessments: ImpactAssessment[];
  approvals: { user: User, date: string, status: 'Aprovada' | 'Rejeitada' }[];
};
