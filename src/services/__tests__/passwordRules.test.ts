import { passwordProblem, emailLooksValid } from '../passwordRules';

describe('passwordProblem', () => {
  it('aceita senha com 8+ caracteres, letra e número', () => {
    expect(passwordProblem('caminhao2026')).toBeNull();
    expect(passwordProblem('Trackwise1', 'Trackwise1')).toBeNull();
  });

  it('recusa senha curta, sem letra ou sem número', () => {
    expect(passwordProblem('abc123')).toMatch(/8 caracteres/);
    expect(passwordProblem('12345678')).toMatch(/letra/);
    expect(passwordProblem('somenteletras')).toMatch(/número/);
  });

  it('recusa espaço nas pontas', () => {
    expect(passwordProblem(' senha2026')).toMatch(/espaço/);
  });

  it('recusa quando a confirmação é diferente', () => {
    expect(passwordProblem('caminhao2026', 'caminhao2025')).toMatch(/iguais/);
  });
});

describe('emailLooksValid', () => {
  it('valida o formato básico', () => {
    expect(emailLooksValid('joao@empresa.com')).toBe(true);
    expect(emailLooksValid('joao@empresa')).toBe(false);
    expect(emailLooksValid('joao empresa.com')).toBe(false);
  });
});
