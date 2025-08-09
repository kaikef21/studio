
import type { Timestamp } from "firebase/firestore";

export type UserRole = 'SGI/Admin' | 'Diretor' | 'Solicitante';

export type UserActivity = {
    activity: string;
    timestamp: string; // ISO 8601 string
    ip?: string; // Optional IP address
}

export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  areaId?: string;
  unit?: string;
  roles: UserRole[];
  phone?: string;
  jobTitle?: string;
  createdAt?: string; // ISO 8601 string for creation date
  activityHistory?: UserActivity[];
};

export type AreaType = 'Viabilidade Industrial' | 'Comitê de Mudanças';

export type Area = {
  id:string;
  name: string;
  type: AreaType;
};

export type Unit = {
    id: string;
    name: string;
    acronym: string;
}

export type ChangeRequestStatus = 'Aguardando Revisão' | 'Em andamento' | 'Aprovado' | 'Rejeitado' ;

export type ApprovalStatus = 'Pendente' | 'Aprovado' | 'Rejeitado';

export type RequestEvent = {
  userId: string;
  user: { // Embed user info for easy display
    name: string;
    avatarUrl: string;
  },
  action: string;
  date: string; // ISO 8601 string
  comment?: string;
  status?: ApprovalStatus;
};


export type AreaApproval = {
  areaId: string;
  areaName: string;
  status: ApprovalStatus;
  userId?: string;
  user?: {
    name: string;
    avatarUrl: string;
  },
  date?: string;
  comment?: string;
};

export const DIRECTORATES = [
    'Diretoria Industrial',
    'Diretoria de Vendas e Comércio Exterior',
    'Diretoria de Logística',
    'Diretoria de Marketing'
] as const;

export type DirectorateName = typeof DIRECTORATES[number];

export type DirectorApproval = {
  directorateName: DirectorateName;
  status: ApprovalStatus;
  userId?: string;
  user?: {
    name: string;
    avatarUrl: string;
  },
  date?: string;
  comment?: string;
}

export type ChangeRequestDescription = {
  currentSituation: string;
  proposedChange: string;
  objective: string;
}

export type RequestComment = {
    id: string;
    userId: string;
    user: {
        name: string;
        avatarUrl: string;
    };
    message: string;
    date: string; // ISO 8601 string
};

export type ChangeRequest = {
  id: string;
  title: string;
  requestCode?: string;
  justification: string;
  description: ChangeRequestDescription;
  submittedById: string;
  submittedDate: Timestamp | string;
  status: ChangeRequestStatus;
  workflow: AreaType;
  impactedAreaIds: string[];
  timeline: RequestEvent[];
  approvals: {
    viability: AreaApproval[];
    committee: AreaApproval[];
    directors: DirectorApproval[];
  };
  comments?: RequestComment[];
  type: 'Permanente' | 'Temporária';
  deadline?: string;
  unit: string;
};
    
