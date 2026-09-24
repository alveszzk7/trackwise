/** Dados de exemplo (mock). Sendo migrados para o Data Connect — ver src/services/db.ts. */

export type VehicleStatus = 'on' | 'off' | 'mn';

export type Vehicle = {
  id: string;
  plate: string;
  model: string;
  year: string;
  status: VehicleStatus;
  signal: number; // 0..4
  speed: string;
  odometer: string;
  kmMonth: string;
  costPerKm: string;
  consumption: string;
  totalCost: string;
  location: string;
  driver: string;
  fuel: number; // 0..100 (%)
};

export const vehicles: Vehicle[] = [
  { id: 'rtk-2f19', plate: 'RTK-2F19', model: 'Scania R450', year: '2021 · Diesel S10', status: 'on', signal: 4, speed: '92 km/h', odometer: '418.320 km', kmMonth: '18.240', costPerKm: 'R$ 3,71', consumption: '2,4 km/l', totalCost: 'R$ 67,6k', location: 'BR-116, km 214 · Registro/SP', driver: 'Marcos Rocha', fuel: 72 },
  { id: 'bwl-9c02', plate: 'BWL-9C02', model: 'Volvo FH', year: '2020 · Diesel S10', status: 'on', signal: 3, speed: '104 km/h', odometer: '502.140 km', kmMonth: '21.110', costPerKm: 'R$ 3,08', consumption: '2,6 km/l', totalCost: 'R$ 65,0k', location: 'BR-101, km 88 · Itajaí/SC', driver: 'Diego Nunes', fuel: 45 },
  { id: 'pxg-5510', plate: 'PXG-5510', model: 'Mercedes Actros', year: '2022 · Diesel S10', status: 'on', signal: 4, speed: '78 km/h', odometer: '331.900 km', kmMonth: '15.980', costPerKm: 'R$ 2,64', consumption: '2,8 km/l', totalCost: 'R$ 42,2k', location: 'BR-050, km 120 · Uberaba/MG', driver: 'Paulo Vieira', fuel: 61 },
  { id: 'jhr-4420', plate: 'JHR-4420', model: 'DAF XF', year: '2019 · Diesel S10', status: 'off', signal: 0, speed: 'sem sinal', odometer: '274.500 km', kmMonth: '12.300', costPerKm: 'R$ 2,90', consumption: '2,5 km/l', totalCost: 'R$ 35,7k', location: 'Última: Túnel Serra do Cafezal', driver: '—', fuel: 30 },
  { id: 'lmn-1180', plate: 'LMN-1180', model: 'Iveco S-Way', year: '2023 · Diesel S10', status: 'mn', signal: 2, speed: 'oficina', odometer: '188.240 km', kmMonth: '9.870', costPerKm: 'R$ 2,41', consumption: '3,0 km/l', totalCost: 'R$ 23,8k', location: 'Oficina central · São Paulo/SP', driver: '—', fuel: 88 },
  { id: 'qaz-7734', plate: 'QAZ-7734', model: 'Scania G410', year: '2021 · Diesel S10', status: 'on', signal: 3, speed: '64 km/h', odometer: '409.010 km', kmMonth: '14.410', costPerKm: 'R$ 2,77', consumption: '2,7 km/l', totalCost: 'R$ 39,9k', location: 'BR-153, km 45 · Anápolis/GO', driver: 'Carla Mendes', fuel: 64 },
];

export const operational = {
  cards: [
    { label: 'Em rota agora', value: '14', trend: '▼ −1 vs ontem', up: false },
    { label: 'Km hoje', value: '18.402', trend: '▲ +12% vs média', up: true },
    { label: 'Eficiência', value: '91%', trend: '▲ +3% na semana', up: true },
    { label: 'Combustível médio', value: '62%', trend: '▼ −5% vs ontem', up: false },
    { label: 'Veículos ativos', value: '18 / 22', trend: '▲ +2 hoje', up: true },
    { label: 'Alertas ativos', value: '4', trend: '2 críticos', up: false },
  ],
  kmPerDay: {
    labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    values: [15200, 16800, 14300, 18402, 17600, 9200, 4100],
  },
};

export type MaintenanceItem = { vehicle: string; service: string; when: string; status: 'vencida' | 'proxima' };

