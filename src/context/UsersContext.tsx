import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TeamMember, initialsFrom } from '@/data/users';
import { useAuth, type Role } from './AuthContext';
import { dbEnabled, dbDeleteMember, dbListMembers, dbUpsertMember, type DbMember } from '@/services/db';
import { isRole } from '@/services/permissions';

/**
 * Equipe da empresa — agora NO BANCO (tabela Member). É ela que decide quem
 * pode entrar e com qual cargo. Só o administrador lê e altera (o servidor
 * recusa os demais). Não existe exclusão: "remover" desativa o acesso, para
 * manter o histórico de quem lançou cada registro.
 */
type UsersValue = {
  members: TeamMember[];
  ready: boolean;
  error: string | null;
  reload: () => Promise<void>;
  countByRole: (role: Role) => number;
  /** Devolve null se deu certo, ou a mensagem de erro. */
  addMember: (m: Omit<TeamMember, 'id'>) => Promise<string | null>;
  updateMember: (id: string, patch: Partial<TeamMember>) => Promise<string | null>;
  removeMember: (id: string) => Promise<string | null>;
  toggleStatus: (id: string) => Promise<string | null>;
  /** Exclui de vez da equipe (o histórico de lançamentos continua). */
  deleteMember: (id: string) => Promise<string | null>;
};

const UsersCtx = createContext<UsersValue | null>(null);

const toTeam = (m: DbMember): TeamMember => {
  const name = m.name || m.email.split('@')[0];
  return {
    id: m.email, // a chave do membro na empresa é o e-mail
    name,
    email: m.email,
    role: isRole(m.role) ? m.role : 'operador',
    status: m.active ? 'ativo' : 'inativo',
    initials: initialsFrom(name),
  };
};

const friendly = (e: unknown) => {
  const msg = String((e as any)?.message ?? '');
  if (/altera um administrador/i.test(msg)) return 'Só o administrador altera um administrador.';
  if (/gerencia/i.test(msg)) return 'Só administrador e gestor podem alterar a equipe.';
  if (/vars\.email|próprio/i.test(msg)) return 'Você não pode alterar o seu próprio cadastro. Peça a outro administrador.';
  if (/PERMISSION_DENIED|unauthorized/i.test(msg)) return 'Sem permissão para alterar a equipe (só administrador com e-mail confirmado).';
  if (/network|fetch|unavailable|timeout/i.test(msg)) return 'Sem conexão. Verifique a internet e tente de novo.';
  const detail = msg.replace(/\s+/g, ' ').trim().slice(0, 140);
  return detail ? `Não foi possível salvar: ${detail}` : 'Não foi possível salvar agora. Tente de novo.';
};

export function UsersProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  // Admin e Gestor gerenciam a equipe (o gestor não cria nem altera administrador).
  const isAdmin = user?.role === 'admin' || user?.role === 'gestor';
  const asGestor = user?.role === 'gestor';
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!dbEnabled || !isAdmin) { setMembers([]); setReady(true); return; }
    try {
      setMembers((await dbListMembers()).map(toTeam));
      setError(null);
    } catch {
      setError('Não foi possível carregar a equipe.');
    } finally {
      setReady(true);
    }
  }, [isAdmin]);

  useEffect(() => { reload(); }, [reload, user?.companyId]);

  const save = useCallback(async (m: { email: string; name: string; role: Role; active: boolean }) => {
    if (m.email.trim().toLowerCase() === user?.email) {
      return 'Você não pode alterar o seu próprio cadastro. Peça a outro administrador.';
    }
    if (asGestor && m.role === 'admin') return 'O gestor não cria nem altera administrador.';
    if (asGestor && members.some((x) => x.email === m.email.trim().toLowerCase() && x.role === 'admin')) {
      return 'Só o administrador altera um administrador.';
    }
    try {
      await dbUpsertMember(m, asGestor);
      // Aparece na lista NA HORA (e depois confirma com o servidor).
      const email = m.email.trim().toLowerCase();
      const row = toTeam({ email, name: m.name, role: m.role, active: m.active, createdAt: new Date().toISOString() } as DbMember);
      setMembers((prev) => (prev.some((x) => x.email === email) ? prev.map((x) => (x.email === email ? row : x)) : [...prev, row]));
      await reload();
      return null;
    } catch (e) {
      return friendly(e);
    }
  }, [reload, user?.email, asGestor, members]);

  const find = useCallback((id: string) => members.find((x) => x.id === id), [members]);

  const value = useMemo<UsersValue>(
    () => ({
      members,
      ready,
      error,
      reload,
      countByRole: (role) => members.filter((m) => m.role === role).length,
      addMember: (m) => save({ email: m.email, name: m.name, role: m.role, active: m.status !== 'inativo' }),
      updateMember: async (id, patch) => {
        const cur = find(id);
        if (!cur) return 'Usuário não encontrado.';
        const next = { ...cur, ...patch };
        return save({ email: cur.email, name: next.name, role: next.role, active: next.status !== 'inativo' });
      },
      removeMember: async (id) => {
        const cur = find(id);
        if (!cur) return 'Usuário não encontrado.';
        return save({ email: cur.email, name: cur.name, role: cur.role, active: false });
      },
      deleteMember: async (id) => {
        const cur = find(id);
        if (!cur) return 'Usuário não encontrado.';
        if (cur.email === user?.email) return 'Você não pode excluir o seu próprio cadastro.';
        if (asGestor && cur.role === 'admin') return 'Só o administrador exclui um administrador.';
        try {
          await dbDeleteMember(cur.email, asGestor);
          setMembers((prev) => prev.filter((x) => x.email !== cur.email)); // some da lista na hora
          await reload();
          return null;
        } catch (e) {
          return friendly(e);
        }
      },
      toggleStatus: async (id) => {
        const cur = find(id);
        if (!cur) return 'Usuário não encontrado.';
        return save({ email: cur.email, name: cur.name, role: cur.role, active: cur.status === 'inativo' });
      },
    }),
    [members, ready, error, reload, save, find, user?.email, asGestor],
  );

  return <UsersCtx.Provider value={value}>{children}</UsersCtx.Provider>;
}

export function useUsers() {
  const ctx = useContext(UsersCtx);
  if (!ctx) throw new Error('useUsers deve ser usado dentro de <UsersProvider>');
  return ctx;
}
