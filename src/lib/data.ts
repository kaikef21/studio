
import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

export const users: User[] = [
  { id: 'user-5', name: 'Kaique Ferreira', email: 'kaiquepaula@alvoarlacteos.com.br', avatarUrl: 'https://placehold.co/100x100', roles: ['SGI/Admin'], areaId: 'area-sgi-cm', unit: 'Alvoar Itapetinga' },
  { id: 'user-6', name: 'Leandro Ferreira', email: 'leandroferreira@gmail.com', avatarUrl: 'https://placehold.co/100x100', roles: ['Solicitante', 'Avaliador'], areaId: 'area-producao-cm', unit: 'Alvoar Itapetinga' },
  { id: 'user-7', name: 'Vinicius', email: 'vinicius@alvoarlacteos.com.br', avatarUrl: 'https://placehold.co/100x100', roles: ['Diretor'], areaId: 'area-diretoria', unit: 'Alvoar Itapetinga' },
];

export const areas: Area[] = [
  // Viabilidade Industrial
  { id: 'area-pd-produtos-vi', name: 'P&D - Produtos', type: 'Viabilidade Industrial' },
  { id: 'area-pd-embalagens-vi', name: 'P&D - Embalagens', type: 'Viabilidade Industrial' },
  { id: 'area-pd-regulatorios-vi', name: 'P&D - Assuntos Regulatórios', type: 'Viabilidade Industrial' },
  { id: 'area-sif-vi', name: 'SIF - Serviço de Inspeção Federal (MAPA)', type: 'Viabilidade Industrial' },
  { id: 'area-pcp-vi', name: 'PCP', type: 'Viabilidade Industrial' },
  { id: 'area-producao-vi', name: 'Produção', type: 'Viabilidade Industrial' },
  { id: 'area-qualidade-vi', name: 'Controle de Qualidade', type: 'Viabilidade Industrial' },
  { id: 'area-sgi-vi', name: 'SGI - Sistema de Gestão Integrada', type: 'Viabilidade Industrial' },
  { id: 'area-meio-ambiente-vi', name: 'Meio Ambiente', type: 'Viabilidade Industrial' },
  { id: 'area-manutencao-vi', name: 'Manutenção Industrial', type: 'Viabilidade Industrial' },
  { id: 'area-projetos-vi', name: 'Projetos Industriais', type: 'Viabilidade Industrial' },
  { id: 'area-sst-vi', name: 'Saúde e Segurança do Trabalho', type: 'Viabilidade Industrial' },

  // Comitê de Mudanças
  { id: 'area-pd-produtos-cm', name: 'P&D - Produtos', type: 'Comitê de Mudanças' },
  { id: 'area-pd-embalagens-cm', name: 'P&D - Embalagens', type: 'Comitê de Mudanças' },
  { id: 'area-pd-regulatorios-cm', name: 'P&D - Assuntos Regulatórios', type: 'Comitê de Mudanças' },
  { id: 'area-sif-cm', name: 'SIF - Serviço de Inspeção Federal (MAPA)', type: 'Comitê de Mudanças' },
  { id: 'area-pcp-cm', name: 'PCP', type: 'Comitê de Mudanças' },
  { id: 'area-producao-cm', name: 'Produção', type: 'Comitê de Mudanças' },
  { id: 'area-qualidade-cm', name: 'Controle de Qualidade', type: 'Comitê de Mudanças' },
  { id: 'area-sgi-cm', name: 'SGI - Sistema de Gestão Integrada', type: 'Comitê de Mudanças' },
  { id: 'area-meio-ambiente-cm', name: 'Meio Ambiente', type: 'Comitê de Mudanças' },
  { id: 'area-manutencao-cm', name: 'Manutenção Industrial', type: 'Comitê de Mudanças' },
  { id: 'area-projetos-cm', name: 'Projetos Industriais', type: 'Comitê de Mudanças' },
  { id: 'area-sst-cm', name: 'Saúde e Segurança do Trabalho', type: 'Comitê de Mudanças' },
  { id: 'area-marketing-cm', name: 'Marketing', type: 'Comitê de Mudanças' },
  { id: 'area-captacao-cm', name: 'Captação e Fomento', type: 'Comitê de Mudanças' },
  { id: 'area-compras-cm', name: 'Compras', type: 'Comitê de Mudanças' },
  { id: 'area-almoxarifados-cm', name: 'Almoxarifados (Peças, Material de Embalagem e Matéria-prima)', type: 'Comitê de Mudanças' },
  { id: 'area-armazenamento-cm', name: 'Armazenamento Geral (Produto Acabado)', type: 'Comitê de Mudanças' },
  { id: 'area-transporte-cm', name: 'Transporte e Distribuição (Produto Acabado)', type: 'Comitê de Mudanças' },
  { id: 'area-faturamento-cm', name: 'Faturamento', type: 'Comitê de Mudanças' },
  { id: 'area-vendas-cm', name: 'Vendas', type: 'Comitê de Mudanças' },
  { id: 'area-comex-cm', name: 'Comércio Exterior', type: 'Comitê de Mudanças' },
  { id: 'area-ti-cm', name: 'Tecnologia da Informação', type: 'Comitê de Mudanças' },
  { id: 'area-inovacao-cm', name: 'Inovação Digital', type: 'Comitê de Mudanças' },
  { id: 'area-fiscal-cm', name: 'Fiscal e Contábil', type: 'Comitê de Mudanças' },
  { id: 'area-custos-cm', name: 'Custos e Gestão de Resultados', type: 'Comitê de Mudanças' },
  { id: 'area-juridico-cm', name: 'Jurídico', type: 'Comitê de Mudanças' },
  { id: 'area-rh-cm', name: 'Recursos Humanos', type: 'Comitê de Mudanças' },
  { id: 'area-diretoria', name: 'Diretoria', type: 'Comitê de Mudanças' },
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
    submittedBy: users.find(u => u.email === 'leandroferreira@gmail.com')!,
    submittedDate: '2023-10-26T10:00:00Z',
    status: 'Em Aprovação',
    workflow: 'Viabilidade Industrial',
    impactedAreaIds: ['area-projetos-vi', 'area-producao-vi', 'area-sst-vi'],
    attachments: [{ name: 'Especificacao_Tecnica.pdf', url: '#' }],
    timeline: [
      { id: 'event-1', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, action: 'Enviou a Solicitação de Mudança', date: '2023-10-26T10:00:00Z' },
      { id: 'event-admin', user: users.find(u => u.email === 'kaiquepaula@alvoarlacteos.com.br')!, action: 'Aprovou a revisão inicial', date: '2023-10-26T12:00:00Z', comment: 'Fluxo iniciado. Áreas de viabilidade notificadas.'},
      { id: 'event-2', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, action: 'Aprovou (Produção)', date: '2023-10-27T11:00:00Z', comment: "Aprovado. O layout é compatível com a operação atual." },
    ],
    approvals: {
      viability: [
        { areaId: 'area-projetos-vi', areaName: 'Projetos Industriais', status: 'Pendente' },
        { areaId: 'area-producao-vi', areaName: 'Produção', status: 'Aprovado', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, date: '2023-10-27T11:00:00Z', comment: "Aprovado. O layout é compatível com a operação atual." },
        { areaId: 'area-sst-vi', areaName: 'Saúde e Segurança do Trabalho', status: 'Pendente' },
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
    submittedBy: users.find(u => u.email === 'leandroferreira@gmail.com')!,
    submittedDate: '2023-11-01T14:30:00Z',
    status: 'Aprovado',
    workflow: 'Comitê de Mudanças',
    impactedAreaIds: ['area-pd-embalagens-cm', 'area-qualidade-cm', 'area-marketing-cm'],
    attachments: [{ name: 'Design_Nova_Embalagem.jpg', url: '#' }],
    timeline: [
      { id: 'event-3', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, action: 'Enviou a Solicitação de Mudança', date: '2023-11-01T14:30:00Z' },
      { id: 'event-admin2', user: users.find(u => u.email === 'kaiquepaula@alvoarlacteos.com.br')!, action: 'Aprovou a revisão inicial', date: '2023-11-01T15:00:00Z' },
      { id: 'event-4', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, action: 'Aprovou (Marketing)', date: '2023-11-02T09:00:00Z', comment: "Design alinhado com a nova campanha." },
      { id: 'event-5', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, action: 'Aprovou (P&D - Embalagens)', date: '2023-11-02T13:00:00Z' },
      { id: 'event-6', user: users.find(u => u.email === 'kaiquepaula@alvoarlacteos.com.br')!, action: 'Aprovou (Controle de Qualidade)', date: '2023-11-03T10:00:00Z' },
      { id: 'event-7', user: users.find(u => u.email === 'vinicius@alvoarlacteos.com.br')!, action: 'Aprovou (Diretoria)', date: '2023-11-05T17:00:00Z', comment: "Pode seguir em frente." },
    ],
    approvals: {
      viability: [],
      committee: [
        { areaId: 'area-pd-embalagens-cm', areaName: 'P&D - Embalagens', status: 'Aprovado', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, date: '2023-11-02T13:00:00Z' },
        { areaId: 'area-qualidade-cm', areaName: 'Controle de Qualidade', status: 'Aprovado', user: users.find(u => u.email === 'kaiquepaula@alvoarlacteos.com.br')!, date: '2023-11-03T10:00:00Z' },
        { areaId: 'area-marketing-cm', areaName: 'Marketing', status: 'Aprovado', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, date: '2023-11-02T09:00:00Z', comment: "Design alinhado com a nova campanha." },
      ],
      director: { status: 'Aprovado', user: users.find(u => u.email === 'vinicius@alvoarlacteos.com.br')!, date: '2023-11-05T17:00:00Z', comment: "Pode seguir em frente." },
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
    submittedBy: users.find(u => u.email === 'leandroferreira@gmail.com')!,
    submittedDate: '2023-11-08T16:00:00Z',
    status: 'Aguardando Revisão Inicial',
    workflow: 'Comitê de Mudanças',
    impactedAreaIds: ['area-ti-cm'],
    attachments: [],
    timeline: [
        { id: 'event-8', user: users.find(u => u.email === 'leandroferreira@gmail.com')!, action: 'Enviou a Solicitação de Mudança', date: '2023-11-08T16:00:00Z' },
    ],
    approvals: {
      viability: [],
      committee: [
        { areaId: 'area-ti-cm', areaName: 'Tecnologia da Informação', status: 'Pendente' }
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

    