export const maintenance: MaintenanceItem[] = [
  { vehicle: 'JHR-4420', service: 'Manutenção vencida', when: 'há 3 dias', status: 'vencida' },
  { vehicle: 'RTK-2F19', service: 'Troca de óleo e filtros', when: '22/09', status: 'proxima' },
  { vehicle: 'LMN-1180', service: 'Revisão de pneus', when: '24/09', status: 'proxima' },
  { vehicle: 'BWL-9C02', service: 'Freios — inspeção', when: '26/09', status: 'proxima' },
  { vehicle: 'QAZ-7734', service: 'Filtro de ar-condicionado', when: '28/09', status: 'proxima' },
];

export type Tx = { id: string; title: string; date: string; value: string; positive: boolean };

export const transactions: Tx[] = [
  { id: 't1', title: 'Frete concluído · SP → Curitiba', date: 'Hoje, 08:12', value: '+ R$ 8.400', positive: true },
  { id: 't2', title: 'Combustível · Posto Graal', date: 'Ontem, 19:40', value: '- R$ 1.230', positive: false },
  { id: 't3', title: 'Pedágio · ViaOeste', date: 'Ontem, 14:05', value: '- R$ 186', positive: false },
  { id: 't4', title: 'Frete concluído · RJ → BH', date: '16 set, 11:20', value: '+ R$ 6.150', positive: true },
  { id: 't5', title: 'Manutenção · troca de pneus', date: '15 set, 09:00', value: '- R$ 3.900', positive: false },
];

export const expenseCategories = [
  { name: 'Combustível', pct: 38, color: '#3355FF' },
  { name: 'Manutenção', pct: 26, color: '#FFB020' },
  { name: 'Pedágios', pct: 18, color: '#12B76A' },
  { name: 'Pneus & peças', pct: 12, color: '#F04438' },
  { name: 'Outros', pct: 6, color: '#8AA0D6' },
];

export const cashflow = {
  '6': { labels: ['Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set'], inc: [460, 480, 500, 470, 495, 512], exp: [265, 270, 280, 260, 272, 228] },
  '3': { labels: ['Jul', 'Ago', 'Set'], inc: [470, 495, 512], exp: [260, 272, 228] },
  '12': { labels: ['O', 'N', 'D', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S'], inc: [380, 410, 520, 300, 340, 420, 460, 480, 500, 470, 495, 512], exp: [240, 255, 300, 210, 230, 250, 265, 270, 280, 260, 272, 228] },
};

export const kpis = {
  balance: 'R$ 284.750,20',
  balanceTrend: '+12,4%',
  revenue: 'R$ 512,3k',
  expense: 'R$ 227,6k',
  costPerKm: 'R$ 2,84',
  kmMonth: '128.940 km',
  vehiclesActive: '18 / 22',
  projection: 'R$ 341.200',
};

export type M2MAlert = { level: 'bad' | 'warn' | 'off'; vehicle: string; title: string; desc: string; when: string };

export const m2m = {
  online: '16 / 22',
  dataToday: '4,2 GB',
  activeSims: '22',
  latency: '84 ms',
  updatedAgo: 'há 1 min',
  // tendências dos KPIs (up = verde)
  trends: {
    online: { label: '▲ +2 vs ontem', up: true },
    data: { label: '▲ +12% na semana', up: true },
    latency: { label: '▼ −6 ms', up: true },
    alerts: { label: '2 críticos', up: false },
  },
  // consumo de dados agregado por faixa de horário (MB)
  dataPerHour: {
    labels: ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '21h'],
    values: [180, 120, 260, 540, 620, 700, 480, 320],
  },
  // latência ao longo do dia (ms) — para o sparkline do KPI
  latencyTrend: [92, 88, 95, 84, 80, 86, 83, 84],
  dataTrend: [180, 120, 260, 540, 620, 700, 480, 320],
  alerts: [
    { level: 'bad' as const, vehicle: 'bwl-9c02', title: 'Excesso de velocidade · BWL-9C02', desc: '104 km/h em via de 80 · BR-101', when: 'há 6 min' },
    { level: 'warn' as const, vehicle: 'pxg-5510', title: 'Consumo acima do previsto · PXG-5510', desc: '+18% vs. média da rota · combustível', when: 'há 20 min' },
    { level: 'off' as const, vehicle: 'jhr-4420', title: 'Sinal perdido · JHR-4420', desc: 'Sem transmissão · Túnel Serra', when: 'há 42 min' },
  ] as M2MAlert[],
};
