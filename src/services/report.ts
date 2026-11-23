import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { operational, maintenance } from '@/data/mock';
import {
  balanceUntil, categoryBreakdown, dayLabel, monthLabel, monthOf, payablesSummary, plateFromNote, summarizeMonth,
  type CashPayable, type CashTx,
} from './cash';
import { drivers as mockDrivers, ratingOf, ratingLabel, fleetScore } from '@/data/drivers';
import { dbEnabled, dbListDrivers, dbListTrips, dbListVehicles, dbListMaintenanceOrders } from './db';
import { logEvent } from './audit';

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const nf = (v: number) => v.toLocaleString('pt-BR');
export const reportDate = () => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
const today = reportDate;

/** Estilos compartilhados pelos relatórios (mantém identidade visual do PDF). */
export const REPORT_CSS = `
    * { box-sizing:border-box; }
    body { font-family:-apple-system,Roboto,'Segoe UI',sans-serif; color:#0B1E3F; margin:0; padding:32px; }
    .head { display:flex; align-items:center; gap:14px; border-bottom:3px solid #3355FF; padding-bottom:16px; }
    .logo { width:46px; height:46px; border-radius:12px; background:linear-gradient(135deg,#3355FF,#0B1E3F); color:#fff; font-weight:800; font-style:italic; font-size:26px; display:flex; align-items:center; justify-content:center; }
    h1 { font-size:20px; margin:0; }
    .sub { color:#6a7793; font-size:12px; margin-top:2px; }
    h2 { font-size:13px; text-transform:uppercase; letter-spacing:1px; color:#6a7793; margin:26px 0 10px; }
    .kpis { display:flex; flex-wrap:wrap; gap:12px; margin-top:20px; }
    .kpi { flex:1 1 30%; min-width:150px; border:1px solid #e6eaf3; border-radius:12px; padding:12px; }
    .kpi .l { font-size:10px; color:#6a7793; text-transform:uppercase; letter-spacing:.5px; }
    .kpi .v { font-size:18px; font-weight:700; margin-top:4px; }
    .kpi .t { font-size:10px; margin-top:4px; }
    .up { color:#12b76a; } .down { color:#f04438; }
    table { width:100%; border-collapse:collapse; font-size:12px; }
    th { text-align:left; color:#6a7793; font-size:10px; text-transform:uppercase; letter-spacing:.5px; border-bottom:1px solid #e6eaf3; padding:8px 6px; }
    td { padding:9px 6px; border-bottom:1px solid #f0f3f9; }
    td.r { text-align:right; font-variant-numeric:tabular-nums; }
    td.pos { color:#12b76a; }
    .dot { display:inline-block; width:9px; height:9px; border-radius:3px; margin-right:7px; }
    .tag { display:inline-block; padding:2px 8px; border-radius:20px; font-size:10px; font-weight:700; }
    .tag.ok { background:#E4F7EE; color:#0f8a50; }
    .tag.warn { background:#FFF3DC; color:#9a6a00; }
    .tag.bad { background:#FDECEB; color:#c0362b; }
    .foot { margin-top:28px; color:#9aa6bf; font-size:10px; text-align:center; }`;

/** Gera o PDF a partir do HTML e abre o compartilhamento nativo. */
export async function shareHtml(html: string, dialogTitle: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html });
  logEvent('report.export', dialogTitle);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle, UTI: 'com.adobe.pdf' });
  }
}

/** Escapa texto digitado pelo usuário antes de pôr no HTML do PDF. */
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

export type FinanceReportInput = {
  ym: string; // mês do relatório (AAAA-MM)
  txs: CashTx[];
  payables: CashPayable[];
  today: string; // AAAA-MM-DD
  companyName?: string;
};

