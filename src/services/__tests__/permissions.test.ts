import { canAccess, canDo, sessionExpired, SESSION_LIMIT_MS, isRole, type Capability, type Role } from '../permissions';

describe('canAccess (seções da home)', () => {
  it('administrador vê finanças e frota', () => {
    expect(canAccess('admin', 'finance')).toBe(true);
    expect(canAccess('admin', 'fleet')).toBe(true);
  });

  it('gestor vê só frota; financeiro vê só finanças', () => {
    expect(canAccess('gestor', 'fleet')).toBe(true);
    expect(canAccess('gestor', 'finance')).toBe(false);
    expect(canAccess('financeiro', 'finance')).toBe(true);
    expect(canAccess('financeiro', 'fleet')).toBe(false);
  });

  it('motorista vê finanças (lança receita e despesa) mas não vê frota', () => {
    expect(canAccess('operador', 'finance')).toBe(true);
    expect(canAccess('operador', 'fleet')).toBe(false);
  });

  it('sem usuário não acessa nada', () => {
    expect(canAccess(null, 'finance')).toBe(false);
    expect(canAccess(undefined, 'fleet')).toBe(false);
  });
});

describe('canDo — matriz de permissões aprovada', () => {
  // [ação, admin, gestor, financeiro, motorista]
  const MATRIZ: [Capability, boolean, boolean, boolean, boolean][] = [
    ['fleet.view', true, true, true, false],
    ['fleet.edit', true, true, false, false],
    ['fleet.delete', true, true, false, false],
    ['trip.create', true, true, false, true],
    ['finance.view', true, false, true, true],
    ['finance.edit', true, false, true, true],
    ['finance.delete', true, false, true, false],
    ['analytics.profit', true, true, true, false],
    ['analytics.drivers', true, true, false, false],
    ['reports.finance', true, false, true, false],
    ['reports.fleet', true, true, false, false],
    ['tracking.map', true, true, false, false],
    ['tracking.share', true, true, false, true],
    ['ai.assistant', true, true, true, true],
    ['audit.view', true, false, false, false],
    ['team.manage', true, true, false, false],
  ];
  const ROLES: Role[] = ['admin', 'gestor', 'financeiro', 'operador'];

  it.each(MATRIZ)('%s segue a tabela', (cap, ...esperado) => {
    ROLES.forEach((role, i) => expect([role, canDo(role, cap)]).toEqual([role, esperado[i]]));
  });

  it('só administrador e gestor gerenciam a equipe', () => {
    expect(ROLES.filter((r) => canDo(r, 'team.manage'))).toEqual(['admin', 'gestor']);
  });

  it('sem usuário não pode nada', () => {
    expect(canDo(null, 'ai.assistant')).toBe(false);
  });
});

describe('sessão por inatividade', () => {
  const H = 60 * 60 * 1000;
  const agora = Date.UTC(2026, 9, 23, 12, 0, 0);

  it('limites: motorista 24h; administrador, gestor e financeiro 7h', () => {
    expect(SESSION_LIMIT_MS.operador).toBe(24 * H);
    expect(SESSION_LIMIT_MS.admin).toBe(7 * H);
    expect(SESSION_LIMIT_MS.gestor).toBe(7 * H);
    expect(SESSION_LIMIT_MS.financeiro).toBe(7 * H);
  });

  it('administrador: 6h sem usar continua; 8h sem usar expira', () => {
    expect(sessionExpired('admin', agora - 6 * H, agora)).toBe(false);
    expect(sessionExpired('admin', agora - 8 * H, agora)).toBe(true);
  });

  it('motorista: 20h continua; 25h expira', () => {
    expect(sessionExpired('operador', agora - 20 * H, agora)).toBe(false);
    expect(sessionExpired('operador', agora - 25 * H, agora)).toBe(true);
  });

  it('sem registro de último uso, pede login', () => {
    expect(sessionExpired('admin', null, agora)).toBe(true);
    expect(sessionExpired('operador', NaN, agora)).toBe(true);
  });
});

describe('isRole', () => {
  it('aceita só os 4 cargos', () => {
    expect(isRole('admin')).toBe(true);
    expect(isRole('operador')).toBe(true);
    expect(isRole('superadmin')).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
});
