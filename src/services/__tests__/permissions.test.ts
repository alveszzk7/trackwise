import { canAccess } from '../permissions';

describe('canAccess', () => {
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

  it('motorista NÃO vê finanças nem frota (regressão do vazamento nas notificações)', () => {
    expect(canAccess('operador', 'finance')).toBe(false);
    expect(canAccess('operador', 'fleet')).toBe(false);
  });

  it('sem usuário não acessa nada', () => {
    expect(canAccess(null, 'finance')).toBe(false);
    expect(canAccess(undefined, 'fleet')).toBe(false);
  });
});
