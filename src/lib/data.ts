import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

export const users: User[] = [
  { id: 'user-1', name: 'Alice Johnson', email: 'alice@example.com', avatarUrl: 'https://placehold.co/100x100', areaId: 'area-1' },
  { id: 'user-2', name: 'Bob Williams', email: 'bob@example.com', avatarUrl: 'https://placehold.co/100x100', areaId: 'area-2' },
  { id: 'user-3', name: 'Charlie Brown', email: 'charlie@example.com', avatarUrl: 'https://placehold.co/100x100', areaId: 'area-7' },
  { id: 'user-4', name: 'Diana Prince', email: 'diana@example.com', avatarUrl: 'https://placehold.co/100x100', areaId: 'area-8' },
];

export const areas: Area[] = [
  { id: 'area-1', name: 'Engenharia de Processos', type: 'Viabilidade Industrial' },
  { id: 'area-2', name: 'Manufatura', type: 'Viabilidade Industrial' },
  { id: 'area-3', name: 'Segurança do Trabalho', type: 'Viabilidade Industrial' },
  { id: 'area-4', name: 'Logística', type: 'Comitê de Mudanças' },
  { id: 'area-5', name: 'Controle de Qualidade', type: 'Comitê de Mudanças' },
  { id: 'area-6', name: 'TI', type: 'Comitê de Mudanças' },
  { id: 'area-7', name: 'Marketing', type: 'Comitê de Mudanças' },
  { id: 'area-8', name: 'Diretoria', type: 'Comitê de Mudanças' },
];

export const units: string[] = [
    'Alvoar Itapetinga',
    'Alvoar Nossa Senhora da Glória',
    'Alvoar Patrocinio',
    'Alvoar Capela',
    'Alvoar Morada Nova',
    'Alvoar Lagoa da Prata',
];

