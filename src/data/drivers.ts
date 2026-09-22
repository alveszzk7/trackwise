/**
 * Desempenho de motoristas.
 * Hoje com dados de exemplo; a estrutura já está pronta para ser preenchida
 * por um motor de IA (score + pontos fortes/fracos a partir da telemetria M2M).
 */
export type DriverRating = 'excelente' | 'bom' | 'atencao';

export type DriverEvent = { label: string; when: string; kind: 'good' | 'warn' | 'bad' };

export type Driver = {
  id: string;
  name: string;
  initials: string;
  vehicle: string;
  score: number; // 0..100
  trips: number;
  kmMonth: string;
  metrics: { seguranca: number; economia: number; pontualidade: number; conducao: number };
  pros: string[];
  cons: string[];
  events: DriverEvent[];
};

export const ratingOf = (score: number): DriverRating => (score >= 85 ? 'excelente' : score >= 70 ? 'bom' : 'atencao');
export const ratingLabel: Record<DriverRating, string> = { excelente: 'Excelente', bom: 'Bom', atencao: 'Atenção' };

export const drivers: Driver[] = [
  {
    id: 'marcos-rocha', name: 'Marcos Rocha', initials: 'MR', vehicle: 'RTK-2F19', score: 92, trips: 24, kmMonth: '18.240',
    metrics: { seguranca: 95, economia: 90, pontualidade: 94, conducao: 88 },
    pros: ['Dirige dentro do limite de velocidade', 'Consumo de combustível abaixo da média', 'Entregas sempre no prazo'],
    cons: ['Poucas paradas de descanso em rotas longas'],
    events: [
      { label: 'Viagem concluída no prazo · Curitiba', when: 'Hoje, 08:12', kind: 'good' },
      { label: 'Economia de combustível na BR-116', when: 'Ontem', kind: 'good' },
    ],
  },
  {
    id: 'carla-mendes', name: 'Carla Mendes', initials: 'CM', vehicle: 'QAZ-7734', score: 88, trips: 19, kmMonth: '14.410',
    metrics: { seguranca: 90, economia: 86, pontualidade: 89, conducao: 87 },
    pros: ['Condução suave (poucas freadas bruscas)', 'Boa pontualidade'],
    cons: ['Consumo levemente acima em subidas'],
    events: [{ label: 'Rota concluída · Anápolis', when: 'Há 3 h', kind: 'good' }],
  },
  {
    id: 'paulo-vieira', name: 'Paulo Vieira', initials: 'PV', vehicle: 'PXG-5510', score: 74, trips: 16, kmMonth: '15.980',
    metrics: { seguranca: 82, economia: 62, pontualidade: 80, conducao: 72 },
    pros: ['Sem infrações de velocidade', 'Boa relação com clientes'],
    cons: ['Consumo 18% acima da média da rota', 'Acelerações bruscas frequentes'],
    events: [
      { label: 'Consumo acima do previsto · PXG-5510', when: 'Hoje', kind: 'warn' },
    ],
  },
  {
    id: 'diego-nunes', name: 'Diego Nunes', initials: 'DN', vehicle: 'BWL-9C02', score: 63, trips: 21, kmMonth: '21.110',
    metrics: { seguranca: 55, economia: 70, pontualidade: 85, conducao: 58 },
    pros: ['Muito pontual', 'Alta produtividade (km rodados)'],
    cons: ['Excesso de velocidade recorrente', 'Freadas bruscas acima do normal'],
    events: [
      { label: 'Excesso de velocidade · BR-101 (104 km/h)', when: 'Há 6 min', kind: 'bad' },
      { label: 'Freada brusca detectada', when: 'Ontem', kind: 'warn' },
    ],
  },
];

export const fleetScore = Math.round(drivers.reduce((a, d) => a + d.score, 0) / drivers.length);
