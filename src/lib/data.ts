
import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

export const users: User[] = [
  { id: 'user-1', name: 'Alice Johnson', email: 'alice@example.com', avatarUrl: 'https://placehold.co/100x100', areaId: 'area-1', role: 'user' },
  { id: 'user-2', name: 'Bob Williams', email: 'bob@example.com', avatarUrl: 'https://placehold.co/100x100', areaId: 'area-2', role: 'user' },
  { id: 'user-3', name: 'Charlie Brown', email: 'charlie@example.com', avatarUrl: 'https://placehold.co/100x100', areaId: 'area-7', role: 'user' },
  { id: 'user-4', name: 'Diana Prince (Admin)', email: 'diana@example.com', avatarUrl: 'https://placehold.co/100x100', role: 'admin' },
  { id: 'user-5', name: 'Kaique Paula', email: 'kaiquepaula@alvoarlacteos.com.br', avatarUrl: 'https://placehold.co/100x100', role: 'admin' },
  { id: 'user-6', name: 'Leandro Ferreira', email: 'leandroferreira@gmail.com', avatarUrl: 'https://placehold.co/100x100', role: 'user' },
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
    id: 'CM-001',
    title: 'Novo sistema de ventilação na Linha 2',
    justification: 'Melhorar a qualidade do ar e atender novas normas de segurança.',
    description: {
      currentSituation: 'O sistema de ventilação atual é antigo e não atende aos novos requisitos de segurança e qualidade do ar, resultando em altas temperaturas e concentração de partículas.',
      proposedChange: 'Instalação de um novo sistema de exaustão e ventilação, com filtros de alta eficiência e maior capacidade de vazão.',
      objective: 'Reduzir a temperatura ambiente em 5°C, diminuir a concentração de partículas no ar em 90% e cumprir a norma NR-15.',
    },
    submittedBy: users[0],
    submittedDate: '2023-10-26T10:00:00Z',
    status: 'Em Aprovação',
    workflow: 'Viabilidade Industrial',
    impactedAreaIds: ['area-1', 'area-2', 'area-3'],
    attachments: [{ name: 'Especificacao_Tecnica.pdf', url: '#' }],
    timeline: [
      { id: 'event-1', user: users[0], action: 'Enviou a Solicitação de Mudança', date: '2023-10-26T10:00:00Z' },
      { id: 'event-admin', user: users.find(u => u.id === 'user-4')!, action: 'Aprovou a revisão inicial', date: '2023-10-26T12:00:00Z', comment: 'Fluxo iniciado. Áreas de viabilidade notificadas.'},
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
    type: 'Permanente',
    unit: 'Alvoar Itapetinga',
    deadline: '2023-11-10T23:59:59Z',
  },
  {
    id: 'CM-002',
    title: 'Mudança de embalagem para produto "Leite Integral"',
    justification: 'Redução de custos com material em 10% e nova identidade visual.',
    description: {
        currentSituation: 'A embalagem atual utiliza um material com custo elevado e design desatualizado em comparação com a concorrência.',
        proposedChange: 'Adotar nova embalagem Tetra Pak, mais leve e com design moderno. A mudança requer ajustes na máquina empacotadora e atualização de todos os materiais de marketing.',
        objective: 'Reduzir o custo do material da embalagem em 10% por unidade e aumentar o apelo visual do produto no ponto de venda.'
    },
    submittedBy: users[2],
    submittedDate: '2023-11-01T14:30:00Z',
    status: 'Aprovado',
    workflow: 'Comitê de Mudanças',
    impactedAreaIds: ['area-4', 'area-5', 'area-7'],
    attachments: [{ name: 'Design_Nova_Embalagem.jpg', url: '#' }],
    timeline: [
      { id: 'event-3', user: users[2], action: 'Enviou a Solicitação de Mudança', date: '2023-11-01T14:30:00Z' },
      { id: 'event-admin2', user: users.find(u => u.id === 'user-4')!, action: 'Aprovou a revisão inicial', date: '2023-11-01T15:00:00Z' },
      { id: 'event-4', user: users[3], action: 'Aprovou (Marketing)', date: '2023-11-02T09:00:00Z', comment: "Design alinhado com a nova campanha." },
      { id: 'event-5', user: users[1], action: 'Aprovou (Logística)', date: '2023-11-02T13:00:00Z' },
      { id: 'event-6', user: users[0], action: 'Aprovou (Controle de Qualidade)', date: '2023-11-03T10:00:00Z' },
      { id: 'event-7', user: users.find(u => u.id === 'user-4')!, action: 'Aprovou (Diretoria)', date: '2023-11-05T17:00:00Z', comment: "Pode seguir em frente." },
    ],
    approvals: {
      viability: [],
      committee: [
        { areaId: 'area-4', areaName: 'Logística', status: 'Aprovado', user: users[1], date: '2023-11-02T13:00:00Z' },
        { areaId: 'area-5', areaName: 'Controle de Qualidade', status: 'Aprovado', user: users[0], date: '2023-11-03T10:00:00Z' },
        { areaId: 'area-7', areaName: 'Marketing', status: 'Aprovado', user: users[3], date: '2023-11-02T09:00:00Z', comment: "Design alinhado com a nova campanha." },
      ],
      director: { status: 'Aprovado', user: users.find(u => u.id === 'user-8') || users[3], date: '2023-11-05T17:00:00Z', comment: "Pode seguir em frente." },
    },
    type: 'Temporária',
    unit: 'Alvoar Lagoa da Prata',
    deadline: '2023-11-04T23:59:59Z',
  },
  {
    id: 'CM-003',
    title: 'Implementar Autenticação de Dois Fatores (2FA)',
    justification: 'Fortalecer a segurança dos sistemas internos contra acesso não autorizado.',
    description: {
        currentSituation: 'O acesso aos sistemas internos é feito apenas com usuário e senha, o que representa um risco de segurança.',
        proposedChange: 'Implementar a obrigatoriedade de um segundo fator de autenticação (via aplicativo ou SMS) para todos os logins em sistemas internos.',
        objective: 'Aumentar a segurança das contas de usuário e proteger dados sensíveis da empresa contra acessos indevidos.'
    },
    submittedBy: users[1],
    submittedDate: '2023-11-08T16:00:00Z',
    status: 'Aguardando Revisão Inicial',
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
    type: 'Permanente',
    unit: 'Alvoar Morada Nova',
  },
];

export const getRequestById = (id: string): ChangeRequest | undefined => {
  const request = changeRequests.find(req => req.id === id);
  if (!request) return undefined;
  
  if (request.status === 'Aguardando Revisão Inicial') {
    return request;
  }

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
