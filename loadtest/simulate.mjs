/**
 * Simulação de 30 pessoas usando o Trackwise ao mesmo tempo — SÓ NOS EMULADORES LOCAIS.
 *
 *   1) firebase emulators:start --config firebase.loadtest.json --project demo-trackwise
 *   2) node loadtest/simulate.mjs
 *
 * Usa o mesmo schema e as MESMAS regras de permissão do servidor de produção
 * (dataconnect/), mas tudo roda em 127.0.0.1 num projeto "demo-": nada toca a
 * produção, nenhuma conta real é criada e nenhum e-mail é enviado.
 *
 * Fases: cadastro → enxurrada de login → uso simultâneo por perfil →
 * permissões (o que cada um NÃO pode) → corridas (2 pessoas ao mesmo tempo).
 */
import { randomUUID, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const PROJECT = 'demo-trackwise';
const AUTH = 'http://127.0.0.1:9099';
const DC = 'http://127.0.0.1:9399';
const CONN = `projects/${PROJECT}/locations/southamerica-east1/services/trackwise/connectors/default`;
const OWNER = 'kauealves584@gmail.com'; // conta-dona (só existe no emulador local)
const FOUNDING = 'e24710c6-c7d9-4109-bd39-ea350d93ed87';
const USAGE_SECONDS = Number(process.env.USAGE_SECONDS ?? 45);
// Sufixo por rodada: e-mails, placas e códigos novos a cada execução (dá para
// rodar de novo sem reiniciar os emuladores).
const RUN = Date.now().toString(36).slice(-4).toUpperCase();
const mail = (local) => `${local}.${RUN.toLowerCase()}@trackwise.test`;
const today = new Date().toISOString().slice(0, 10);

if (!AUTH.includes('127.0.0.1') || !DC.includes('127.0.0.1') || !PROJECT.startsWith('demo-')) {
  throw new Error('Este script só roda contra os emuladores locais.');
}

const QUERIES = new Set(['MyMemberships', 'ListMembers', 'ListVehicles', 'ListVehiclePositions', 'ListDrivers', 'ListFinanceEntries',
  'ListTrips', 'ListFuelEntries', 'ListTelemetryAlerts', 'ListDocuments', 'ListMaintenancePlans', 'ListMaintenanceOrders',
  'ListPayables', 'ListAuditLogs', 'ListLicenses']);

// ---- métricas ---------------------------------------------------------------
const stats = new Map(); // op -> { ms: [], ok, fail, errors: Map }
function record(op, ms, ok, err) {
  const s = stats.get(op) ?? { ms: [], ok: 0, fail: 0, errors: new Map() };
  s.ms.push(ms);
  if (ok) s.ok++; else { s.fail++; const k = String(err ?? '?').slice(0, 90); s.errors.set(k, (s.errors.get(k) ?? 0) + 1); }
  stats.set(op, s);
}
const pct = (xs, p) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]; };
const findings = []; // { severity, area, title, detail }
const finding = (severity, area, title, detail) => findings.push({ severity, area, title, detail });
const checks = []; // { name, pass, detail }
const check = (name, pass, detail = '') => { checks.push({ name, pass, detail }); console.log(`${pass ? '  ✔' : '  ✘'} ${name}${detail ? ` — ${detail}` : ''}`); };

// ---- HTTP -----------------------------------------------------------------------
async function http(url, body, headers = {}) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

