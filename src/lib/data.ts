import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

export const users: User[] = [
  { id: 'user-1', name: 'Alice Johnson', email: 'alice@example.com', avatarUrl: 'https://placehold.co/100x100' },
  { id: 'user-2', name: 'Bob Williams', email: 'bob@example.com', avatarUrl: 'https://placehold.co/100x100' },
  { id: 'user-3', name: 'Charlie Brown', email: 'charlie@example.com', avatarUrl: 'https://placehold.co/100x100' },
];

export const areas: Area[] = [
  { id: 'area-1', name: 'Engineering' },
  { id: 'area-2', name: 'Manufacturing' },
  { id: 'area-3', name: 'Quality Assurance' },
  { id: 'area-4', name: 'Supply Chain' },
  { id: 'area-5', name: 'IT' },
];

export const changeRequests: ChangeRequest[] = [
  {
    id: 'CR-001',
    title: 'Update Production Line Software',
    justification: 'To improve efficiency by 15% and reduce errors.',
    description: 'The current software is outdated and lacks features for the new product lines. This update will install version 3.0 of the production software, which includes better tracking and reporting capabilities.',
    submittedBy: users[0],
    submittedDate: '2023-10-26T10:00:00Z',
    status: 'In Review',
    impactedAreas: [areas[0], areas[1], areas[2]],
    attachments: [{ name: 'Tech_Spec_v3.0.pdf', url: '#' }],
    timeline: [
      { id: 'event-1', user: users[0], action: 'Submitted Change Request', date: '2023-10-26T10:00:00Z' },
      { id: 'event-2', user: users[1], action: 'Started Review', date: '2023-10-27T11:00:00Z', comment: "Initial review looks good, checking with manufacturing for compatibility." },
    ],
    assessments: [
        { id: 'asm-1', area: areas[0], user: users[1], impacts: "Requires new server infrastructure.", mitigation: "Allocate budget for new servers.", deadline: "2023-11-15" }
    ],
    approvals: [],
  },
  {
    id: 'CR-002',
    title: 'New Supplier for Raw Material X',
    justification: 'Current supplier increased prices by 20%. New supplier offers better pricing and quality.',
    description: 'Onboarding "Global Materials Inc." as the primary supplier for Raw Material X. This requires updates to our supply chain and quality assurance protocols.',
    submittedBy: users[2],
    submittedDate: '2023-11-01T14:30:00Z',
    status: 'Approved',
    impactedAreas: [areas[3], areas[2]],
    attachments: [{ name: 'Supplier_Contract.pdf', url: '#' }, { name: 'Quality_Report.xlsx', url: '#'}],
    timeline: [
      { id: 'event-3', user: users[2], action: 'Submitted Change Request', date: '2023-11-01T14:30:00Z' },
      { id: 'event-4', user: users[0], action: 'Approved', date: '2023-11-05T09:00:00Z', comment: "Approved. All checks have passed." },
    ],
    assessments: [],
    approvals: [
        { user: users[0], date: '2023-11-05T09:00:00Z', status: 'Approved' }
    ],
  },
  {
    id: 'CR-003',
    title: 'Implement Two-Factor Authentication for Internal Systems',
    justification: 'To enhance security posture against unauthorized access.',
    description: 'Rollout of 2FA for all internal-facing applications. This will affect all employees and requires a phased implementation.',
    submittedBy: users[1],
    submittedDate: '2023-11-08T16:00:00Z',
    status: 'Pending',
    impactedAreas: [areas[4]],
    attachments: [],
    timeline: [
        { id: 'event-5', user: users[1], action: 'Submitted Change Request', date: '2023-11-08T16:00:00Z' },
    ],
    assessments: [],
    approvals: [],
  },
  {
    id: 'CR-004',
    title: 'Factory Floor Layout Reorganization',
    justification: 'To improve workflow and safety in the main assembly area.',
    description: 'This change involves moving heavy machinery and requires a temporary shutdown of the assembly line. It falls under a category that requires an industrial viability study.',
    submittedBy: users[0],
    submittedDate: '2023-11-10T09:00:00Z',
    status: 'Industrial Viability',
    impactedAreas: [areas[1], areas[0]],
    attachments: [{ name: 'Proposed_Layout.dwg', url: '#' }],
    timeline: [
        { id: 'event-6', user: users[0], action: 'Submitted Change Request', date: '2023-11-10T09:00:00Z' },
    ],
    assessments: [],
    approvals: [],
  }
];

export const getRequestById = (id: string) => changeRequests.find(req => req.id === id);
