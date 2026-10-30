/**
 * DADOS DE DEMONSTRAÇÃO — só para os logins de teste (modo demonstração).
 *
 * Uma transportadora fictícia com 5 caminhões e 5 motoristas: 6 meses de caixa,
 * contas a pagar/receber, viagens com abastecimento, posições e documentos.
 * Tudo é gerado em memória, relativo à data de hoje, e NUNCA vai para o banco.
 * O gerador é determinístico (mesma semente = mesmos números a cada abertura).
 */
// Caminhos relativos (não "@/") para o arquivo rodar também nos testes do Jest.
import { addDaysIso, addMonths, isoDate, monthOf, type CashPayable, type CashTx } from '../services/cash';
import type { DriverDocStatus } from '../services/driverScore';

export type DemoTrip = {
  id: string;
  date: string;
  origin: string;
  destination: string;
  distanceKm: number;
  freightValue: number;
  tollCost: number;
  otherCost: number;
  status: string;
  driver: { name: string };
  vehicle: { plate: string };
  fuelEntries_on_trip: { totalCost: number; liters: number }[];
};

export type DemoVehicle = { id: string; plate: string; model: string; status: 'on' | 'off' | 'mn'; deviceId: string | null };
export type DemoPosition = { id: string; lastSeenAt: string | null; lastSpeedKmh: number | null };

export type DemoData = {
  txs: CashTx[];
  payables: CashPayable[];
  trips: DemoTrip[];
  vehicles: DemoVehicle[];
  positions: DemoPosition[];
  documents: Record<string, DriverDocStatus>;
};

/** PRNG pequeno e determinístico (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VEHICLES: DemoVehicle[] = [
  { id: 'demo-v1', plate: 'RTK-2F19', model: 'Scania R450', status: 'on', deviceId: '358899051234561' },
  { id: 'demo-v2', plate: 'SFX-8A21', model: 'Volvo FH 540', status: 'on', deviceId: '358899051234562' },
  { id: 'demo-v3', plate: 'QWE-4B77', model: 'Mercedes Actros 2651', status: 'on', deviceId: '358899051234563' },
  { id: 'demo-v4', plate: 'PLM-3C55', model: 'DAF XF 530', status: 'mn', deviceId: '358899051234564' },
  { id: 'demo-v5', plate: 'JHG-9D12', model: 'Volvo FH 460', status: 'off', deviceId: null },
];

/** Perfil de cada motorista: consumo (km/l), desvio de rota e caminhão. */
const DRIVERS = [
  { name: 'João Pereira', kml: 2.95, detour: 1.0, plate: 'RTK-2F19', trips: 1.0, max: 99 },
  { name: 'Carlos Souza', kml: 2.7, detour: 1.03, plate: 'SFX-8A21', trips: 1.0, max: 99 },
  { name: 'Marcos Lima', kml: 2.35, detour: 1.14, plate: 'QWE-4B77', trips: 0.9, max: 99 },
  { name: 'Pedro Alves', kml: 2.6, detour: 1.05, plate: 'PLM-3C55', trips: 0.7, max: 99 },
  // Nova na empresa: menos de 5 viagens, então a nota aparece "em formação".
  { name: 'Ana Ribeiro', kml: 3.05, detour: 1.0, plate: 'JHG-9D12', trips: 1.0, max: 3 },
];

/** Rotas usuais (km, frete base R$, pedágio R$). */
const LANES = [
  { o: 'São Paulo, SP', d: 'Rio de Janeiro, RJ', km: 430, freight: 5200, toll: 210 },
  { o: 'São Paulo, SP', d: 'Belo Horizonte, MG', km: 590, freight: 6400, toll: 160 },
  { o: 'Campinas, SP', d: 'Curitiba, PR', km: 500, freight: 5800, toll: 240 },
  { o: 'São Paulo, SP', d: 'Goiânia, GO', km: 920, freight: 9800, toll: 310 },
  { o: 'Santos, SP', d: 'São Paulo, SP', km: 80, freight: 1600, toll: 60 },
  { o: 'Curitiba, PR', d: 'Joinville, SC', km: 130, freight: 2200, toll: 40 },
  { o: 'Uberlândia, MG', d: 'Ribeirão Preto, SP', km: 290, freight: 3900, toll: 90 },
];

const DIESEL = 6.19; // R$/L

let cache: { day: string; data: DemoData } | null = null;