/** Executa uma operação do connector como `user` (ou anônimo). */
async function op(user, operationName, variables = {}, { tag } = {}) {
  const kind = QUERIES.has(operationName) ? 'executeQuery' : 'executeMutation';
  const headers = user?.token ? { 'X-Firebase-Auth-Token': user.token } : {};
  const t0 = performance.now();
  let ok = false, data, errors, status = 0;
  try {
    const { res, json } = await http(`${DC}/v1/${CONN}:${kind}`, { name: CONN, operationName, variables }, headers);
    status = res.status; data = json.data; errors = json.errors ?? (res.ok ? undefined : [{ message: json.error?.message ?? `HTTP ${res.status}` }]);
    ok = res.ok && !(errors && errors.length);
  } catch (e) {
    errors = [{ message: e.message }];
  }
  const ms = performance.now() - t0;
  record(tag ?? operationName, ms, ok, errors?.[0]?.message);
  return { ok, data, errors, status, ms, message: errors?.[0]?.message ?? '' };
}

// ---- contas (emulador de login) -----------------------------------------------
const pw = () => `Tst-${randomBytes(9).toString('base64url')}9a`; // gerada aqui; nunca sai do processo

async function createAccount(u) {
  u.password = pw();
  const up = await http(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, { email: u.email, password: u.password, returnSecureToken: true });
  if (!up.json.localId) throw new Error(`signUp ${u.email}: ${JSON.stringify(up.json).slice(0, 200)}`);
  u.uid = up.json.localId;
  // Confirma o e-mail pela API de administração do emulador (no app real é o link no e-mail).
  await http(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`, { localId: u.uid, emailVerified: true }, { Authorization: 'Bearer owner' });
}

async function login(u) {
  const t0 = performance.now();
  const r = await http(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key`, { email: u.email, password: u.password, returnSecureToken: true });
  const ok = !!r.json.idToken;
  record('login (Firebase Auth)', performance.now() - t0, ok, r.json.error?.message);
  if (ok) u.token = r.json.idToken;
  return ok;
}

// ---- elenco: 30 pessoas, 2 empresas -----------------------------------------
const people = [];
const add = (email, name, role, company) => { const u = { email, name, role, company }; people.push(u); return u; };
const owner = add(OWNER, 'Kaue (dono)', 'admin', 'A');
const adminB = add(mail('admin.b'), 'Beatriz (admin B)', 'admin', 'B');
for (let i = 1; i <= 2; i++) add(mail(`gestor${i}.a`), `Gestor A${i}`, 'gestor', 'A');
for (let i = 1; i <= 2; i++) add(mail(`fin${i}.a`), `Financeiro A${i}`, 'financeiro', 'A');
for (let i = 1; i <= 9; i++) add(mail(`mot${i}.a`), `Motorista A${i}`, 'operador', 'A');
add(mail('gestor1.b'), 'Gestor B1', 'gestor', 'B');
for (let i = 1; i <= 2; i++) add(mail(`fin${i}.b`), `Financeiro B${i}`, 'financeiro', 'B');
for (let i = 1; i <= 9; i++) add(mail(`mot${i}.b`), `Motorista B${i}`, 'operador', 'B');
const intruso = add(mail('intruso'), 'Intruso (sem convite)', null, null);
const novato = add(mail('novato'), 'Novato (convidado depois)', null, null);
const adminC = add(mail('admin.c'), 'Carla (comprou depois)', null, null);
if (people.length !== 30) throw new Error(`elenco com ${people.length} pessoas`);

const companyId = { A: FOUNDING, B: randomUUID() };
const members = (c, role) => people.filter((p) => p.company === c && (!role || p.role === role));
const vehicles = { A: [], B: [] };
const plates = { A: [], B: [] };
const drivers = { A: [], B: [] };
const payables = { A: [], B: [] };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (xs) => xs[Math.floor(Math.random() * xs.length)];

