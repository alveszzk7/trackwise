/**
 * Regra de acesso às seções de dados (finance/fleet) por perfil.
 * Fica fora do AuthContext para poder ser testada sem React/Firebase.
 */
export type Role = 'admin' | 'gestor' | 'financeiro' | 'operador';
export type Section = 'finance' | 'fleet';

/** Seções liberadas por perfil. Lista vazia = nenhuma (não "todas"). */
export const ROLE_SECTIONS: Record<Role, Section[]> = {
  admin: ['finance', 'fleet'],
  gestor: ['fleet'],
  financeiro: ['finance'],
  operador: [],
};

export function canAccess(role: Role | null | undefined, section: Section): boolean {
  if (!role) return false;
  return (ROLE_SECTIONS[role] ?? []).includes(section);
}
