import { dbAddDriver, dbEnsureMyDriver, dbLinkDriverEmail, dbListDrivers, dbMyDriver, type DbDriver } from './db';
import { norm } from './cities';

/**
 * Vínculo entre o LOGIN (e-mail na Equipe) e o CADASTRO DE MOTORISTA (usado
 * nas viagens e na nota). Com ele, a viagem que o motorista lança entra na
 * nota dele e a que o gestor lança no nome dele aparece no histórico dele.
 */

// ---- lado do motorista ------------------------------------------------------

const mine = new Map<string, string | null>(); // "empresa:email" -> id do cadastro

/**
 * Id do cadastro de motorista de quem está logado. Se ainda não existir e a
 * pessoa for motorista, cria (o próprio servidor confere que é o e-mail dela).
 * Nunca lança erro: sem cadastro/sem internet devolve null e a viagem é salva
 * sem motorista (continua no histórico de quem lançou).
 */
export async function getMyDriverId(user: { companyId: string; email: string; name: string; role: string }): Promise<string | null> {
  const key = `${user.companyId}:${user.email.toLowerCase()}`;
  if (mine.get(key)) return mine.get(key)!;
  try {
    let d = await dbMyDriver();
    if (!d && user.role === 'operador') {
      await dbEnsureMyDriver(user.name).catch(() => {}); // corrida: outro aparelho pode ter criado
      d = await dbMyDriver();
    }
    mine.set(key, d?.id ?? null);
    return d?.id ?? null;
  } catch {
    return null;
  }
}

// ---- lado do admin/gestor (Equipe) ------------------------------------------

export type LinkResult = 'already' | 'linked' | 'created';

/**
 * Garante que o membro motorista tem cadastro ligado ao e-mail: se já tem, nada;
 * se existe um cadastro sem login com o MESMO nome, liga; senão cria um novo.
 */
export async function ensureDriverForMember(m: { name: string; email: string }, drivers?: DbDriver[]): Promise<LinkResult> {
  const email = m.email.trim().toLowerCase();
  const list = drivers ?? (await dbListDrivers());
  if (list.some((d) => (d.email ?? '').toLowerCase() === email)) return 'already';
  const sameName = list.find((d) => !d.email && norm(d.name) === norm(m.name));
  if (sameName) {
    await dbLinkDriverEmail(sameName.id, email);
    sameName.email = email; // atualiza a lista em memória para a próxima pessoa
    return 'linked';
  }
  const created = await dbAddDriver(m.name.trim(), email);
  list.push({ id: created.id, name: m.name.trim(), email, score: null, vehicle: null } as unknown as DbDriver);
  return 'created';
}

/** "Vincular automaticamente": todos os motoristas da Equipe sem cadastro ligado. */
export async function autoLinkAll(members: { name: string; email: string }[]): Promise<{ linked: number; created: number; failed: number }> {
  const drivers = await dbListDrivers();
  const out = { linked: 0, created: 0, failed: 0 };
  for (const m of members) {
    try {
      const r = await ensureDriverForMember(m, drivers);
      if (r === 'linked') out.linked++;
      if (r === 'created') out.created++;
    } catch {
      out.failed++;
    }
  }
  return out;
}