/** Monta (e guarda por dia) o conjunto de demonstração. */
export function demoData(today: string = isoDate(new Date())): DemoData {
  if (cache?.day === today) return cache.data;
  const r = rng(20261030);
  const between = (lo: number, hi: number) => lo + r() * (hi - lo);
  const money = (lo: number, hi: number) => Math.round(between(lo, hi) / 10) * 10;
  let seq = 0;
  const id = (p: string) => `demo-${p}-${++seq}`;

  // ---- viagens dos últimos ~75 dias ----------------------------------------
  const trips: DemoTrip[] = [];
  const count = new Map<string, number>();
  for (let back = 75; back >= 0; back--) {
    const date = addDaysIso(today, -back);
    for (const d of DRIVERS) {
      if (r() > 0.32 * d.trips) continue; // ~1 viagem a cada 3 dias por motorista
      // A nova só começa nas últimas 2 semanas.
      if ((count.get(d.name) ?? 0) >= d.max || (d.max < 99 && back > 14)) continue;
      count.set(d.name, (count.get(d.name) ?? 0) + 1);
      const lane = LANES[Math.floor(r() * LANES.length)];
      const km = Math.round(lane.km * d.detour * between(0.98, 1.04));
      const liters = Math.round((km / (d.kml * between(0.95, 1.05))) * 10) / 10;
      trips.push({
        id: id('t'), date, origin: lane.o, destination: lane.d, distanceKm: km,
        freightValue: money(lane.freight * 0.9, lane.freight * 1.15),
        tollCost: lane.toll, otherCost: r() < 0.2 ? money(80, 350) : 0,
        status: back === 0 ? 'andamento' : 'concluida',
        driver: { name: d.name }, vehicle: { plate: d.plate },
        fuelEntries_on_trip: [{ liters, totalCost: Math.round(liters * DIESEL * 100) / 100 }],
      });
    }
  }

  // ---- caixa: 6 meses (o mês atual só até hoje) ------------------------------
  const txs: CashTx[] = [];
  const add = (kind: CashTx['kind'], category: string, amount: number, date: string, plate?: string) => {
    if (date > today) return;
    txs.push({ id: id('f'), kind, category, amount, date, note: plate ? `${category} · ${plate}` : category });
  };
  const thisMonth = monthOf(today);
  for (let k = 5; k >= 0; k--) {
    const ym = addMonths(thisMonth, -k);
    const day = (n: number) => `${ym}-${String(n).padStart(2, '0')}`;
    const plates = VEHICLES.map((v) => v.plate);
    const pick = () => plates[Math.floor(r() * 4)]; // o 5º quase não roda
    const season = 1 + 0.08 * Math.sin(k); // meses diferentes entre si

    for (let i = 0; i < 13; i++) add('receita', 'Frete', money(4200 * season, 9600 * season), day(1 + Math.floor(r() * 28)), pick());
    if (r() < 0.7) add('receita', 'Adiantamento de frete', money(2000, 5000), day(3 + Math.floor(r() * 20)), pick());
    for (let i = 0; i < 11; i++) add('despesa', 'Diesel', money(1300, 3100), day(1 + Math.floor(r() * 28)), pick());
    for (let i = 0; i < 9; i++) add('despesa', 'Pedágio', money(140, 620), day(1 + Math.floor(r() * 28)), pick());
    for (let i = 0; i < 1 + Math.floor(r() * 3); i++) add('despesa', 'Manutenção', money(700, 4600), day(2 + Math.floor(r() * 25)), pick());
    if (r() < 0.45) add('despesa', 'Pneus', money(3200, 7400), day(5 + Math.floor(r() * 20)), pick());
    add('despesa', 'Salários', money(19500, 21500), day(5));
    add('despesa', 'Seguro', 2860, day(10));
    add('despesa', 'Impostos', money(2600, 3600), day(20));
    for (let i = 0; i < 5; i++) add('despesa', 'Alimentação', money(60, 290), day(1 + Math.floor(r() * 28)), pick());
  }

  // ---- contas a pagar e receber ---------------------------------------------
  const due = (n: number) => addDaysIso(today, n);
  const payables: CashPayable[] = [
    { id: id('p'), kind: 'pagar', description: 'IPVA SFX-8A21', amount: 3240, dueDate: due(-4) }, // vencida
    { id: id('p'), kind: 'pagar', description: 'Parcela Scania R450', amount: 8520, dueDate: due(3) },
    { id: id('p'), kind: 'pagar', description: 'Seguro da frota', amount: 2860, dueDate: due(11) },
    { id: id('p'), kind: 'pagar', description: 'Oficina Diesel Center', amount: 4180, dueDate: due(19) },
    { id: id('p'), kind: 'pagar', description: 'Licenciamento PLM-3C55', amount: 290, dueDate: due(-20), paidAt: due(-21) },
    { id: id('p'), kind: 'receber', description: 'Frete Cargill · SP→Goiânia', amount: 18600, dueDate: due(5) },
    { id: id('p'), kind: 'receber', description: 'Frete Ambev · Santos→SP', amount: 9480, dueDate: due(-2) }, // atrasado
    { id: id('p'), kind: 'receber', description: 'Frete JBS · SP→BH', amount: 12350, dueDate: due(16) },
  ];

  // ---- rastreamento: 4 com rastreador, 3 online, 2 andando ------------------
  const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
  const positions: DemoPosition[] = [
    { id: 'demo-v1', lastSeenAt: ago(1), lastSpeedKmh: 78 },
    { id: 'demo-v2', lastSeenAt: ago(3), lastSpeedKmh: 64 },
    { id: 'demo-v3', lastSeenAt: ago(6), lastSpeedKmh: 0 },
    { id: 'demo-v4', lastSeenAt: ago(190), lastSpeedKmh: 0 }, // na oficina, sem sinal
    { id: 'demo-v5', lastSeenAt: null, lastSpeedKmh: null },
  ];

  // ---- documentos dos motoristas ---------------------------------------------
  const documents: Record<string, DriverDocStatus> = {
    'João Pereira': { expired: 0, dueSoon: 0, total: 3 },
    'Carlos Souza': { expired: 0, dueSoon: 1, total: 3 },
    'Marcos Lima': { expired: 1, dueSoon: 0, total: 3 },
    'Pedro Alves': { expired: 0, dueSoon: 0, total: 2 },
  };

  const data: DemoData = { txs, payables, trips, vehicles: VEHICLES, positions, documents };
  cache = { day: today, data };
  return data;
}