function buildFinanceHtml({ ym, txs, payables, today: todayIso, companyName }: FinanceReportInput): string {
  const s = summarizeMonth(txs, ym);
  const balance = balanceUntil(txs, ym);
  const p = payablesSummary(payables, todayIso);
  const cats = categoryBreakdown(txs, ym)
    .map((c) => `<tr><td><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</td><td class="r">${c.pct}%</td><td class="r">${brl(c.value)}</td></tr>`)
    .join('') || '<tr><td colspan="3">Nenhuma saída no mês.</td></tr>';
  const rows = txs
    .filter((t) => monthOf(t.date) === ym)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((t) => {
      const plate = plateFromNote(t.note);
      return `<tr><td>${dayLabel(t.date)}</td><td>${esc(t.category)}${plate ? ` · ${esc(plate)}` : ''}</td><td class="r ${t.kind === 'receita' ? 'pos' : ''}">${t.kind === 'receita' ? '+' : '−'} ${brl(t.amount)}</td></tr>`;
    })
    .join('') || '<tr><td colspan="3">Nenhuma movimentação no mês.</td></tr>';

  return `<!doctype html><html><head><meta charset="utf-8"/>
  <style>${REPORT_CSS}</style></head>
  <body>
    <div class="head">
      <div class="logo">T</div>
      <div><h1>Relatório do caixa — ${monthLabel(ym)}</h1><div class="sub">${companyName ? `${esc(companyName)} · ` : ''}Gerado em ${today()}</div></div>
    </div>

    <div class="kpis">
      <div class="kpi"><div class="l">Entradas do mês</div><div class="v up">${brl(s.inc)}</div></div>
      <div class="kpi"><div class="l">Saídas do mês</div><div class="v down">${brl(s.exp)}</div></div>
      <div class="kpi"><div class="l">Resultado do mês</div><div class="v ${s.result >= 0 ? 'up' : 'down'}">${brl(s.result)}</div><div class="t">margem ${s.margin.toFixed(0)}%</div></div>
      <div class="kpi"><div class="l">Saldo acumulado</div><div class="v">${brl(balance)}</div></div>
      <div class="kpi"><div class="l">A pagar em aberto</div><div class="v">${brl(p.toPay)}</div>${p.overdueCount ? `<div class="t down">${p.overdueCount} vencida(s) · ${brl(p.overdueAmount)}</div>` : ''}</div>
      <div class="kpi"><div class="l">A receber em aberto</div><div class="v">${brl(p.toReceive)}</div></div>
    </div>

    <h2>Para onde foi o dinheiro — total ${brl(s.exp)}</h2>
    <table><thead><tr><th>Categoria</th><th class="r">%</th><th class="r">Valor</th></tr></thead><tbody>${cats}</tbody></table>

    <h2>Movimentações do mês (${s.count})</h2>
    <table><thead><tr><th>Data</th><th>Descrição</th><th class="r">Valor</th></tr></thead><tbody>${rows}</tbody></table>

    <div class="foot">Trackwise · Gestão de frota &amp; M2M — documento gerado pelo aplicativo</div>
  </body></html>`;
}

/** Gera o PDF do caixa do mês (dados reais) e abre o compartilhamento. */
export async function exportFinanceReport(input: FinanceReportInput): Promise<void> {
  await shareHtml(buildFinanceHtml(input), `Caixa ${monthLabel(input.ym)} · Trackwise`);
}

/** Monta o HTML do relatório operacional (frota, motoristas, km e manutenções). */
function buildDemoOperationHtml(): string {
  const ranked = [...mockDrivers].sort((a, b) => b.score - a.score);

  const kpis = operational.cards
    .map((k) => `<div class="kpi"><div class="l">${k.label}</div><div class="v">${k.value}</div><div class="t ${k.up ? 'up' : 'down'}">${k.trend}</div></div>`)
    .join('');

  const ratingClass = (s: number) => (s >= 85 ? 'ok' : s >= 70 ? 'warn' : 'bad');
  const rows = ranked
    .map((d, i) => `<tr>
      <td class="r">${i + 1}</td>
      <td><strong>${esc(d.name)}</strong></td>
      <td>${esc(d.vehicle)}</td>
      <td class="r">${d.trips}</td>
      <td class="r">${d.kmMonth} km</td>
      <td class="r"><span class="tag ${ratingClass(d.score)}">${d.score} · ${ratingLabel[ratingOf(d.score)]}</span></td>
    </tr>`)
    .join('');

  const km = operational.kmPerDay.labels
    .map((l, i) => `<tr><td>${l}</td><td class="r">${nf(operational.kmPerDay.values[i])} km</td></tr>`)
    .join('');
  const kmTotal = operational.kmPerDay.values.reduce((a, b) => a + b, 0);

  const mnt = maintenance
    .map((m) => {
      const overdue = m.status === 'vencida';
      return `<tr>
        <td><strong>${esc(m.vehicle)}</strong></td>
        <td>${esc(m.service)}</td>
        <td><span class="tag ${overdue ? 'bad' : 'warn'}">${overdue ? 'Vencida' : 'Prevista'}</span></td>
        <td class="r">${esc(m.when)}</td>
      </tr>`;
    })
    .join('');

  return `<!doctype html><html><head><meta charset="utf-8"/>
  <style>${REPORT_CSS}</style></head>
  <body>
    <div class="head">
      <div class="logo">T</div>
      <div><h1>Trackwise — Relatório operacional (demonstração)</h1><div class="sub">Gerado em ${today()} · nota média da frota ${fleetScore}/100</div></div>
    </div>

    <div class="kpis">${kpis}</div>

    <h2>Desempenho dos motoristas</h2>
    <table><thead><tr><th class="r">#</th><th>Motorista</th><th>Veículo</th><th class="r">Viagens</th><th class="r">Km (mês)</th><th class="r">Nota</th></tr></thead><tbody>${rows}</tbody></table>

    <h2>Km rodados por dia — total da semana ${nf(kmTotal)} km</h2>
    <table><thead><tr><th>Dia</th><th class="r">Quilometragem</th></tr></thead><tbody>${km}</tbody></table>

    <h2>Manutenções próximas</h2>
    <table><thead><tr><th>Veículo</th><th>Serviço</th><th>Situação</th><th class="r">Quando</th></tr></thead><tbody>${mnt}</tbody></table>

    <div class="foot">Trackwise · Gestão de frota &amp; M2M — documento gerado pelo aplicativo (dados de demonstração)</div>
  </body></html>`;
}

