import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { dbEnabled, dbLogEvent } from './db';

/**
 * Registro de atividades — eventos do APP (o que acontece dentro do banco, como
 * lançamentos e cadastros, já é registrado pelo próprio servidor).
 *
 * Nunca trava a tela: grava em segundo plano e, sem internet, guarda numa fila
 * pequena no aparelho que sobe na próxima vez. Nunca registra senha nem token.
 */
export type AppEvent =
  | 'session.login'
  | 'session.logout'
  | 'session.expired'
  | 'app.error'
  | 'report.export'
  | 'privacy.view'
  | 'privacy.deletion_request'
  | 'privacy.data_request';

type Pending = { action: AppEvent; target: string; detail: string; companyId: string };

const QUEUE_KEY = '@trackwise/auditQueue';
const MAX_QUEUE = 50;
const platform = `${Platform.OS} ${String(Platform.Version ?? '')}`.trim().slice(0, 40);
const appVersion = String(Constants.expoConfig?.version ?? '—').slice(0, 40);

let companyId: string | null = null;

/** Chamado pelo AuthContext ao entrar/sair; também tenta esvaziar a fila. */
export function setAuditCompany(id: string | null) {
  companyId = id;
  if (id) flushQueue();
}

async function send(p: Pending) {
  await dbLogEvent({ action: p.action, target: p.target, detail: p.detail, platform, appVersion });
}

async function enqueue(p: Pending) {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    const q: Pending[] = raw ? JSON.parse(raw) : [];
    q.push(p);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE)));
  } catch { /* sem armazenamento: perde o evento, não a tela */ }
}

let flushing = false;
async function flushQueue() {
  if (flushing || !dbEnabled) return;
  flushing = true;
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    const q: Pending[] = raw ? JSON.parse(raw) : [];
    // Só sobe o que é da empresa da sessão atual; o resto continua guardado.
    const mine = q.filter((p) => p.companyId === companyId);
    const keep = q.filter((p) => p.companyId !== companyId);
    for (const p of mine) {
      try { await send(p); } catch { keep.push(p); }
    }
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(keep.slice(-MAX_QUEUE)));
  } catch { /* ignore */ } finally {
    flushing = false;
  }
}

// Teto de eventos por minuto: um defeito em loop no app não pode inundar o
// registro e esconder o que importa (o servidor não tem limite de taxa).
const MAX_PER_MINUTE = 30;
let windowStart = 0;
let inWindow = 0;
function allowed(): boolean {
  const now = Date.now();
  if (now - windowStart > 60_000) { windowStart = now; inWindow = 0; }
  inWindow += 1;
  return inWindow <= MAX_PER_MINUTE;
}

/** Registra um evento do app. Fogo-e-esquece: nunca lança erro. */
export function logEvent(action: AppEvent, target = '', detail = '') {
  if (!dbEnabled || !companyId || !allowed()) return Promise.resolve();
  const p: Pending = { action, target: target.slice(0, 200), detail: detail.slice(0, 1000), companyId };
  return send(p).catch(() => enqueue(p));
}

// ---- erros do app -------------------------------------------------------------

let errorsThisSession = 0;
const MAX_ERRORS_PER_SESSION = 10; // evita inundar o registro se algo entrar em loop

/** Registra um erro inesperado (mensagem + começo da pilha). */
export function logError(err: unknown, where = '') {
  if (errorsThisSession >= MAX_ERRORS_PER_SESSION) return;
  errorsThisSession += 1;
  const e = err instanceof Error ? err : new Error(String(err));
  const stack = (e.stack ?? '').split('\n').slice(0, 6).join('\n');
  logEvent('app.error', where || e.name, `${e.message}\n${stack}`);
}

let installed = false;
/** Captura erros não tratados de JavaScript e manda para o registro. */
export function installGlobalErrorLogging() {
  if (installed) return;
  installed = true;
  const g = globalThis as unknown as { ErrorUtils?: { getGlobalHandler: () => (e: unknown, fatal?: boolean) => void; setGlobalHandler: (h: (e: unknown, fatal?: boolean) => void) => void } };
  const eu = g.ErrorUtils;
  if (!eu) return;
  const previous = eu.getGlobalHandler();
  eu.setGlobalHandler((error, isFatal) => {
    logError(error, isFatal ? 'erro fatal' : 'erro não tratado');
    previous(error, isFatal);
  });
}
