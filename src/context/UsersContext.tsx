import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TeamMember, seedTeam } from '@/data/users';
import { Role } from './AuthContext';

type UsersValue = {
  members: TeamMember[];
  ready: boolean;
  countByRole: (role: Role) => number;
  addMember: (m: Omit<TeamMember, 'id'>) => TeamMember;
  updateMember: (id: string, patch: Partial<TeamMember>) => void;
  removeMember: (id: string) => void;
  toggleStatus: (id: string) => void;
};

const UsersCtx = createContext<UsersValue | null>(null);
const STORAGE_KEY = '@trackwise/team';

export function UsersProvider({ children }: { children: React.ReactNode }) {
  const [members, setMembers] = useState<TeamMember[]>(seedTeam);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v) setMembers(JSON.parse(v));
      })
      .finally(() => setReady(true));
  }, []);

  const persist = (next: TeamMember[]) => {
    setMembers(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  const value = useMemo<UsersValue>(
    () => ({
      members,
      ready,
      countByRole: (role) => members.filter((m) => m.role === role).length,
      addMember: (m) => {
        const created: TeamMember = { ...m, id: `u${Date.now()}` };
        persist([created, ...members]);
        return created;
      },
      updateMember: (id, patch) => persist(members.map((m) => (m.id === id ? { ...m, ...patch } : m))),
      removeMember: (id) => persist(members.filter((m) => m.id !== id)),
      toggleStatus: (id) =>
        persist(
          members.map((m) =>
            m.id === id ? { ...m, status: m.status === 'ativo' ? 'inativo' : 'ativo' } : m,
          ),
        ),
    }),
    [members, ready],
  );

  return <UsersCtx.Provider value={value}>{children}</UsersCtx.Provider>;
}

export function useUsers() {
  const ctx = useContext(UsersCtx);
  if (!ctx) throw new Error('useUsers deve ser usado dentro de <UsersProvider>');
  return ctx;
}