// ================================================================================
async function setup() {
  console.log(`\n▶ 1. Cadastro das 30 contas (ao mesmo tempo) · rodada ${RUN}`);
  // Zera as contas do EMULADOR (endpoint de teste dele) para recriar a conta-dona.
  await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
  const t0 = performance.now();
  await Promise.all(people.map(createAccount));
  console.log(`  30 contas criadas e confirmadas em ${Math.round(performance.now() - t0)} ms`);
  await Promise.all(people.map(login));

  console.log('\n▶ 2. Empresas e equipe');
  const claim = await op(owner, 'ClaimFoundingCompany');
  check('Dono cria a empresa A (ClaimFoundingCompany)', claim.ok, claim.message);
  for (const code of [`LT-B-${RUN}`, `LT-RACE-${RUN}`]) await op(owner, 'IssueLicense', { code, note: 'teste de carga' });
  const cb = await op(adminB, 'CreateCompany', { companyId: companyId.B, name: 'Transportes B (teste)', cnpj: '00.000.000/0001-00', code: `LT-B-${RUN}`, adminName: adminB.name });
  check('Cliente novo abre a empresa B com código de ativação', cb.ok, cb.message);

  // Convites em massa (o admin cadastra todo mundo na Equipe ao mesmo tempo).
  await Promise.all(['A', 'B'].flatMap((c) => {
    const admin = c === 'A' ? owner : adminB;
    return members(c).filter((m) => m !== admin).map((m) =>
      op(admin, 'UpsertMember', { companyId: companyId[c], email: m.email, name: m.name, role: m.role, active: true }));
  }));

  // Frota: 5 caminhões por empresa + 1 motorista cadastrado por motorista-usuário.
  for (const c of ['A', 'B']) {
    const g = members(c, 'gestor')[0];
    const res = await Promise.all([1, 2, 3, 4, 5].map((i) => op(g, 'AddVehicle', {
      companyId: companyId[c], plate: `${c}${RUN}-${i}`, model: 'Caminhão teste', status: 'on', odometerKm: 100000,
    })));
    vehicles[c] = res.filter((r) => r.ok).map((r) => r.data.vehicle_insert.id);
    plates[c] = [1, 2, 3, 4, 5].map((i) => `${c}${RUN}-${i}`);
    const dres = await Promise.all(members(c, 'operador').map((m, i) => op(g, 'AddDriver', {
      companyId: companyId[c], name: m.name, vehicleId: vehicles[c][i % vehicles[c].length],
    })));
    drivers[c] = dres.filter((r) => r.ok).map((r) => r.data.driver_insert.id);
  }
  check('Gestores cadastram 5 veículos por empresa', vehicles.A.length === 5 && vehicles.B.length === 5, `A=${vehicles.A.length} B=${vehicles.B.length}`);

  // Toda pessoa aceita a Política de Privacidade (o app exige no 1º acesso).
  await Promise.all(people.filter((p) => p.company).map((p) => op(p, 'AcceptPrivacy', { companyId: companyId[p.company], version: 'teste' })));
}

// ================================================================================
async function loginStorm() {
  console.log('\n▶ 3. Enxurrada de login: as 30 pessoas abrem o app no mesmo segundo');
  const t0 = performance.now();
  const results = await Promise.all(people.map(async (u) => {
    await login(u);
    const m = await op(u, 'MyMemberships', {}, { tag: 'MyMemberships (descobre o cargo)' });
    return { u, list: m.data?.members ?? [] };
  }));
  const wall = Math.round(performance.now() - t0);
  const okRoles = results.filter(({ u, list }) => (u.company ? list.some((x) => x.role === u.role && x.active) : list.length === 0));
  check('Cada pessoa recebe exatamente o cargo que o admin deu (e quem não foi convidado, nada)', okRoles.length === 30, `${okRoles.length}/30 · ${wall} ms no total`);
}

