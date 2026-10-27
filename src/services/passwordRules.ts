/**
 * Regras da senha criada no primeiro acesso. Devolve a mensagem do primeiro
 * problema encontrado, ou null se a senha está boa.
 */
export const PASSWORD_MIN = 8;

export function passwordProblem(pw: string, confirm?: string): string | null {
  if (pw.length < PASSWORD_MIN) return `Use pelo menos ${PASSWORD_MIN} caracteres.`;
  if (!/[A-Za-zÀ-ÿ]/.test(pw)) return 'Use pelo menos uma letra.';
  if (!/\d/.test(pw)) return 'Use pelo menos um número.';
  if (/^\s|\s$/.test(pw)) return 'A senha não pode começar nem terminar com espaço.';
  if (confirm !== undefined && confirm !== pw) return 'As duas senhas não são iguais.';
  return null;
}

export const emailLooksValid = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
