import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithCredential,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import * as Crypto from 'expo-crypto';
import { firebaseAuth } from '@/services/firebase';
import { dbAcceptPrivacy, dbClaimFoundingCompany, dbCreateCompany, dbMyMemberships, setDbCompany } from '@/services/db';
import { logEvent, setAuditCompany } from '@/services/audit';
import { PRIVACY_VERSION } from '@/legal/privacy';
import {
  canAccess, canDo, isRole, sessionExpired, ROLE_SECTIONS,
  type Capability, type Role, type Section,
} from '@/services/permissions';

export type { Role, Section, Capability };

/**
 * Controle de acesso — perfis: Administrador, Gestor de Frota, Financeiro e
 * Operador/Motorista. O CARGO vem do cadastro de membro no banco (tabela
 * Member), não do app: só entra quem o administrador convidou na Equipe.
 */
export type TabKey = 'home' | 'operacao' | 'frota' | 'm2m' | 'financeiro' | 'motorista' | 'ia' | 'usuarios' | 'perfil';

export type User = {
  role: Role;
  name: string;
  email: string;
  initials: string;
  avatarUri?: string;
  companyId: string;
  companyName: string;
  /** Versão da Política de Privacidade aceita (LGPD). Diferente da atual = pede aceite. */
  privacyVersion?: string | null;
  /** Todas as empresas em que a pessoa está ativa (para trocar no Perfil). */
  companies?: { id: string; name: string; role: Role }[];
};

