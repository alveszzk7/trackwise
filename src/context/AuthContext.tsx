import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { firebaseAuth } from '@/services/firebase';
import { canAccess, ROLE_SECTIONS, type Role, type Section } from '@/services/permissions';

export type { Role, Section };

/**
 * Controle de acesso (RBAC) — perfis definidos no documento do projeto:
 * Administrador, Gestor de Frota, Financeiro e Operador/Motorista.
 * Cada perfil libera um conjunto de módulos (tabs) e seções da home.
 */
export type TabKey = 'home' | 'operacao' | 'frota' | 'm2m' | 'financeiro' | 'motorista' | 'ia' | 'usuarios' | 'perfil';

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
  sections: Section[]; // seções de dados liberadas (finance/fleet); [] = nenhuma
  home: TabKey;
};

export const ROLE_CONFIG: Record<Role, RoleConfig> = {
  admin: {
    name: 'Administrador',
    short: 'Administrador · acesso total',
    // Perfil fica acessível pelo avatar no topo (para caber as abas na barra).
    tabs: ['home', 'operacao', 'frota', 'm2m', 'financeiro', 'ia', 'usuarios'],
    sections: ROLE_SECTIONS.admin,
    home: 'home',
  },
  gestor: {
    name: 'Gestor de Frota',
    short: 'Gestor de Frota',
    tabs: ['home', 'operacao', 'frota', 'm2m', 'ia', 'perfil'],
    sections: ROLE_SECTIONS.gestor,
    home: 'home',
  },
  financeiro: {
    name: 'Financeiro',
    short: 'Financeiro',
    tabs: ['home', 'financeiro', 'perfil'],
    sections: ROLE_SECTIONS.financeiro,
    home: 'home',
  },
  operador: {
    name: 'Operador / Motorista',
    short: 'Operador / Motorista',
    tabs: ['motorista', 'ia', 'perfil'],
    sections: ROLE_SECTIONS.operador,
    home: 'motorista',
  },
};

/**
 * Perfil (RBAC) por e-mail — mapeamento TEMPORÁRIO no cliente.
 * NÃO é credencial (nenhuma senha/hash trafega ou fica no app).
 * TODO(P1): mover para custom claims do Firebase Auth ou uma tabela de usuários,
 * para que a autorização seja verificada no servidor e não no dispositivo.
 */
const ROLE_BY_EMAIL: Record<string, Role> = {
  'vinicius.souza@trackwise.app': 'admin',
  'intelegenciac@gmail.com': 'admin',
  'kauealves584@gmail.com': 'admin',
};
const roleFor = (email: string): Role => ROLE_BY_EMAIL[email.trim().toLowerCase()] ?? 'gestor';

/** Iniciais a partir do nome (ex.: "Vinicius Souza" -> "VS"). */
const initialsOf = (name: string) =>
  name.trim().split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase();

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
        if (!v) return;
        const saved: User = JSON.parse(v);
        // Se o e-mail está na lista de perfis, aplica o perfil atual da lista
        // (assim uma promoção vale sem sair e entrar de novo). Demais contas
        // mantêm o perfil salvo — preserva os logins de demonstração.
        const listed = ROLE_BY_EMAIL[(saved.email || '').trim().toLowerCase()];
        setUser(listed && listed !== saved.role ? { ...saved, role: listed } : saved);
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
      // Só libera a seção listada explicitamente no perfil. (Antes, lista vazia
      // significava "tudo" — e o perfil Motorista, que tem [], passava em
      // finance/fleet e via contas e documentos nas notificações.)
      can: (section) => canAccess(user?.role, section),
      // Demo (fallback): entra como admin sem OAuth real.
      signInWithGoogle: async () => persist(DEMO_USERS.admin),
      // Login Google REAL: troca o id_token do Google por sessão do Firebase.
      signInWithGoogleCredential: async (idToken) => {
        if (!firebaseAuth) return false;
        try {
          const res = await signInWithCredential(firebaseAuth, GoogleAuthProvider.credential(idToken));
          const fu = res.user;
          const mail = fu.email ?? '';
          const name = fu.displayName || mail.split('@')[0] || 'Usuário';
          await persist({ role: roleFor(mail), name, email: mail, initials: initialsOf(name), avatarUri: fu.photoURL || undefined });
          return true;
        } catch {
          return false;
        }
      },
      signInAs: async (role) => persist(DEMO_USERS[role]),
      // Login por e-mail/senha via Firebase Auth. Nenhuma senha ou hash vive no app.
      signInWithPassword: async (email, password) => {
        if (!firebaseAuth) return false;
        try {
          const res = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
          const fu = res.user;
          const mail = fu.email ?? email.trim();
          const name = fu.displayName || mail.split('@')[0];
          await persist({ role: roleFor(mail), name, email: mail, initials: initialsOf(name), avatarUri: fu.photoURL || undefined });
          return true;
        } catch {
          return false;
        }
      },
      // Recuperação de senha REAL (e-mail do Firebase). Falha silenciosa de propósito:
      // não revelamos se a conta existe (evita enumeração de usuários).
      requestPasswordReset: async (email) => {
        if (!firebaseAuth) return;
        try {
          await sendPasswordResetEmail(firebaseAuth, email.trim());
        } catch {
          /* silencioso por segurança */
        }
      },
      setAvatar: async (uri) => { if (user) await persist({ ...user, avatarUri: uri ?? undefined }); },
      // Encerra TAMBÉM a sessão do Firebase — sem isso o acesso ao banco continuaria
      // válido após "sair da conta".
      signOut: async () => {
        try {
          if (firebaseAuth) await firebaseSignOut(firebaseAuth);
        } catch {
          /* ignore */
        }
        await persist(null);
      },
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