// ================================================================================
/** O que o app faz ao abrir cada tela (consultas em paralelo, como no código). */
const SCREENS = {
  homeAdmin: (u, c) => [op(u, 'ListFinanceEntries', { companyId: c, limit: 2000 }), op(u, 'ListPayables', { companyId: c, limit: 500 }),
    op(u, 'ListTrips', { companyId: c, limit: 300 }), op(u, 'ListVehicles', { companyId: c }), op(u, 'ListVehiclePositions', { companyId: c })],
  caixa: (u, c) => [op(u, 'ListFinanceEntries', { companyId: c, limit: 2000 }), op(u, 'ListPayables', { companyId: c, limit: 500 })],
  frota: (u, c) => [op(u, 'ListVehicles', { companyId: c }), op(u, 'ListVehiclePositions', { companyId: c }), op(u, 'ListDrivers', { companyId: c })],
  manutencao: (u, c) => [op(u, 'ListMaintenancePlans', { companyId: c }), op(u, 'ListMaintenanceOrders', { companyId: c, limit: 100 }), op(u, 'ListVehicles', { companyId: c })],
  atividades: (u, c) => [op(u, 'ListAuditLogs', { companyId: c, limit: 200 })],
};

async function actAs(u) {
  const c = companyId[u.company];
  const v = pick(vehicles[u.company]);
  if (!v) return null; // empresa sem frota (setup falhou): não gera erro artificial
  switch (u.role) {
    case 'admin': {
      const r = Math.random();
      if (r < 0.4) return Promise.all(SCREENS.homeAdmin(u, c));
      if (r < 0.6) return Promise.all(SCREENS.caixa(u, c));
      if (r < 0.75) return Promise.all(SCREENS.atividades(u, c));
      if (r < 0.9) return op(u, 'ListMembers', { companyId: c });
      return op(u, 'AddFinanceEntry', { companyId: c, kind: 'receita', category: 'Frete', amount: Math.round(rand(3000, 9000)), date: today });
    }
    case 'financeiro': {
      const r = Math.random();
      if (r < 0.35) return Promise.all(SCREENS.caixa(u, c));
      if (r < 0.7) return op(u, 'AddFinanceEntry', { companyId: c, kind: pick(['receita', 'despesa', 'despesa']), category: pick(['Diesel', 'Pedágio', 'Frete', 'Manutenção']), amount: Math.round(rand(100, 5000)), date: today, note: `Teste · ${pick(['AAA-1A11', 'BBB-2B22'])}` });
      if (r < 0.85) {
        const p = await op(u, 'AddPayable', { companyId: c, kind: pick(['pagar', 'receber']), description: 'Conta de teste', amount: Math.round(rand(200, 9000)), dueDate: today });
        if (p.ok) payables[u.company].push(p.data.payable_insert.id);
        return p;
      }
      const id = payables[u.company].shift();
      return id ? op(u, 'MarkPayablePaid', { companyId: c, id, paidAt: today }) : null;
    }
    case 'gestor': {
      const r = Math.random();
      if (r < 0.4) return Promise.all(SCREENS.frota(u, c));
      if (r < 0.6) return Promise.all(SCREENS.manutencao(u, c));
      if (r < 0.8) return op(u, 'AddMaintenanceOrder', { companyId: c, vehicleId: v, type: 'Troca de óleo', date: today, cost: Math.round(rand(300, 2500)) });
      return op(u, 'AddTrip', { companyId: c, origin: 'São Paulo', destination: 'Curitiba', date: today, status: 'concluida', distanceKm: 410, freightValue: 5200, vehicleId: v });
    }
    case 'operador': {
      // Motorista com "rastrear pelo celular" ligado manda posição o tempo todo.
      const r = Math.random();
      if (r < 0.55) return op(u, 'UpdateVehiclePosition', { companyId: c, id: v, lat: rand(-23.7, -23.4), lng: rand(-46.8, -46.4), speedKmh: rand(0, 90), at: new Date().toISOString() });
      if (r < 0.75) {
        const t = await op(u, 'AddTrip', { companyId: c, origin: 'Campinas', destination: 'Santos', date: today, status: 'concluida', distanceKm: 180, freightValue: 2100, vehicleId: v, driverId: pick(drivers[u.company]) });
        if (t.ok) await op(u, 'AddFuelEntry', { companyId: c, date: today, liters: 60, pricePerLiter: 6.19, totalCost: 371.4, vehicleId: v, tripId: t.data.trip_insert.id });
        return t;
      }
      if (r < 0.9) return op(u, 'LogEvent', { companyId: c, action: 'session.login', target: 'e-mail e senha', detail: '', platform: 'android 14', appVersion: '1.1.0' });
      return op(u, 'ListVehicles', { companyId: c });
    }
  }
}

