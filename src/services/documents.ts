import { daysUntilDue } from './fleetMetrics';

/**
 * Documentos com vencimento (CRLV, seguro, ANTT, CNH, tacógrafo...).
 * Status por regra a partir da data de vencimento e da data de hoje.
 */

export type DocLike = {
  id?: string;
  scope?: string; // veiculo | motorista | empresa
  type: string;
  label?: string | null;
  number?: string | null;
  dueDate: string; // ISO
  vehiclePlate?: string | null;
  driverName?: string | null;
};

export type DocStatus = 'em-dia' | 'vence-breve' | 'vencido';
export type DocEvaluation = DocLike & { status: DocStatus; daysRemaining: number };

/** Dias até vencer e status (vencido / vence em breve / em dia). */
export function documentStatus(dueDate: string, todayISO: string, leadDays = 30): { status: DocStatus; daysRemaining: number } {
  const daysRemaining = daysUntilDue(dueDate, todayISO);
  const status: DocStatus = daysRemaining < 0 ? 'vencido' : daysRemaining <= leadDays ? 'vence-breve' : 'em-dia';
  return { status, daysRemaining };
}

const RANK: Record<DocStatus, number> = { vencido: 0, 'vence-breve': 1, 'em-dia': 2 };

/** Avalia e ordena por urgência (vencidos primeiro, depois o que vence antes). */
export function rankDocuments(list: DocLike[], todayISO: string, leadDays = 30): DocEvaluation[] {
  return list
    .map((d) => ({ ...d, ...documentStatus(d.dueDate, todayISO, leadDays) }))
    .sort((a, b) => RANK[a.status] - RANK[b.status] || a.daysRemaining - b.daysRemaining);
}

export function documentsSummary(list: DocLike[], todayISO: string, leadDays = 30) {
  let overdue = 0, soon = 0;
  for (const d of list) {
    const { status } = documentStatus(d.dueDate, todayISO, leadDays);
    if (status === 'vencido') overdue += 1;
    else if (status === 'vence-breve') soon += 1;
  }
  return { total: list.length, overdue, soon };
}

export const DOC_TYPES: { type: string; label: string; scope: string }[] = [
  { type: 'crlv', label: 'CRLV / Licenciamento', scope: 'veiculo' },
  { type: 'seguro', label: 'Seguro', scope: 'veiculo' },
  { type: 'tacografo', label: 'Tacógrafo', scope: 'veiculo' },
  { type: 'extintor', label: 'Extintor', scope: 'veiculo' },
  { type: 'antt', label: 'ANTT / RNTRC', scope: 'empresa' },
  { type: 'cnh', label: 'CNH', scope: 'motorista' },
  { type: 'mopp', label: 'MOPP / ADR', scope: 'motorista' },
  { type: 'toxicologico', label: 'Exame toxicológico', scope: 'motorista' },
  { type: 'outro', label: 'Outro', scope: 'empresa' },
];

const LABELS: Record<string, string> = Object.fromEntries(DOC_TYPES.map((d) => [d.type, d.label]));
export const docLabel = (type: string, label?: string | null) => (label && label.trim()) || LABELS[type] || type;
export const scopeOf = (type: string) => DOC_TYPES.find((d) => d.type === type)?.scope ?? 'empresa';