type RoleConfig = {
  name: string;
  short: string;
  tabs: TabKey[];
  sections: Section[];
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
    tabs: ['home', 'operacao', 'frota', 'm2m', 'ia', 'usuarios', 'perfil'],
    sections: ROLE_SECTIONS.gestor,
    home: 'home',
  },
  financeiro: {
    name: 'Financeiro',
    short: 'Financeiro',
    tabs: ['home', 'financeiro', 'ia', 'perfil'],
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

/** Dono da empresa: na primeira entrada, cria a empresa e vira administrador. */
export const OWNER_EMAIL = 'kauealves584@gmail.com';

/**
 * Fase de testes: só estes logins podem usar "Ver como" (trocar a VISÃO do app
 * para gestor, financeiro ou motorista). É só a tela que muda — o servidor
 * continua usando o cargo real da pessoa, então isso nunca dá mais acesso.
 */
export const PREVIEW_EMAILS: string[] = [OWNER_EMAIL, 'vinicius.freira1@alunos.unis.edu.br']; // sempre em minúsculas

/** Resultado de uma tentativa de login (a tela de login mostra a mensagem certa). */
export type AuthResult = 'ok' | 'invalid' | 'no-access' | 'verify-email' | 'error';

/** Texto mostrado ao usuário para cada recusa de login. */
export const AUTH_MESSAGES: Record<Exclude<AuthResult, 'ok'>, string> = {
  invalid: 'E-mail ou senha inválidos. Primeiro acesso? Toque em "Criar conta". Se você entrava pelo Google, use "Entrar com Google".',
  'no-access': 'Seu e-mail ainda não tem acesso. Peça ao administrador da empresa para te convidar na tela Equipe.',
  'verify-email': 'Confirme seu e-mail antes de entrar. Enviamos um link para a sua caixa de entrada.',
  error: 'Não foi possível entrar agora. Verifique a internet e tente de novo.',
};

/** Resultado do "primeiro acesso" (criar a própria senha). */
export type CreatePasswordResult = 'sent' | 'exists' | 'weak' | 'invalid-email' | 'error';

export const CREATE_PASSWORD_MESSAGES: Record<Exclude<CreatePasswordResult, 'sent'>, string> = {
  exists: 'Esse e-mail já tem conta. Entre com o Google ou use "Esqueceu a senha?" para criar uma nova.',
  weak: 'Senha fraca. Use pelo menos 8 caracteres, com letra e número.',
  'invalid-email': 'E-mail inválido. Confira o endereço.',
  error: 'Não foi possível criar a senha agora. Verifique a internet e tente de novo.',
};

/** Resultado do cadastro de uma empresa nova (self-service, com código). */
export type CreateCompanyResult =
  | 'ok' | 'invalid' | 'verify-email' | 'bad-code' | 'used-code' | 'error';

export const CREATE_COMPANY_MESSAGES: Record<Exclude<CreateCompanyResult, 'ok'>, string> = {
  invalid: 'E-mail ou senha incorretos. Crie a senha primeiro, no passo anterior.',
  'verify-email': 'Confirme seu e-mail antes de criar a empresa. Reenviamos o link para a sua caixa de entrada.',
  'bad-code': 'Código de ativação inválido. Confira com quem te vendeu o acesso.',
  'used-code': 'Este código de ativação já foi usado.',
  error: 'Não foi possível criar a empresa agora. Verifique a internet e tente de novo.',
};

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase();

type AuthValue = {
  user: User | null;
  ready: boolean;
  config: RoleConfig | null;
  /** Seção de dados visível na home (finance/fleet). */
  can: (section: Section) => boolean;
  /** Ação permitida para o cargo (ver services/permissions.ts). */
  canDo: (cap: Capability) => boolean;
  /** Motivo do último logout automático (sessão expirada, acesso removido). */
  notice: string | null;
  clearNotice: () => void;
  signInWithGoogleCredential: (idToken: string) => Promise<AuthResult>;
  signInWithPassword: (email: string, password: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<void>;
  /** Primeiro acesso: cria a conta com a senha escolhida e manda o link de confirmação. */
  createPassword: (email: string, password: string) => Promise<CreatePasswordResult>;
  /** Cadastro self-service: entra com a conta já criada e abre a empresa (com código de ativação). */
  createCompany: (email: string, password: string, data: { name: string; cnpj?: string; code: string; adminName?: string }) => Promise<CreateCompanyResult>;
  setAvatar: (uri: string | null) => Promise<void>;
  /** true quando a pessoa ainda precisa aceitar a versão atual da política. */
  needsPrivacy: boolean;
  /** Registra no servidor o aceite da versão atual da Política de Privacidade. */
  acceptPrivacy: () => Promise<void>;
  /** Cargo REAL no banco (o `user.role` pode estar trocado pelo "Ver como"). */
  realRole: Role | null;
  /** true para os logins de teste (PREVIEW_EMAILS). */
  canPreview: boolean;
  /** Cargo simulado no "Ver como" (null = visão normal). */
  previewRole: Role | null;
  setPreviewRole: (role: Role | null) => Promise<void>;
  /** Troca para outra empresa em que a pessoa também está (Perfil → Empresa). */
  switchCompany: (companyId: string) => Promise<boolean>;
  /** Modo demonstração (só logins de teste): telas usam dados fictícios em memória. */
  demoMode: boolean;
  setDemoMode: (on: boolean) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthCtx = createContext<AuthValue | null>(null);
const STORAGE_KEY = '@trackwise/user';
const ACTIVE_KEY = '@trackwise/lastActive';
const PREVIEW_KEY = '@trackwise/previewRole';
const DEMO_KEY = '@trackwise/demoMode';
/** Última empresa escolhida por e-mail (fica mesmo após sair: é só preferência). */
const companyKey = (email: string) => `@trackwise/lastCompany:${email}`;
/** O servidor às vezes devolve UUID sem hífens: compara normalizado. */
const sameId = (a?: string | null, b?: string | null) =>
  !!a && !!b && a.replace(/-/g, '').toLowerCase() === b.replace(/-/g, '').toLowerCase();

/** Espera o Firebase restaurar a sessão salva (onAuthStateChanged dispara 1x). */
function waitForFirebaseUser(): Promise<FirebaseUser | null> {
  return new Promise((resolve) => {
    if (!firebaseAuth) return resolve(null);
    const unsub = onAuthStateChanged(firebaseAuth, (u) => { unsub(); resolve(u); });
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewRole, setPreview] = useState<Role | null>(null);
  // Demonstração começa LIGADA para os logins de teste (até a pessoa desligar).
  const [demoPref, setDemoPref] = useState(true);
  const userRef = useRef<User | null>(null);
  userRef.current = user; // sempre o usuário REAL (tempo de sessão usa o cargo real)

  const persist = useCallback(async (u: User | null) => {
    setDbCompany(u?.companyId ?? null);
    setAuditCompany(u?.companyId ?? null);
    setUser(u);
    if (u) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      await AsyncStorage.setItem(ACTIVE_KEY, String(Date.now()));
      await AsyncStorage.setItem(companyKey(u.email), u.companyId);
    } else {
      // Saiu: "Ver como" e demonstração não podem sobrar para o próximo login.
      setPreview(null);
      setDemoPref(true);
      await AsyncStorage.multiRemove([STORAGE_KEY, ACTIVE_KEY, PREVIEW_KEY, DEMO_KEY]);
    }
  }, []);

  // "Ver como" sobrevive a fechar o app (útil nos testes); some ao sair da conta.
  useEffect(() => {
    AsyncStorage.getItem(PREVIEW_KEY)
      .then((v) => { if (v && isRole(v)) setPreview(v); })
      .catch(() => {});
    AsyncStorage.getItem(DEMO_KEY)
      .then((v) => { if (v === '0') setDemoPref(false); })
      .catch(() => {});
  }, []);

  const endSession = useCallback(async (reason: string | null) => {
    // Registra antes de sair (depois do signOut não há mais token). No máximo 3 s.
    if (userRef.current) {
      const ev = reason?.includes('expirou') ? 'session.expired' : 'session.logout';
      await Promise.race([logEvent(ev, '', reason ?? ''), new Promise((r) => setTimeout(r, 3000))]);
    }
    try {
      if (firebaseAuth) await firebaseSignOut(firebaseAuth);
    } catch {
      /* ignore */
    }
    await persist(null);
    setNotice(reason);
  }, [persist]);

  /**
   * Descobre o cargo do usuário no banco. Sem cadastro ativo = sem acesso.
   * O dono, na primeira vez, cria a empresa (e migra os dados que já tinha).
   */
  const resolveMember = useCallback(async (fu: FirebaseUser): Promise<{ result: AuthResult; user?: User }> => {
    const email = (fu.email ?? '').trim().toLowerCase();
    if (!email) return { result: 'no-access' };
    if (!fu.emailVerified) {
      try { await sendEmailVerification(fu); } catch { /* já enviado recentemente */ }
      return { result: 'verify-email' };
    }

    let list = await dbMyMemberships();
    if (!list.some((m) => m.active) && email === OWNER_EMAIL) {
      await dbClaimFoundingCompany();
      list = await dbMyMemberships();
    }
    const actives = list.filter((x) => x.active && isRole(x.role));
    if (!actives.length) return { result: 'no-access' };
    // Quem está em mais de uma empresa entra na que estava usando (sessão atual
    // ou a última escolhida neste aparelho) — não na que o servidor listar primeiro.
    let preferred = userRef.current?.email === email ? userRef.current.companyId : null;
    if (!preferred) preferred = await AsyncStorage.getItem(companyKey(email)).catch(() => null);
    const m = actives.find((x) => sameId(x.company.id, preferred)) ?? actives[0];

    const name = m.name || fu.displayName || email.split('@')[0];
    return {
      result: 'ok',
      user: {
        role: m.role as Role,
        name,
        email,
        initials: initialsOf(name),
        avatarUri: userRef.current?.avatarUri ?? fu.photoURL ?? undefined,
        companyId: m.company.id,
        companyName: m.company.name,
        privacyVersion: m.privacyVersion ?? null,
        companies: actives.map((x) => ({ id: x.company.id, name: x.company.name, role: x.role as Role })),
      },
    };
  }, []);

  const finishSignIn = useCallback(async (fu: FirebaseUser): Promise<AuthResult> => {
    try {
      const { result, user: u } = await resolveMember(fu);
      if (result !== 'ok' || !u) {
        try { if (firebaseAuth) await firebaseSignOut(firebaseAuth); } catch { /* ignore */ }
        return result;
      }
      setNotice(null);
      await persist(u);
      logEvent('session.login', fu.providerData[0]?.providerId === 'google.com' ? 'Google' : 'e-mail e senha');
      return 'ok';
    } catch {
      try { if (firebaseAuth) await firebaseSignOut(firebaseAuth); } catch { /* ignore */ }
      return 'error';
    }
  }, [persist, resolveMember]);

  // Abertura do app: restaura a sessão, aplica o tempo limite e confere o cargo
  // no banco (assim um acesso desativado ou um cargo alterado vale na hora).
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const saved: User | null = raw ? JSON.parse(raw) : null;
        // Sessões antigas (antes das regras) não têm empresa: pede login de novo.
        if (!saved || !saved.companyId || !isRole(saved.role)) {
          if (saved) await endSession('Faça login novamente para continuar.');
          return;
        }
        const last = Number(await AsyncStorage.getItem(ACTIVE_KEY));
        if (sessionExpired(saved.role, last, Date.now())) {
          await endSession('Sua sessão expirou por inatividade. Entre novamente.');
          return;
        }
        setDbCompany(saved.companyId);
        setAuditCompany(saved.companyId);
        if (alive) { setUser(saved); setReady(true); } // abre já; a conferência abaixo roda em seguida

        const fu = await waitForFirebaseUser();
        if (!fu) {
          await endSession('Faça login novamente para continuar.');
          return;
        }
        try {
          const { result, user: fresh } = await resolveMember(fu);
          if (result === 'ok' && fresh) await persist({ ...fresh, avatarUri: saved.avatarUri ?? fresh.avatarUri });
          else if (result === 'no-access') await endSession('Seu acesso foi removido. Fale com o administrador.');
        } catch {
          // sem internet: mantém a sessão salva (offline-first); confere na próxima abertura
        }
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => { alive = false; };
  }, [endSession, persist, resolveMember]);

  // Tempo de sessão por inatividade: marca quando o app sai da tela e, ao
  // voltar, encerra se passou do limite do cargo.
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (s: AppStateStatus) => {
      const u = userRef.current;
      if (!u) return;
      if (s === 'background' || s === 'inactive') {
        await AsyncStorage.setItem(ACTIVE_KEY, String(Date.now()));
      } else if (s === 'active') {
        const last = Number(await AsyncStorage.getItem(ACTIVE_KEY));
        if (sessionExpired(u.role, last, Date.now())) {
          await endSession('Sua sessão expirou por inatividade. Entre novamente.');
        } else {
          await AsyncStorage.setItem(ACTIVE_KEY, String(Date.now()));
        }
      }
    });
    return () => sub.remove();
  }, [endSession]);

  const canPreview = !!user && PREVIEW_EMAILS.includes(user.email.toLowerCase());
  const activePreview = canPreview && previewRole && previewRole !== user?.role ? previewRole : null;
  // O app inteiro (abas, telas, permissões de tela) enxerga o cargo efetivo.
  const viewUser = useMemo<User | null>(
    () => (user && activePreview ? { ...user, role: activePreview } : user),
    [user, activePreview],
  );

  const value = useMemo<AuthValue>(
    () => ({
      user: viewUser,
      ready,
      config: viewUser ? ROLE_CONFIG[viewUser.role] : null,
      can: (section) => canAccess(viewUser?.role, section),
      canDo: (cap) => canDo(viewUser?.role, cap),
      realRole: user?.role ?? null,
      canPreview,
      previewRole: activePreview,
      setPreviewRole: async (role) => {
        const next = role && role !== user?.role ? role : null;
        setPreview(next);
        try {
          if (next) await AsyncStorage.setItem(PREVIEW_KEY, next);
          else await AsyncStorage.removeItem(PREVIEW_KEY);
        } catch { /* só conveniência de teste */ }
      },
      switchCompany: async (id) => {
        const fu = firebaseAuth?.currentUser;
        if (!user || !fu || sameId(id, user.companyId)) return false;
        try {
          await AsyncStorage.setItem(companyKey(user.email), id);
          // Confere no servidor (cargo e acesso podem ter mudado) antes de trocar.
          userRef.current = { ...user, companyId: id };
          const { result, user: next } = await resolveMember(fu);
          if (result !== 'ok' || !next || !sameId(next.companyId, id)) { userRef.current = user; return false; }
          await persist({ ...next, avatarUri: user.avatarUri ?? next.avatarUri });
          logEvent('session.login', 'troca de empresa');
          return true;
        } catch {
          userRef.current = user;
          return false;
        }
      },
      demoMode: canPreview && demoPref,
      setDemoMode: async (on) => {
        setDemoPref(on);
        try { await AsyncStorage.setItem(DEMO_KEY, on ? '1' : '0'); } catch { /* idem */ }
      },
      notice,
      clearNotice: () => setNotice(null),
      // Login Google: troca o id_token do Google por sessão do Firebase.
      signInWithGoogleCredential: async (idToken) => {
        if (!firebaseAuth) return 'error';
        try {
          const res = await signInWithCredential(firebaseAuth, GoogleAuthProvider.credential(idToken));
          return await finishSignIn(res.user);
        } catch {
          return 'error';
        }
      },
      // Login por e-mail/senha via Firebase Auth. Nenhuma senha ou hash vive no app.
      signInWithPassword: async (email, password) => {
        if (!firebaseAuth) return 'error';
        try {
          const res = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
          return await finishSignIn(res.user);
        } catch {
          return 'invalid';
        }
      },
      // Recuperação de senha. Falha silenciosa de propósito (não revela se a conta existe).
      requestPasswordReset: async (email) => {
        if (!firebaseAuth) return;
        try {
          await sendPasswordResetEmail(firebaseAuth, email.trim());
        } catch {
          /* silencioso por segurança */
        }
      },
      // Primeiro acesso. Criar a conta NÃO dá acesso a nada: a entrada continua
      // exigindo e-mail confirmado + convite ativo na Equipe (checado no servidor).
      createPassword: async (email, password) => {
        if (!firebaseAuth) return 'error';
        try {
          const res = await createUserWithEmailAndPassword(firebaseAuth, email.trim().toLowerCase(), password);
          try { await sendEmailVerification(res.user); } catch { /* reenviado no próximo login */ }
          try { await firebaseSignOut(firebaseAuth); } catch { /* ignore */ }
          return 'sent';
        } catch (e: any) {
          const code = String(e?.code ?? '');
          if (code.includes('email-already-in-use')) return 'exists';
          if (code.includes('weak-password')) return 'weak';
          if (code.includes('invalid-email')) return 'invalid-email';
          return 'error';
        }
      },
      // Cadastro de uma empresa nova. A conta (e-mail + senha) já foi criada no
      // passo "criar senha"; aqui a pessoa entra e abre a empresa com o código
      // de ativação. O código e a criação são validados no servidor.
      createCompany: async (email, password, data) => {
        if (!firebaseAuth) return 'error';
        let fu: FirebaseUser;
        try {
          const res = await signInWithEmailAndPassword(firebaseAuth, email.trim().toLowerCase(), password);
          fu = res.user;
        } catch {
          return 'invalid';
        }
        if (!fu.emailVerified) {
          try { await sendEmailVerification(fu); } catch { /* reenviado depois */ }
          try { await firebaseSignOut(firebaseAuth); } catch { /* ignore */ }
          return 'verify-email';
        }
        try {
          // Já é membro de alguma empresa? Então só entra (não gasta um código).
          const existing = await dbMyMemberships();
          if (!existing.some((m) => m.active)) {
            await dbCreateCompany({
              companyId: Crypto.randomUUID(),
              name: data.name.trim(),
              cnpj: data.cnpj?.trim() || null,
              code: data.code.trim().toUpperCase(),
              adminName: data.adminName?.trim() || fu.displayName || null,
            });
          }
          const r = await finishSignIn(fu);
          return r === 'ok' ? 'ok' : 'error';
        } catch (e: any) {
          const msg = String(e?.message ?? '');
          try { if (firebaseAuth) await firebaseSignOut(firebaseAuth); } catch { /* ignore */ }
          if (msg.includes('já foi usado')) return 'used-code';
          if (msg.includes('inválido') || msg.includes('ativação')) return 'bad-code';
          return 'error';
        }
      },
      setAvatar: async (uri) => { if (user) await persist({ ...user, avatarUri: uri ?? undefined }); },
      needsPrivacy: !!user && user.privacyVersion !== PRIVACY_VERSION,
      acceptPrivacy: async () => {
        if (!user) return;
        await dbAcceptPrivacy(PRIVACY_VERSION);
        await persist({ ...user, privacyVersion: PRIVACY_VERSION });
      },
      // Encerra TAMBÉM a sessão do Firebase.
      signOut: async () => endSession(null),
    }),
    [user, viewUser, ready, notice, finishSignIn, persist, endSession, canPreview, activePreview, demoPref, resolveMember],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
