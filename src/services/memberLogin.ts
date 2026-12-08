import { initializeApp, getApps } from 'firebase/app';
import {
  initializeAuth, getAuth, inMemoryPersistence, createUserWithEmailAndPassword, sendEmailVerification, signOut, type Auth,
} from 'firebase/auth';
import { firebaseConfig, isFirebaseConfigured } from './firebaseConfig';

export type MemberLoginResult = 'created' | 'exists' | 'weak' | 'invalid-email' | 'error';

const APP_NAME = 'member-login';

/**
 * Auth numa instância SEPARADA do Firebase, sem persistência: criar a conta de
 * outra pessoa aqui não troca a sessão do administrador que está logado.
 */
function secondaryAuth(): Auth | null {
  if (!isFirebaseConfigured) return null;
  const app = getApps().find((a) => a.name === APP_NAME) ?? initializeApp(firebaseConfig, APP_NAME);
  try {
    return initializeAuth(app, { persistence: inMemoryPersistence });
  } catch {
    return getAuth(app);
  }
}

/**
 * Cria o login (e-mail + senha inicial) de um membro da Equipe e manda o link
 * de confirmação para o e-mail dele. Não dá acesso a nada sozinho: quem decide
 * o acesso continua sendo o cadastro na Equipe, conferido no servidor.
 */
export async function createMemberLogin(email: string, password: string): Promise<MemberLoginResult> {
  const auth = secondaryAuth();
  if (!auth) return 'error';
  try {
    const res = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    try { await sendEmailVerification(res.user); } catch { /* reenviado no primeiro login */ }
    try { await signOut(auth); } catch { /* sessão só em memória */ }
    return 'created';
  } catch (e: any) {
    const code = String(e?.code ?? '');
    if (code.includes('email-already-in-use')) return 'exists';
    if (code.includes('weak-password')) return 'weak';
    if (code.includes('invalid-email')) return 'invalid-email';
    return 'error';
  }
}

// ---------------------------------------------------------------------------
// Senha provisória (admin/gestor): gerada no SERVIDOR (functions/members.js),
// pois o app não pode trocar a senha de outra pessoa. Não usa e-mail.
// ---------------------------------------------------------------------------
const TEMP_PW_URL = 'https://southamerica-east1-trackwise-49814.cloudfunctions.net/memberPassword';

export type TempPasswordResult = { ok: true; password: string; created: boolean } | { ok: false; error: string };

export async function generateTempPassword(email: string, companyId: string): Promise<TempPasswordResult> {
  const { firebaseAuth } = await import('./firebase');
  const user = firebaseAuth?.currentUser;
  if (!user) return { ok: false, error: 'Entre de novo no app e tente outra vez.' };
  try {
    const idToken = await user.getIdToken();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(TEMP_PW_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify({ email: email.trim().toLowerCase(), companyId }),
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer));
    if (res.status === 404) {
      return { ok: false, error: 'Senha provisória ainda não ativada: falta publicar as funções do servidor (plano Blaze). Por enquanto, use "Enviar link por e-mail".' };
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || typeof data.password !== 'string') return { ok: false, error: data.error || 'Não foi possível gerar a senha agora.' };
    return { ok: true, password: data.password, created: !!data.created };
  } catch {
    return { ok: false, error: 'Sem conexão com o servidor. Verifique a internet e tente de novo.' };
  }
}