async function usage() {
  console.log(`\n▶ 4. Uso simultâneo por ${USAGE_SECONDS}s (cada pessoa age conforme o cargo, com pausas de 0,3–1,5 s)`);
  const active = people.filter((p) => p.company);
  const end = Date.now() + USAGE_SECONDS * 1000;
  let actions = 0;
  await Promise.all(active.map(async (u) => {
    while (Date.now() < end) {
      try { await actAs(u); actions++; } catch { /* registrado em op() */ }
      await sleep(rand(300, 1500));
    }
  }));
  console.log(`  ${actions} ações de tela feitas por ${active.length} pessoas`);
  return actions;
}

// ================================================================================
async function permissions() {
  console.log('\n▶ 5. Permissões: cada perfil tenta o que NÃO pode (tudo deve ser recusado)');
  const A = companyId.A, B = companyId.B;
  const motA = members('A', 'operador')[0], finA = members('A', 'financeiro')[0], gesA = members('A', 'gestor')[0];
  const finB = members('B', 'financeiro')[0], motB = members('B', 'operador')[0];
  const denied = async (name, u, opName, vars) => {
    const r = await op(u, opName, vars, { tag: `(negado) ${opName}` });
    check(name, !r.ok, r.ok ? 'PASSOU — deveria ter sido recusado!' : r.message.slice(0, 70));
    return r;
  };
  await denied('Motorista não vê o caixa', motA, 'ListFinanceEntries', { companyId: A, limit: 10 });
  await denied('Motorista não lança no caixa', motA, 'AddFinanceEntry', { companyId: A, kind: 'receita', category: 'x', amount: 1, date: today });
  await denied('Motorista não vê a equipe', motA, 'ListMembers', { companyId: A });
  await denied('Motorista não vê o registro de atividades', motA, 'ListAuditLogs', { companyId: A, limit: 5 });
  await denied('Financeiro não cadastra veículo', finA, 'AddVehicle', { companyId: A, plate: 'ZZZ-0Z00', model: 'x', status: 'on' });
  await denied('Financeiro não vê o mapa da frota', finA, 'ListVehiclePositions', { companyId: A });
  await denied('Gestor não vê o caixa', gesA, 'ListFinanceEntries', { companyId: A, limit: 10 });
  await denied('Gestor não convida pessoas', gesA, 'UpsertMember', { companyId: A, email: 'x@trackwise.test', role: 'admin', active: true });
  await denied('Admin não pode se rebaixar/desativar', owner, 'UpsertMember', { companyId: A, email: OWNER, role: 'operador', active: false });
  await denied('Empresa B não lê o caixa da empresa A', finB, 'ListFinanceEntries', { companyId: A, limit: 10 });
  await denied('Admin da B não se infiltra na empresa A', adminB, 'UpsertMember', { companyId: A, email: 'espiao@trackwise.test', role: 'admin', active: true });
  await denied('Admin cliente não gera códigos de ativação', adminB, 'IssueLicense', { code: 'PIRATA-1' });
  await denied('Pessoa sem convite não vê nada', intruso, 'ListVehicles', { companyId: A });
  await denied('Sem login não lê nada', null, 'ListVehicles', { companyId: A });

  // ---- achados (comportamentos que o teste PROVA) ----
  // Hodômetro pelo motorista (botão da tela dele): km normal passa, salto absurdo não.
  const cur = (await op(owner, 'ListVehicles', { companyId: A })).data?.vehicles?.find((x) => x.id === vehicles.A[0])?.odometerKm ?? 0;
  const odoOk = await op(motA, 'ReportOdometer', { companyId: A, id: vehicles.A[0], odometerKm: cur + 350 }, { tag: '(motorista) ReportOdometer +350 km' });
  check('Motorista registra hodômetro normal (+350 km)', odoOk.ok, odoOk.message.slice(0, 60));
  if (!odoOk.ok) finding('alta', 'Motorista', 'Botão "Registrar hodômetro" do motorista dá erro', odoOk.message.slice(0, 120));
  const odoBad = await op(motA, 'ReportOdometer', { companyId: A, id: vehicles.A[0], odometerKm: cur + 999999 }, { tag: '(negado) ReportOdometer salto absurdo' });
  check('Hodômetro com um zero a mais é barrado (não trava o caminhão)', !odoBad.ok, odoBad.message.slice(0, 60));
  const odoX = await op(motB, 'ReportOdometer', { companyId: B, id: vehicles.A[0], odometerKm: cur + 100 }, { tag: '(negado) ReportOdometer veículo de outra empresa' });
  check('Motorista não mexe no km do caminhão de outra empresa', !odoX.ok,
    (odoX.errors ?? []).map((e) => e.message.replace(/\s+/g, ' ')).join(' || ').slice(0, 240));

  const cross = await op(motB, 'AddTrip', { companyId: B, origin: 'X', destination: 'Y', date: today, status: 'concluida', distanceKm: 10, freightValue: 1, vehicleId: vehicles.A[0] }, { tag: '(entre empresas) AddTrip c/ veículo de A' });
  if (cross.ok) {
    const leak = await op(adminB, 'ListTrips', { companyId: B, limit: 300 });
    const leaked = (leak.data?.trips ?? []).map((t) => t.vehicle?.plate).filter((p) => plates.A.includes(p));
    finding('alta', 'Segurança', 'Uma empresa consegue vincular registros a veículos de OUTRA empresa',
      `Motorista da B lançou viagem usando o id de um caminhão da A e o servidor aceitou${leaked.length ? `; a B passa a ver a placa ${leaked[0]} da A` : ''}. Vale para viagem, abastecimento, contas, documentos e manutenção (vehicleId/driverId/tripId não são conferidos).`);
  }
  check('Servidor recusa vincular veículo de outra empresa', !cross.ok, cross.ok ? 'ACEITOU (vulnerabilidade)' : '');

  const gesB = members('B', 'gestor')[0];
  const dupPlate = await op(gesB, 'AddVehicle', { companyId: B, plate: plates.A[0], model: 'x', status: 'on' }, { tag: '(entre empresas) AddVehicle placa que a A também tem' });
  check('Empresa B cadastra uma placa que a A também tem (placa única por empresa)', dupPlate.ok, dupPlate.message.slice(0, 60));
  if (!dupPlate.ok) finding('média', 'Multiempresa', 'Placa é única no sistema inteiro, não por empresa',
    `A empresa B não consegue cadastrar a placa ${plates.A[0]} porque a A já tem ("${dupPlate.message.slice(0, 50)}").`);
  const samePlate = await op(gesB, 'AddVehicle', { companyId: B, plate: plates.B[0], model: 'x', status: 'on' }, { tag: '(negado) AddVehicle placa repetida na mesma empresa' });
  check('Mesma placa duas vezes na MESMA empresa é recusada', !samePlate.ok, samePlate.message.slice(0, 60));

  const ingest = await op(null, 'IngestByDevice', { imei: '000000000000000', lat: -23.5, lng: -46.6, speedKmh: 0, at: new Date().toISOString() }, { tag: '(sem login) IngestByDevice' });
  if (ingest.ok) finding('alta', 'Rastreador', 'Qualquer pessoa na internet pode mudar a posição de um caminhão',
    'IngestByDevice é público: sabendo o IMEI, dá para "teleportar" um veículo no mapa sem login. Precisa de um segredo do servidor da VPS (pendência já conhecida).');

  const flood = await Promise.all(Array.from({ length: 50 }, () => op(motA, 'LogEvent', { companyId: A, action: 'app.error', target: 'flood', detail: 'x'.repeat(900), platform: 'x', appVersion: 'x' }, { tag: '(enxurrada) LogEvent' })));
  const accepted = flood.filter((r) => r.ok).length;
  if (accepted > 20) finding('média', 'Registro de atividades', 'Sem limite de eventos por pessoa no registro',
    `Um motorista enviou 50 eventos em menos de 1 s e ${accepted} foram aceitos. Um app com defeito (ou alguém mal-intencionado) pode encher o registro e esconder o que importa.`);

  const posOther = await op(motA, 'UpdateVehiclePosition', { companyId: A, id: vehicles.A[4], lat: 0, lng: 0, speedKmh: 0, at: new Date().toISOString() }, { tag: '(motorista) posição de outro caminhão' });
  if (posOther.ok) finding('baixa', 'Rastreamento', 'Motorista consegue mandar posição de qualquer caminhão da empresa',
    'Não há vínculo motorista→caminhão no servidor; um motorista pode, por engano, mover no mapa o caminhão de outro.');
}