export const changeRequests: ChangeRequest[] = [
  {
    id: 'CR-001',
    title: 'Novo sistema de ventilação na Linha 2',
    justification: 'Melhorar a qualidade do ar e atender novas normas de segurança.',
    description: 'Instalação de um novo sistema de exaustão e ventilação na Linha de Produção 2. A mudança visa reduzir a temperatura ambiente em 5°C e diminuir a concentração de partículas no ar em 90%.',
    submittedBy: users[0],
    submittedDate: '2023-10-26T10:00:00Z',
    status: 'Em Aprovação',
    workflow: 'Viabilidade Industrial',
    impactedAreaIds: ['area-1', 'area-2', 'area-3'],
    attachments: [{ name: 'Especificacao_Tecnica.pdf', url: '#' }],
    timeline: [
      { id: 'event-1', user: users[0], action: 'Enviou a Solicitação de Mudança', date: '2023-10-26T10:00:00Z' },
      { id: 'event-2', user: users[1], action: 'Aprovou (Manufatura)', date: '2023-10-27T11:00:00Z', comment: "Aprovado. O layout é compatível com a operação atual." },
    ],
    approvals: {
      viability: [
        { areaId: 'area-1', areaName: 'Engenharia de Processos', status: 'Pendente' },
        { areaId: 'area-2', areaName: 'Manufatura', status: 'Aprovado', user: users[1], date: '2023-10-27T11:00:00Z', comment: "Aprovado. O layout é compatível com a operação atual." },
        { areaId: 'area-3', areaName: 'Segurança do Trabalho', status: 'Pendente' },
      ],
      committee: [],
      director: { status: 'Pendente' },
    },
    postImplementationReview: { objectivesMet: 'Pendente' },
    type: 'Permanente',
    unit: 'Alvoar Itapetinga',
    deadline: '2023-11-10T23:59:59Z',
  },
  {
    id: 'CR-002',
    title: 'Mudança de embalagem para produto "Leite Integral"',
    justification: 'Redução de custos com material em 10% e nova identidade visual.',
    description: 'Adotar nova embalagem Tetra Pak para a linha de Leite Integral. A mudança não afeta o produto, mas requer ajustes na máquina empacotadora e atualização de todos os materiais de marketing.',
    submittedBy: users[2],
    submittedDate: '2023-11-01T14:30:00Z',
    status: 'Aprovado',
    workflow: 'Comitê de Mudanças',
    impactedAreaIds: ['area-4', 'area-5', 'area-7'],
    attachments: [{ name: 'Design_Nova_Embalagem.jpg', url: '#' }],
    timeline: [
      { id: 'event-3', user: users[2], action: 'Enviou a Solicitação de Mudança', date: '2023-11-01T14:30:00Z' },
      { id: 'event-4', user: users[3], action: 'Aprovou (Marketing)', date: '2023-11-02T09:00:00Z', comment: "Design alinhado com a nova campanha." },
      { id: 'event-5', user: users[1], action: 'Aprovou (Logística)', date: '2023-11-02T13:00:00Z' },
      { id: 'event-6', user: users[0], action: 'Aprovou (Controle de Qualidade)', date: '2023-11-03T10:00:00Z' },
      { id: 'event-7', user: users[3], action: 'Aprovou (Diretoria)', date: '2023-11-05T17:00:00Z', comment: "Pode seguir em frente." },
    ],
    approvals: {
      viability: [],
      committee: [
        { areaId: 'area-4', areaName: 'Logística', status: 'Aprovado', user: users[1], date: '2023-11-02T13:00:00Z' },
        { areaId: 'area-5', areaName: 'Controle de Qualidade', status: 'Aprovado', user: users[0], date: '2023-11-03T10:00:00Z' },
        { areaId: 'area-7', areaName: 'Marketing', status: 'Aprovado', user: users[3], date: '2023-11-02T09:00:00Z', comment: "Design alinhado com a nova campanha." },
      ],
      director: { status: 'Aprovado', user: users[3], date: '2023-11-05T17:00:00Z', comment: "Pode seguir em frente." },
    },
    postImplementationReview: { objectivesMet: 'Sim', comment: "Redução de custo de 11% alcançada.", user: users[2], date: '2024-01-15T11:00:00Z' },
    type: 'Temporária',
    unit: 'Alvoar Lagoa da Prata',
    deadline: '2023-11-04T23:59:59Z',
  },
  {
    id: 'CR-003',
    title: 'Implementar Autenticação de Dois Fatores (2FA)',
    justification: 'Fortalecer a segurança dos sistemas internos contra acesso não autorizado.',
    description: 'Lançamento do 2FA para todos os aplicativos internos. Isso afetará todos os funcionários e requer uma implementação em fases.',
    submittedBy: users[1],
    submittedDate: '2023-11-08T16:00:00Z',
    status: 'Pendente',
    workflow: 'Comitê de Mudanças',
    impactedAreaIds: ['area-6'],
    attachments: [],
    timeline: [
        { id: 'event-8', user: users[1], action: 'Enviou a Solicitação de Mudança', date: '2023-11-08T16:00:00Z' },
    ],
    approvals: {
      viability: [],
      committee: [
        { areaId: 'area-6', areaName: 'TI', status: 'Pendente' }
      ],
      director: { status: 'Pendente' },
    },
    postImplementationReview: { objectivesMet: 'Pendente' },
    type: 'Permanente',
    unit: 'Alvoar Morada Nova',
  },
];

export const getRequestById = (id: string) => {
  const request = changeRequests.find(req => req.id === id);
  if (!request) return undefined;

  // Garantir que as listas de aprovação estejam preenchidas com base nas áreas impactadas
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
    // As aprovações do comitê só são criadas depois da aprovação da viabilidade.
    const viabilityApproved = request.approvals.viability.every(a => a.status === 'Aprovado');
    if (viabilityApproved) {
        request.approvals.committee = getApprovalsForAreaType('Comitê de Mudanças');
    }
  } else {
    request.approvals.committee = getApprovalsForAreaType('Comitê de Mudanças');
  }

  return request;
};
