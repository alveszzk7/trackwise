/**
 * Testa o vínculo login ↔ cadastro de motorista — SÓ NOS EMULADORES LOCAIS.
 *   firebase emulators:start --config firebase.loadtest.json --project demo-trackwise
 *   node loadtest/driver-link.mjs
 */
import { randomBytes } from 'node:crypto';

const PROJECT = 'demo-trackwise';
const AUTH = 'http://127.0.0.1:9099';
const DC = 'http://127.0.0.1:9399';
const CONN = `projects/${PROJECT}/locations/southamerica-east1/services/trackwise/connectors/default`;
const A = 'e24710c6-c7d9-4109-bd39-ea350d93ed87';
const RUN = Date.now().toString(36).slice(-4);
const today = new Date().toISOString().slice(0, 10);
const QUERIES = new Set(['MyMemberships', 'MyDriver', 'MyTrips', 'ListDrivers', 'ListTrips']);

const post = async (url, body, headers = {}) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  return r.json().catch(() => ({}));
};
async function op(u, name, variables = {}) {
  const kind = QUERIES.has(name) ? 'executeQuery' : 'executeMutation';
  const j = await post(`${DC}/v1/${CONN}:${kind}`, { name: CONN, operationName: name, variables }, u?.token ? { 'X-Firebase-Auth-Token': u.token } : {});
  const err = j.errors?.[0]?.message ?? j.error?.message;
  return { ok: !err, data: j.data, msg: (err ?? '').replace(/\s+/g, ' ').slice(0, 90) };
}
async function account(email) {
  const u = { email, password: `Tst-${randomBytes(9).toString('base64url')}9a` };
  const up = await post(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=k`, { email, password: u.password, returnSecureToken: true });
  await post(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`, { localId: up.localId, emailVerified: true }, { Authorization: 'Bearer owner' });
  u.token = (await post(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=k`, { email, password: u.password, returnSecureToken: true })).idToken;
  return u;
}
let fails = 0;
const check = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? '  ✔' : '  ✘'} ${name}${detail ? ` — ${detail}` : ''}`); };

await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
const owner = await account('kauealves584@gmail.com');
const gestor = await account(`gestor.${RUN}@trackwise.test`);
const mot1 = await account(`mot1.${RUN}@trackwise.test`);
const mot2 = await account(`mot2.${RUN}@trackwise.test`);
await op(owner, 'ClaimFoundingCompany');
for (const [u, role, name] of [[gestor, 'gestor', 'Gestor'], [mot1, 'operador', `Motorista Um ${RUN}`], [mot2, 'operador', `Motorista Dois ${RUN}`]]) {
  await op(owner, 'UpsertMember', { companyId: A, email: u.email, name, role, active: true });
}

console.log('\n▶ Vínculo login ↔ motorista');
const d1 = await op(gestor, 'AddDriver', { companyId: A, name: `Motorista Um ${RUN}`, email: mot1.email });
check('Gestor cria cadastro de motorista já ligado ao e-mail', d1.ok, d1.msg);
const d1id = d1.data?.driver_insert?.id;
const dOther = await op(gestor, 'AddDriver', { companyId: A, name: 'Sem login' });
const dup = await op(gestor, 'AddDriver', { companyId: A, name: 'Duplicado', email: mot1.email });
check('Mesmo e-mail em dois cadastros da empresa é recusado', !dup.ok, dup.msg);
const my1 = await op(mot1, 'MyDriver', { companyId: A });
check('Motorista acha o próprio cadastro', my1.data?.drivers?.[0]?.id === d1id, JSON.stringify(my1.data?.drivers?.map((x) => x.name)));
const my2 = await op(mot2, 'MyDriver', { companyId: A });
check('Motorista sem vínculo recebe lista vazia', (my2.data?.drivers ?? []).length === 0);
const ens = await op(mot2, 'EnsureMyDriver', { companyId: A, name: `Motorista Dois ${RUN}` });
check('Motorista sem cadastro cria o próprio', ens.ok, ens.msg);
const ens2 = await op(mot2, 'EnsureMyDriver', { companyId: A, name: `Motorista Dois ${RUN}` });
check('...mas só uma vez', !ens2.ok, ens2.msg);
const d2id = (await op(mot2, 'MyDriver', { companyId: A })).data?.drivers?.[0]?.id;
const link = await op(gestor, 'LinkDriverEmail', { companyId: A, id: dOther.data?.driver_insert?.id, email: `outro.${RUN}@trackwise.test` });
check('Gestor liga um cadastro antigo a um login', link.ok, link.msg);
// E-mail novo (não colide com nada): a recusa tem que vir da PERMISSÃO.
const linkMot = await op(mot1, 'LinkDriverEmail', { companyId: A, id: d2id, email: `roubo.${RUN}@trackwise.test` });
check('Motorista NÃO consegue mexer no vínculo (barrado pela permissão)', !linkMot.ok && /administrador e gestor/.test(linkMot.msg), linkMot.msg);
const still = (await op(mot2, 'MyDriver', { companyId: A })).data?.drivers?.[0]?.id;
check('...e o cadastro do colega continua dele', still === d2id);

console.log('\n▶ Viagens no nome certo');
const base = { companyId: A, origin: 'Campinas, SP', destination: 'Curitiba, PR', date: today, status: 'concluida', distanceKm: 470, freightValue: 0 };
const own = await op(mot1, 'AddMyTrip', { ...base, driverId: d1id });
check('Motorista lança viagem no próprio nome', own.ok, own.msg);
const spoof = await op(mot1, 'AddMyTrip', { ...base, driverId: d2id });
check('Motorista NÃO lança viagem no nome de um colega', !spoof.ok, spoof.msg);
const old = await op(mot1, 'AddTrip', { ...base, driverId: d2id });
check('Motorista não usa a operação do gestor (AddTrip)', !old.ok, old.msg);
const noDriver = await op(mot1, 'AddMyTrip', { ...base });
check('Motorista sem informar cadastro ainda consegue lançar', noDriver.ok, noDriver.msg);
const byGestor = await op(gestor, 'AddTrip', { ...base, origin: 'Santos, SP', driverId: d1id });
check('Gestor lança viagem no nome do motorista', byGestor.ok, byGestor.msg);

console.log('\n▶ Histórico e avaliação');
const hist = (await op(mot1, 'MyTrips', { companyId: A, limit: 50 })).data?.trips ?? [];
check('Histórico do motorista traz as dele + a que o gestor lançou', hist.length === 3, hist.map((t) => t.origin).join(' | '));
const hist2 = (await op(mot2, 'MyTrips', { companyId: A, limit: 50 })).data?.trips ?? [];
check('Colega não vê as viagens dele', hist2.length === 0, `${hist2.length}`);
const all = (await op(owner, 'ListTrips', { companyId: A, limit: 50 })).data?.trips ?? [];
check('Na avaliação, as viagens aparecem no nome do motorista', all.filter((t) => t.driver?.name === `Motorista Um ${RUN}`).length === 2, `${all.filter((t) => t.driver?.name === `Motorista Um ${RUN}`).length} de ${all.length}`);
const ld = (await op(gestor, 'ListDrivers', { companyId: A })).data?.drivers ?? [];
check('Lista de motoristas mostra quem tem login', ld.some((x) => x.email === mot1.email));

console.log(fails ? `\n✘ ${fails} falha(s)` : '\n✔ tudo certo');
process.exit(fails ? 1 : 0);
