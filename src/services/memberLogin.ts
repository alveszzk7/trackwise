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
