import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

export const users: User[] = [
  { id: 'user-1', name: 'Alice Johnson', email: 'alice@example.com', avatarUrl: 'https://placehold.co/100x100' },
  { id: 'user-2', name: 'Bob Williams', email: 'bob@example.com', avatarUrl: 'https://placehold.co/100x100' },
  { id: 'user-3', name: 'Charlie Brown', email: 'charlie@example.com', avatarUrl: 'https://placehold.co/100x100' },
];

export const areas: Area[] = [
  { id: 'area-1', name: 'Engenharia' },
  { id: 'area-2', name: 'Manufatura' },
  { id: 'area-3', name: 'Garantia de Qualidade' },
  { id: 'area-4', name: 'Cadeia de Suprimentos' },
  { id: 'area-5', name: 'TI' },
];

export const changeRequests: ChangeRequest[] = [
  {
    id: 'CR-001',
    title: 'Atualizar Software da Linha de Produção',
    justification: 'Para melhorar a eficiência em 15% e reduzir erros.',
    description: 'O software atual está desatualizado e não possui recursos para as novas linhas de produtos. Esta atualização instalará a versão 3.0 do software de produção, que inclui melhores capacidades de rastreamento e relatórios.',
    submittedBy: users[0],
    submittedDate: '2023-10-26T10:00:00Z',
    status: 'Em Análise',
    impactedAreas: [areas[0], areas[1], areas[2]],
    attachments: [{ name: 'Especificacao_Tecnica_v3.0.pdf', url: '#' }],
    timeline: [
      { id: 'event-1', user: users[0], action: 'Enviou Solicitação de Mudança', date: '2023-10-26T10:00:00Z' },
      { id: 'event-2', user: users[1], action: 'Iniciou Análise', date: '2023-10-27T11:00:00Z', comment: "A análise inicial parece boa, verificando a compatibilidade com a manufatura." },
    ],
    assessments: [
        { id: 'asm-1', area: areas[0], user: users[1], impacts: "Requer nova infraestrutura de servidor.", mitigation: "Alocar orçamento para novos servidores.", deadline: "2023-11-15" }
    ],
    approvals: [],
  },
  {
    id: 'CR-002',
    title: 'Novo Fornecedor para Matéria-Prima X',
    justification: 'O fornecedor atual aumentou os preços em 20%. O novo fornecedor oferece melhores preços e qualidade.',
    description: 'Integração da "Global Materials Inc." como fornecedor principal da Matéria-Prima X. Isso requer atualizações em nossos protocolos de cadeia de suprimentos e garantia de qualidade.',
    submittedBy: users[2],
    submittedDate: '2023-11-01T14:30:00Z',
    status: 'Aprovada',
    impactedAreas: [areas[3], areas[2]],
    attachments: [{ name: 'Contrato_Fornecedor.pdf', url: '#' }, { name: 'Relatorio_Qualidade.xlsx', url: '#'}],
    timeline: [
      { id: 'event-3', user: users[2], action: 'Enviou Solicitação de Mudança', date: '2023-11-01T14:30:00Z' },
      { id: 'event-4', user: users[0], action: 'Aprovou', date: '2023-11-05T09:00:00Z', comment: "Aprovado. Todas as verificações passaram." },
    ],
    assessments: [],
    approvals: [
        { user: users[0], date: '2023-11-05T09:00:00Z', status: 'Aprovada' }
    ],
  },
  {
    id: 'CR-003',
    title: 'Implementar Autenticação de Dois Fatores para Sistemas Internos',
    justification: 'Melhorar a postura de segurança contra acessos não autorizados.',
    description: 'Implementação de 2FA para todas as aplicações internas. Isso afetará todos os funcionários e requer uma implementação em fases.',
    submittedBy: users[1],
    submittedDate: '2023-11-08T16:00:00Z',
    status: 'Pendente',
    impactedAreas: [areas[4]],
    attachments: [],
    timeline: [
        { id: 'event-5', user: users[1], action: 'Enviou Solicitação de Mudança', date: '2023-11-08T16:00:00Z' },
    ],
    assessments: [],
    approvals: [],
  },
  {
    id: 'CR-004',
    title: 'Reorganização do Layout da Fábrica',
    justification: 'Melhorar o fluxo de trabalho e a segurança na área principal de montagem.',
    description: 'Esta mudança envolve a movimentação de máquinas pesadas e requer uma parada temporária da linha de montagem. Ela se enquadra em uma categoria que necessita de um estudo de viabilidade industrial.',
    submittedBy: users[0],
    submittedDate: '2023-11-10T09:00:00Z',
    status: 'Viabilidade Industrial',
    impactedAreas: [areas[1], areas[0]],
    attachments: [{ name: 'Layout_Proposto.dwg', url: '#' }],
    timeline: [
        { id: 'event-6', user: users[0], action: 'Enviou Solicitação de Mudança', date: '2023-11-10T09:00:00Z' },
    ],
    assessments: [],
    approvals: [],
  }
];

export const getRequestById = (id: string) => changeRequests.find(req => req.id === id);
