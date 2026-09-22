import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { financeKpis, financeCategories, financeTransactions, financeExpenseTotal } from '@/data/finance';

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const today = () => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

function buildHtml(): string {
  const cats = financeCategories
    .map((c) => `<tr><td><span class="dot" style="background:${c.color}"></span>${c.name}</td><td class="r">${c.pct}%</td><td class="r">${brl(c.value)}</td></tr>`)
    .join('');
  const txs = financeTransactions
    .map((t) => `<tr><td>${t.title}</td><td>${t.date}</td><td class="r ${t.positive ? 'pos' : ''}">${t.value}</td></tr>`)
    .join('');

  return `<!doctype html><html><head><meta charset="utf-8"/>
  <style>
    * { box-sizing:border-box; }
    body { font-family:-apple-system,Roboto,'Segoe UI',sans-serif; color:#0B1E3F; margin:0; padding:32px; }
    .head { display:flex; align-items:center; gap:14px; border-bottom:3px solid #3355FF; padding-bottom:16px; }
    .logo { width:46px; height:46px; border-radius:12px; background:linear-gradient(135deg,#3355FF,#0B1E3F); color:#fff; font-weight:800; font-style:italic; font-size:26px; display:flex; align-items:center; justify-content:center; }
    h1 { font-size:20px; margin:0; }
    .sub { color:#6a7793; font-size:12px; margin-top:2px; }
    h2 { font-size:13px; text-transform:uppercase; letter-spacing:1px; color:#6a7793; margin:26px 0 10px; }
    .kpis { display:flex; gap:12px; margin-top:20px; }
    .kpi { flex:1; border:1px solid #e6eaf3; border-radius:12px; padding:12px; }
    .kpi .l { font-size:10px; color:#6a7793; text-transform:uppercase; letter-spacing:.5px; }
    .kpi .v { font-size:18px; font-weight:700; margin-top:4px; }
    table { width:100%; border-collapse:collapse; font-size:12px; }
    th { text-align:left; color:#6a7793; font-size:10px; text-transform:uppercase; letter-spacing:.5px; border-bottom:1px solid #e6eaf3; padding:8px 6px; }
    td { padding:9px 6px; border-bottom:1px solid #f0f3f9; }
    td.r { text-align:right; font-variant-numeric:tabular-nums; }
    td.pos { color:#12b76a; }
    .dot { display:inline-block; width:9px; height:9px; border-radius:3px; margin-right:7px; }
    .foot { margin-top:28px; color:#9aa6bf; font-size:10px; text-align:center; }
  </style></head>
  <body>
    <div class="head">
      <div class="logo">T</div>
      <div><h1>Trackwise — Relatório financeiro</h1><div class="sub">Gerado em ${today()}</div></div>
    </div>

    <div class="kpis">
      <div class="kpi"><div class="l">Saldo (realizado)</div><div class="v">${financeKpis.balance}</div></div>
      <div class="kpi"><div class="l">Entradas pagas</div><div class="v">${financeKpis.revenue}</div></div>
      <div class="kpi"><div class="l">Saídas pagas</div><div class="v">${financeKpis.expense}</div></div>
      <div class="kpi"><div class="l">A pagar (set)</div><div class="v">${financeKpis.toPayMonth}</div></div>
    </div>

    <h2>Despesas por categoria — total ${brl(financeExpenseTotal)}</h2>
    <table><thead><tr><th>Categoria</th><th class="r">%</th><th class="r">Valor</th></tr></thead><tbody>${cats}</tbody></table>

    <h2>Movimentações recentes</h2>
    <table><thead><tr><th>Descrição</th><th>Data</th><th class="r">Valor</th></tr></thead><tbody>${txs}</tbody></table>

    <div class="foot">Trackwise · Gestão de frota &amp; M2M — documento gerado pelo aplicativo</div>
  </body></html>`;
}

/** Gera o PDF do relatório financeiro e abre o compartilhamento. */
export async function exportFinanceReport(): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: buildHtml() });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Relatório Trackwise', UTI: 'com.adobe.pdf' });
  }
}
