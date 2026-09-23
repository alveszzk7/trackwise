import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { verifyCredentials } from '@/services/credentials';
import { firebaseAuth } from '@/services/firebase';

/**
 * Controle de acesso (RBAC) — perfis definidos no documento do projeto:
 * Administrador, Gestor de Frota, Financeiro e Operador/Motorista.
 * Cada perfil libera um conjunto de módulos (tabs) e seções da home.
 */
export type Role = 'admin' | 'gestor' | 'financeiro' | 'operador';
export type Section = 'finance' | 'fleet';
export type TabKey = 'home' | 'operacao' | 'frota' | 'm2m' | 'financeiro' | 'motorista' | 'usuarios' | 'perfil';

export type User = {
  role: Role;
  name: string;
  email: string;
  initials: string;
  avatarUri?: string;
};

type RoleConfig = {
  name: string;
  short: string;
  tabs: TabKey[];
  sections: Section[]; // seções visíveis na home; [] = todas
  home: TabKey;
};

export const ROLE_CONFIG: Record<Role, RoleConfig> = {
  admin: {
    name: 'Administrador',
    short: 'Administrador · acesso total',
    // Perfil fica acessível pelo avatar no topo (para caber as abas na barra).
    tabs: ['home', 'operacao', 'frota', 'm2m', 'financeiro', 'usuarios'],
    sections: ['finance', 'fleet'],
    home: 'home',
  },
  gestor: {
    name: 'Gestor de Frota',
    short: 'Gestor de Frota',
    tabs: ['home', 'operacao', 'frota', 'm2m', 'perfil'],
    sections: ['fleet'],
    home: 'home',
  },
  financeiro: {
    name: 'Financeiro',
    short: 'Financeiro',
    tabs: ['home', 'financeiro', 'perfil'],
    sections: ['finance'],
    home: 'home',
  },
  operador: {
    name: 'Operador / Motorista',
    short: 'Operador / Motorista',
    tabs: ['motorista', 'perfil'],
    sections: [],
    home: 'motorista',
  },
};

const DEMO_USERS: Record<Role, User> = {
  admin: { role: 'admin', name: 'Kauê Costa', email: 'intelegenciac@gmail.com', initials: 'KC' },
  gestor: { role: 'gestor', name: 'Ana Guedes', email: 'ana.guedes@trackwise.app', initials: 'AG' },
  financeiro: { role: 'financeiro', name: 'Rafael Freitas', email: 'rafael.freitas@trackwise.app', initials: 'RF' },
  operador: { role: 'operador', name: 'Marcos Rocha', email: 'marcos.rocha@trackwise.app', initials: 'MR' },
};

type AuthValue = {
  user: User | null;
  ready: boolean;
  config: RoleConfig | null;
  can: (section: Section) => boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithGoogleCredential: (idToken: string) => Promise<boolean>;
  signInAs: (role: Role) => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<void>;
  setAvatar: (uri: string | null) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthCtx = createContext<AuthValue | null>(null);
const STORAGE_KEY = '@trackwise/user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v) setUser(JSON.parse(v));
      })
      .finally(() => setReady(true));
  }, []);

  const persist = async (u: User | null) => {
    setUser(u);
    if (u) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else await AsyncStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      config: user ? ROLE_CONFIG[user.role] : null,
      can: (section) => {
        if (!user) return false;
        const secs = ROLE_CONFIG[user.role].sections;
        return secs.length === 0 || secs.includes(section);
      },
      // Demo (fallback): entra como admin sem OAuth real.
      signInWithGoogle: async () => persist(DEMO_USERS.admin),
      // Login Google REAL: troca o id_token do Google por sessão do Firebase.
      signInWithGoogleCredential: async (idToken) => {
        if (!firebaseAuth) return false;
        try {
          const res = await signInWithCredential(firebaseAuth, GoogleAuthProvider.credential(idToken));
          const fu = res.user;
          const name = fu.displayName || fu.email?.split('@')[0] || 'Usuário';
          const initials = name.trim().split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase();
          // Perfil padrão para contas Google: admin (ajuste conforme sua política de RBAC).
          await persist({ role: 'admin', name, email: fu.email || '', initials, avatarUri: fu.photoURL || undefined });
          return true;
        } catch {
          return false;
        }
      },
      signInAs: async (role) => persist(DEMO_USERS[role]),
      signInWithPassword: async (email, password) => {
        const cred = await verifyCredentials(email, password);
        if (!cred) return false;
        await persist({ role: cred.role, name: cred.name, email: cred.email, initials: cred.initials });
        return true;
      },
      // TODO: backend real enviaria o e-mail de recuperação. Aqui apenas registramos a intenção.
      requestPasswordReset: async (_email) => { /* no-op na fase demo */ },
      setAvatar: async (uri) => { if (user) await persist({ ...user, avatarUri: uri ?? undefined }); },
      signOut: async () => persist(null),
    }),
    [user, ready],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
