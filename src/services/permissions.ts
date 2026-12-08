/**
 * Regras de acesso do Trackwise — fonte única no app (o servidor aplica as
 * mesmas regras nas operações do banco; ver dataconnect/connector/*.gql).
 * Fica fora do AuthContext para poder ser testada sem React/Firebase.
 */
export type Role = 'admin' | 'gestor' | 'financeiro' | 'operador';
export type Section = 'finance' | 'fleet';

export const ROLES: Role[] = ['admin', 'gestor', 'financeiro', 'operador'];

/** Seções de dados que aparecem na home. Lista vazia = nenhuma (não "todas"). */
export const ROLE_SECTIONS: Record<Role, Section[]> = {
  admin: ['finance', 'fleet'],
  gestor: ['fleet'],
  financeiro: ['finance'],
  operador: ['finance'],
};

export function canAccess(role: Role | null | undefined, section: Section): boolean {
  if (!role) return false;
  return (ROLE_SECTIONS[role] ?? []).includes(section);
}

/** Ações do app. Cada uma corresponde a uma linha da matriz aprovada. */
export type Capability =
  | 'fleet.view' // ver veículos, viagens, manutenção, documentos
  | 'fleet.edit' // criar/editar veículos, manutenção, documentos, rastreadores
  | 'fleet.delete' // excluir itens da frota
  | 'trip.create' // lançar viagem e abastecimento
  | 'finance.view' // ver caixa e contas
  | 'finance.edit' // lançar no caixa, contas, dar baixa
  | 'finance.delete' // excluir do caixa
  | 'analytics.profit' // rentabilidade por veículo
  | 'analytics.drivers' // avaliação de motoristas
  | 'reports.finance' // PDF financeiro
  | 'reports.fleet' // PDFs operacional e de conformidade
  | 'tracking.map' // mapa e rastreio da frota
  | 'tracking.share' // compartilhar a própria posição (modo motorista)
  | 'ai.assistant' // assistente IA
  | 'team.manage' // convidar, mudar cargo, desativar
  | 'audit.view'; // registro de atividades (quem fez o quê)

const CAPABILITIES: Record<Role, Capability[]> = {
  admin: [
    'fleet.view', 'fleet.edit', 'fleet.delete', 'trip.create',
    'finance.view', 'finance.edit', 'finance.delete',
    'analytics.profit', 'analytics.drivers', 'reports.finance', 'reports.fleet',
    'tracking.map', 'tracking.share', 'ai.assistant', 'team.manage', 'audit.view',
  ],
  gestor: [
    'fleet.view', 'fleet.edit', 'fleet.delete', 'trip.create',
    'analytics.profit', 'analytics.drivers', 'reports.fleet',
    'tracking.map', 'tracking.share', 'ai.assistant', 'team.manage',
  ],
  financeiro: [
    'fleet.view', 'finance.view', 'finance.edit', 'finance.delete',
    'analytics.profit', 'reports.finance', 'ai.assistant',
  ],
  operador: ['trip.create', 'tracking.share', 'ai.assistant', 'finance.view', 'finance.edit'],
};

export function canDo(role: Role | null | undefined, cap: Capability): boolean {
  if (!role) return false;
  return (CAPABILITIES[role] ?? []).includes(cap);
}

// ---------------------------------------------------------------------------
// Sessão: tempo máximo SEM USAR o app antes de pedir login de novo.
// ---------------------------------------------------------------------------
const HOUR = 60 * 60 * 1000;

export const SESSION_LIMIT_MS: Record<Role, number> = {
  admin: 7 * HOUR,
  gestor: 7 * HOUR,
  financeiro: 7 * HOUR,
  operador: 24 * HOUR,
};

/** true se a pessoa ficou mais tempo sem usar o app do que o cargo permite. */
export function sessionExpired(role: Role, lastActiveMs: number | null | undefined, nowMs: number): boolean {
  if (!lastActiveMs || !Number.isFinite(lastActiveMs)) return true; // sem registro = pede login
  return nowMs - lastActiveMs > SESSION_LIMIT_MS[role];
}

export function isRole(v: unknown): v is Role {
  return typeof v === 'string' && (ROLES as string[]).includes(v);
}
