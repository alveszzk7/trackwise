// Seeder do Data Connect: limpa e popula o banco com os dados atuais do app.
import { initializeApp } from 'firebase/app';
// NOTA: a mutation "clearAll" foi removida do connector por segurança (qualquer
// usuário autenticado podia apagar o banco). Este seeder agora apenas INSERE.
// Para limpar antes de re-semear, use uma ferramenta administrativa/SQL.
// As mutations exigem usuário autenticado (@auth USER) — faça login antes.
import {
  addVehicle, addDriver, addFinanceEntry, addTelemetryAlert,
} from '@firebasegen/default-connector';

initializeApp({
  apiKey: 'AIzaSyC4-YwruuJpUIlZOrGKpOsrD83GPlfc6n8',
  authDomain: 'trackwise-49814.firebaseapp.com',
  projectId: 'trackwise-49814',
  storageBucket: 'trackwise-49814.firebasestorage.app',
  messagingSenderId: '800593609542',
  appId: '1:800593609542:web:e49fd027a6bf3cd9915b47',
});

const vehicles = [
  { plate: 'RTK-2F19', model: 'Scania R450', year: '2021', status: 'on', odometerKm: 418320 },
  { plate: 'BWL-9C02', model: 'Volvo FH', year: '2020', status: 'on', odometerKm: 502140 },
  { plate: 'PXG-5510', model: 'Mercedes Actros', year: '2022', status: 'on', odometerKm: 331900 },
  { plate: 'JHR-4420', model: 'DAF XF', year: '2019', status: 'off', odometerKm: 274500 },
  { plate: 'LMN-1180', model: 'Iveco S-Way', year: '2023', status: 'mn', odometerKm: 188240 },
  { plate: 'QAZ-7734', model: 'Scania G410', year: '2021', status: 'on', odometerKm: 409010 },
];

const drivers = [
  { name: 'Marcos Rocha', initials: 'MR', score: 92, plate: 'RTK-2F19' },
  { name: 'Carla Mendes', initials: 'CM', score: 88, plate: 'QAZ-7734' },
  { name: 'Paulo Vieira', initials: 'PV', score: 74, plate: 'PXG-5510' },
  { name: 'Diego Nunes', initials: 'DN', score: 63, plate: 'BWL-9C02' },
];

// Lançamentos (título · categoria, data "DD de mmm.", valor "± R$ x.xxx,xx")
const txs = [
  ['TAXA DA ANTT · Impostos e Taxas', '31 de ago.', '- R$ 250,00', false],
  ['Sete Lagoas /Santana · Fretes', '27 de ago.', '+ R$ 5.100,00', true],
  ['Sete Lagoas /Santana · Combustivel', '27 de ago.', '- R$ 1.990,66', false],
  ['Santana / Betim · Fretes', '26 de ago.', '+ R$ 4.900,00', true],
  ['Santana / Betim · Combustivel', '26 de ago.', '- R$ 644,00', false],
  ['Sete Lagoas /Santana · Fretes', '24 de ago.', '+ R$ 5.100,00', true],
  ['Sete Lagoas /Santana · Combustivel', '24 de ago.', '- R$ 1.911,00', false],
  ['Lavagem do caminhão · Manutenção', '24 de ago.', '- R$ 200,00', false],
  ['Santana / BH · Fretes', '22 de ago.', '+ R$ 4.900,00', true],
  ['Santana / BH · Combustivel', '22 de ago.', '- R$ 644,00', false],
  ['Sete Lagoas /Santana · Fretes', '21 de ago.', '+ R$ 5.100,00', true],
  ['Sete Lagoas /Santana · Combustivel', '21 de ago.', '- R$ 1.978,80', false],
  ['Santana / BH · Fretes', '20 de ago.', '+ R$ 4.900,00', true],
  ['Santana / BH · Combustivel', '20 de ago.', '- R$ 700,00', false],
  ['Sete Lagoas /Santana · Fretes', '18 de ago.', '+ R$ 5.100,00', true],
  ['Sete Lagoas /Santana · Combustivel', '18 de ago.', '- R$ 1.917,00', false],
];

const MONTHS = { jan: '01', fev: '02', mar: '03', abr: '04', mai: '05', jun: '06', jul: '07', ago: '08', set: '09', out: '10', nov: '11', dez: '12' };
const parseDate = (s) => { const m = s.match(/(\d{1,2}) de (\w{3})/); return `2026-${MONTHS[m[2]]}-${m[1].padStart(2, '0')}`; };
const parseAmount = (s) => Number(s.replace(/[^\d,]/g, '').replace(/\./g, '').replace(',', '.'));
const parseCategory = (title) => (title.includes('·') ? title.split('·')[1].trim() : title);

console.log('Inserindo veículos...');
const plateToId = {};
for (const v of vehicles) {
  const res = await addVehicle(v);
  plateToId[v.plate] = res.data.vehicle_insert.id;
}

console.log('Inserindo motoristas...');
for (const d of drivers) {
  await addDriver({ name: d.name, initials: d.initials, score: d.score, vehicleId: plateToId[d.plate] });
}

console.log('Inserindo lançamentos...');
for (const [title, date, value, positive] of txs) {
  await addFinanceEntry({
    kind: positive ? 'receita' : 'despesa',
    category: parseCategory(title),
    amount: parseAmount(value),
    date: parseDate(date),
    note: title,
  });
}

console.log('Inserindo alertas de telemetria...');
const alerts = [
  { level: 'bad', title: 'Excesso de velocidade · BWL-9C02', description: '104 km/h em via de 80 · BR-101', plate: 'BWL-9C02' },
  { level: 'warn', title: 'Consumo acima do previsto · PXG-5510', description: '+18% vs. média da rota · combustível', plate: 'PXG-5510' },
  { level: 'off', title: 'Sinal perdido · JHR-4420', description: 'Sem transmissão · Túnel Serra', plate: 'JHR-4420' },
];
for (const a of alerts) {
  await addTelemetryAlert({ level: a.level, title: a.title, description: a.description, vehicleId: plateToId[a.plate] });
}

console.log(`OK: ${vehicles.length} veículos, ${drivers.length} motoristas, ${txs.length} lançamentos, ${alerts.length} alertas.`);
