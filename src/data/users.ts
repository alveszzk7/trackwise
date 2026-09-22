import { Role } from '@/context/AuthContext';

export type MemberStatus = 'ativo' | 'convidado' | 'inativo';

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  status: MemberStatus;
  initials: string;
  lastActive?: string;
  vehicle?: string; // placa vinculada (motoristas)
};

/** Ordem de exibição dos grupos por categoria. */
export const ROLE_ORDER: Role[] = ['admin', 'gestor', 'financeiro', 'operador'];

export const ROLE_META: Record<Role, { label: string; icon: string }> = {
  admin: { label: 'Administradores', icon: 'shield-checkmark' },
  gestor: { label: 'Gestores de Frota', icon: 'bus' },
  financeiro: { label: 'Financeiro', icon: 'wallet' },
  operador: { label: 'Motoristas / Operadores', icon: 'car-sport' },
};

export function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const seedTeam: TeamMember[] = [
  { id: 'u0', name: 'Vinicius Souza', email: 'vinicius.souza@trackwise.app', phone: '(35) 99999-0000', role: 'admin', status: 'ativo', initials: 'VS', lastActive: 'agora' },
  { id: 'u1', name: 'Kauê Costa', email: 'intelegenciac@gmail.com', phone: '(35) 99999-0001', role: 'admin', status: 'ativo', initials: 'KC', lastActive: 'agora' },
  { id: 'u2', name: 'Ana Guedes', email: 'ana.guedes@trackwise.app', phone: '(35) 99999-0002', role: 'gestor', status: 'ativo', initials: 'AG', lastActive: 'há 2 h' },
  { id: 'u3', name: 'Bruno Tavares', email: 'bruno.tavares@trackwise.app', phone: '(35) 99999-0003', role: 'gestor', status: 'ativo', initials: 'BT', lastActive: 'ontem' },
  { id: 'u4', name: 'Rafael Freitas', email: 'rafael.freitas@trackwise.app', phone: '(35) 99999-0004', role: 'financeiro', status: 'ativo', initials: 'RF', lastActive: 'há 30 min' },
  { id: 'u5', name: 'Marcos Rocha', email: 'marcos.rocha@trackwise.app', phone: '(35) 99999-0005', role: 'operador', status: 'ativo', initials: 'MR', lastActive: 'há 5 min', vehicle: 'RTK-2F19' },
  { id: 'u6', name: 'Diego Nunes', email: 'diego.nunes@trackwise.app', phone: '(35) 99999-0006', role: 'operador', status: 'ativo', initials: 'DN', lastActive: 'há 1 h', vehicle: 'BWL-9C02' },
  { id: 'u7', name: 'Paulo Vieira', email: 'paulo.vieira@trackwise.app', phone: '(35) 99999-0007', role: 'operador', status: 'convidado', initials: 'PV', lastActive: '—', vehicle: 'PXG-5510' },
  { id: 'u8', name: 'Sandra Lima', email: 'sandra.lima@trackwise.app', phone: '(35) 99999-0008', role: 'financeiro', status: 'inativo', initials: 'SL', lastActive: 'há 12 dias' },
  { id: 'u9', name: 'Carla Mendes', email: 'carla.mendes@trackwise.app', phone: '(35) 99999-0009', role: 'operador', status: 'ativo', initials: 'CM', lastActive: 'há 3 h', vehicle: 'QAZ-7734' },
];