async function buildRealOperationHtml(): Promise<string> {
  const [drvs, trips, vehs, maint] = await Promise.all([
    dbEnabled ? dbListDrivers() : Promise.resolve([]),
    dbEnabled ? dbListTrips(500) : Promise.resolve([]),
    dbEnabled ? dbListVehicles() : Promise.resolve([]),
    dbEnabled ? dbListMaintenanceOrders(50) : Promise.resolve([]),
  ]);

  const ratingClass = (s: number) => (s >= 85 ? 'ok' : s >= 70 ? 'warn' : 'bad');
  const ranked = drvs
    .map((d) => ({
      name: d.name,
      vehicle: d.vehicle?.plate ?? '—',
      score: d.score ?? 0,
      trips: trips.filter((t) => t.driver?.name === d.name).length,
    }))
    .sort((a, b) => b.score - a.score);

  const avgScore = ranked.length > 0 ? Math.round(ranked.reduce((s, d) => s + d.score, 0) / ranked.length) : 0;

  const kpis = `
    <div class="kpi"><div class="l">Veículos</div><div class="v">${vehs.length}</div></div>
    <div class="kpi"><div class="l">Motoristas</div><div class="v">${drvs.length}</div></div>
    <div class="kpi"><div class="l">Viagens</div><div class="v">${trips.length}</div></div>
    <div class="kpi"><div class="l">Manutenções</div><div class="v">${maint.length}</div></div>`;

  const rows = ranked.length > 0
    ? ranked.map((d, i) => `<tr>
        <td class="r">${i + 1}</td>
        <td><strong>${esc(d.name)}</strong></td>
        <td>${esc(d.vehicle)}</td>
        <td class="r">${d.trips}</td>
        <td class="r"><span class="tag ${ratingClass(d.score)}">${d.score} · ${ratingLabel[ratingOf(d.score)]}</span></td>
      </tr>`).join('')
    : '<tr><td colspan="5">Nenhum motorista cadastrado.</td></tr>';

  const mntRows = maint.length > 0
    ? maint.map((m) => `<tr>
        <td><strong>${esc(m.vehicle?.plate ?? '—')}</strong></td>
        <td>${esc(m.type)}</td>
        <td class="r">${m.date ? new Date(m.date).toLocaleDateString('pt-BR') : '—'}</td>
      </tr>`).join('')
    : '<tr><td colspan="3">Nenhuma manutenção registrada.</td></tr>';

  return `<!doctype html><html><head><meta charset="utf-8"/>
  <style>${REPORT_CSS}</style></head>
  <body>
    <div class="head">
      <div class="logo">T</div>
      <div><h1>Trackwise — Relatório operacional</h1><div class="sub">Gerado em ${today()} · nota média da frota ${avgScore}/100</div></div>
    </div>

    <div class="kpis">${kpis}</div>

    <h2>Desempenho dos motoristas</h2>
    <table><thead><tr><th class="r">#</th><th>Motorista</th><th>Veículo</th><th class="r">Viagens</th><th class="r">Nota</th></tr></thead><tbody>${rows}</tbody></table>

    <h2>Manutenções</h2>
    <table><thead><tr><th>Veículo</th><th>Tipo</th><th class="r">Data</th></tr></thead><tbody>${mntRows}</tbody></table>

    <div class="foot">Trackwise · Gestão de frota &amp; M2M — documento gerado pelo aplicativo</div>
  </body></html>`;
}

/** Gera o PDF do relatório operacional e abre o compartilhamento. */
export async function exportOperationReport(demoMode = true): Promise<void> {
  const html = demoMode ? buildDemoOperationHtml() : await buildRealOperationHtml();
  await shareHtml(html, 'Relatório operacional · Trackwise');
}