// ================================================================================
async function races() {
  console.log('\n▶ 6. Corridas: duas ou mais pessoas fazendo a mesma coisa no mesmo instante');
  // 5 pessoas tentam usar o MESMO código de ativação ao mesmo tempo.
  const racers = [intruso, adminC, novato, ...members('B', 'operador').slice(0, 2)];
  const rs = await Promise.all(racers.map((u) => op(u, 'CreateCompany', { companyId: randomUUID(), name: `Corrida ${u.email}`, code: `LT-RACE-${RUN}`, adminName: u.name }, { tag: '(corrida) CreateCompany mesmo código' })));
  const winner = racers[rs.findIndex((r) => r.ok)];
  const wins = rs.filter((r) => r.ok).length;
  check('Mesmo código de ativação usado por 5 pessoas ao mesmo tempo: só 1 consegue', wins === 1, `${wins} conseguiram`);
  if (wins > 1) finding('crítica', 'Licenças', 'Um código de ativação abriu mais de uma empresa', `${wins} empresas criadas com o mesmo código em paralelo.`);
  if (!rs.some((r) => r.ok)) finding('alta', 'Licenças', 'Nenhuma das 5 tentativas com código válido funcionou', rs.map((r) => r.message).join(' | ').slice(0, 200));

  // Hodômetro: 3 pessoas gravam km diferentes no mesmo caminhão ao mesmo tempo.
  const veh = vehicles.A[1];
  const writers = [owner, ...members('A', 'gestor')];
  const kms = Array.from({ length: 30 }, (_, i) => 100100 + i * 10).sort(() => Math.random() - 0.5);
  await Promise.all(kms.map((km, i) => op(writers[i % writers.length], 'UpdateVehicleOdometer', { companyId: companyId.A, id: veh, odometerKm: km }, { tag: '(corrida) UpdateVehicleOdometer' })));
  const list = await op(owner, 'ListVehicles', { companyId: companyId.A });
  const final = list.data?.vehicles?.find((v) => v.id === veh)?.odometerKm;
  check('30 gravações de hodômetro simultâneas: fica o MAIOR km, nunca volta', final === Math.max(...kms), `final ${final} (esperado ${Math.max(...kms)})`);

  // Convite: a pessoa cria a conta ANTES de ser convidada, depois é convidada.
  const before = await op(novato, 'MyMemberships');
  const inv = await op(owner, 'UpsertMember', { companyId: companyId.A, email: novato.email, name: novato.name, role: 'financeiro', active: true });
  const after = await op(novato, 'MyMemberships');
  // O servidor devolve UUID sem hífens; compara normalizado.
  const same = (a, b) => String(a).replace(/-/g, '') === String(b).replace(/-/g, '');
  const hadNone = (before.data?.members ?? []).filter((m) => same(m.company.id, companyId.A)).length === 0;
  const gotIt = (after.data?.members ?? []).some((m) => same(m.company.id, companyId.A) && m.role === 'financeiro');
  check('Convite depois do cadastro: acesso libera sem precisar criar outra conta', hadNone && gotIt,
    `antes=${JSON.stringify(before.data?.members?.map((m) => m.role))} convite=${inv.ok ? 'ok' : inv.message.slice(0, 60)} depois=${JSON.stringify(after.data?.members?.map((m) => `${m.role}@${m.company.name}`))}`);

  // Quem está em DUAS empresas: o vencedor da corrida (dono da própria) é convidado para a A.
  if (winner) {
    await op(owner, 'UpsertMember', { companyId: companyId.A, email: winner.email, name: winner.name, role: 'gestor', active: true });
    const multi = await op(winner, 'MyMemberships');
    check('Pessoa em duas empresas recebe as duas no login', (multi.data?.members ?? []).length === 2, `${multi.data?.members?.length} empresas`);
  }

  // Desligamento: admin desativa um motorista; a próxima ação dele já é barrada.
  const fired = members('A', 'operador')[8];
  await op(owner, 'UpsertMember', { companyId: companyId.A, email: fired.email, name: fired.name, role: 'operador', active: false });
  const tryAfter = await op(fired, 'AddTrip', { companyId: companyId.A, origin: 'a', destination: 'b', date: today, status: 'concluida', distanceKm: 1, freightValue: 1 }, { tag: '(desativado) AddTrip' });
  check('Pessoa desativada é barrada na hora (mesmo com o app aberto)', !tryAfter.ok, tryAfter.message.slice(0, 50));
}

