import { REPORT_CSS, reportDate, shareHtml } from './report';
import { dbListVehicles, dbListMaintenancePlans, dbListMaintenanceOrders, dbListDocuments } from './db';
import { fleetMaintenance, maintenanceLabel, type PlanLike, type OrderLike } from './maintenance';
import { rankDocuments, docLabel } from './documents';

/** Escapa texto digitado pelo usuário antes de entrar no HTML do PDF. */
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmt = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return m ? `${String(d).padStart(2, '0')}/${MONTHS[m - 1]}/${y}` : iso; };

/**
 * Relatório de conformidade da frota: manutenção preventiva + documentos com
 * vencimento, a partir dos dados REAIS do banco. Vencidos primeiro.
 */
export async function exportComplianceReport(): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const [vehicles, plans, orders, docs] = await Promise.all([
    dbListVehicles().catch(() => []),
    dbListMaintenancePlans().catch(() => []),
    dbListMaintenanceOrders(300).catch(() => []),
    dbListDocuments().catch(() => []),
  ]);

  const vehicleKm: Record<string, number | null> = {};
  for (const v of vehicles) vehicleKm[v.id] = v.odometerKm ?? null;
  const planLikes: PlanLike[] = plans.map((p) => ({ id: p.id, vehicleId: p.vehicle?.id ?? null, vehiclePlate: p.vehicle?.plate ?? null, type: p.type, label: p.label, intervalKm: p.intervalKm, intervalDays: p.intervalDays, active: p.active }));
  const orderLikes: OrderLike[] = orders.map((o) => ({ vehicleId: o.vehicle?.id ?? null, type: o.type, date: o.date, odometerKm: o.odometerKm }));
  const maint = fleetMaintenance(planLikes, orderLikes, vehicleKm, today);

  const docRows = rankDocuments(docs.map((d) => ({ id: d.id, type: d.type, label: d.label, dueDate: d.dueDate, vehiclePlate: d.vehicle?.plate ?? null, driverName: d.driver?.name ?? null })), today);

  const overdueM = maint.filter((m) => m.status === 'vencido').length;
  const soonM = maint.filter((m) => m.status === 'proximo').length;
  const overdueD = docRows.filter((d) => d.status === 'vencido').length;
  const soonD = docRows.filter((d) => d.status === 'vence-breve').length;

  const mTag = (s: string) => (s === 'vencido' ? '<span class="tag bad">Vencida</span>' : s === 'proximo' ? '<span class="tag warn">Próxima</span>' : s === 'sem-registro' ? '<span class="tag">Sem registro</span>' : '<span class="tag ok">Em dia</span>');
  const mRows = maint.length
    ? maint.map((m) => {
        const det = m.status === 'sem-registro' ? '—' : [
          m.kmRemaining != null ? (m.kmRemaining >= 0 ? `faltam ${Math.round(m.kmRemaining)} km` : `${Math.abs(Math.round(m.kmRemaining))} km além`) : null,
          m.daysRemaining != null ? (m.daysRemaining >= 0 ? `${m.daysRemaining} dias` : `${Math.abs(m.daysRemaining)} dias atrás`) : null,
        ].filter(Boolean).join(' · ');
        return `<tr><td><strong>${esc(m.plan.vehiclePlate ?? 'Frota')}</strong></td><td>${esc(maintenanceLabel(m.plan.type, m.plan.label))}</td><td>${mTag(m.status)}</td><td class="r">${det || '—'}</td></tr>`;
      }).join('')
    : '<tr><td colspan="4" style="color:#9aa6bf">Nenhum plano de manutenção cadastrado.</td></tr>';

  const dTag = (s: string) => (s === 'vencido' ? '<span class="tag bad">Vencido</span>' : s === 'vence-breve' ? '<span class="tag warn">Vence em breve</span>' : '<span class="tag ok">Em dia</span>');
  const dRows = docRows.length
    ? docRows.map((d) => {
        const alvo = d.vehiclePlate || d.driverName || 'Empresa';
        const quando = d.daysRemaining < 0 ? `venceu há ${Math.abs(d.daysRemaining)} dias` : d.daysRemaining === 0 ? 'vence hoje' : `em ${d.daysRemaining} dias`;
        return `<tr><td><strong>${esc(docLabel(d.type, d.label))}</strong></td><td>${esc(alvo)}</td><td>${dTag(d.status)}</td><td class="r">${fmt(d.dueDate)} · ${quando}</td></tr>`;
      }).join('')
    : '<tr><td colspan="4" style="color:#9aa6bf">Nenhum documento cadastrado.</td></tr>';

  const html = `<!doctype html><html><head><meta charset="utf-8"/><style>${REPORT_CSS}</style></head>
  <body>
    <div class="head">
      <div class="logo">T</div>
      <div><h1>Trackwise — Conformidade da frota</h1><div class="sub">Gerado em ${reportDate()}</div></div>
    </div>

    <div class="kpis">
      <div class="kpi"><div class="l">Manutenções vencidas</div><div class="v">${overdueM}</div></div>
      <div class="kpi"><div class="l">Manutenções próximas</div><div class="v">${soonM}</div></div>
      <div class="kpi"><div class="l">Documentos vencidos</div><div class="v">${overdueD}</div></div>
      <div class="kpi"><div class="l">Documentos a vencer</div><div class="v">${soonD}</div></div>
    </div>

    <h2>Manutenção preventiva</h2>
    <table><thead><tr><th>Veículo</th><th>Item</th><th>Situação</th><th class="r">Prazo</th></tr></thead><tbody>${mRows}</tbody></table>

    <h2>Documentos com vencimento</h2>
    <table><thead><tr><th>Documento</th><th>Vínculo</th><th>Situação</th><th class="r">Vencimento</th></tr></thead><tbody>${dRows}</tbody></table>

    <div class="foot">Trackwise · Gestão de frota &amp; M2M — documento gerado pelo aplicativo</div>
  </body></html>`;

  await shareHtml(html, 'Conformidade da frota · Trackwise');
}