// ================================================================================
function report(actions, wallMs) {
  const rows = [...stats.entries()].map(([opName, s]) => ({
    op: opName, n: s.ms.length, ok: s.ok, fail: s.fail,
    p50: Math.round(pct(s.ms, 50)), p95: Math.round(pct(s.ms, 95)), max: Math.round(Math.max(...s.ms)),
    errors: [...s.errors.entries()].map(([m, n]) => `${n}× ${m}`).join(' | '),
  })).sort((a, b) => b.p95 - a.p95);

  // Erros inesperados = falhas fora dos testes de "negado"/"corrida"/achados.
  const expectedFail = (o) => /^\((negado|corrida|entre empresas|motorista|desativado|enxurrada|sem login)\)/.test(o);
  const unexpected = rows.filter((r) => !expectedFail(r.op) && r.fail > 0);
  const total = rows.reduce((s, r) => s + r.n, 0);

  console.log('\n▶ Tempos de resposta (ms) — piores primeiro');
  console.table(rows.map(({ errors, ...r }) => r));
  if (unexpected.length) {
    console.log('\n⚠ Falhas inesperadas:');
    for (const r of unexpected) console.log(`  ${r.op}: ${r.fail}/${r.n} — ${r.errors}`);
  }
  console.log('\n▶ Achados');
  for (const f of findings) console.log(`  [${f.severity}] ${f.area}: ${f.title}\n      ${f.detail}`);

  const out = { when: new Date().toISOString(), people: people.length, usageSeconds: USAGE_SECONDS, actions, totalRequests: total, wallMs, rows, checks, findings, unexpected };
  writeFileSync(new URL('./report.json', import.meta.url), JSON.stringify(out, null, 2));
  console.log(`\nRelatório salvo em loadtest/report.json · ${total} requisições em ${Math.round(wallMs / 1000)} s`);
}

const t0 = performance.now();
await setup();
await loginStorm();
const actions = await usage();
await permissions();
await races();
report(actions, performance.now() - t0);
