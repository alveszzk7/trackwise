import { firebaseAuth } from '@/services/firebase';
import { AI_BASE_URL } from './aiConfig';
import type { DriverEvaluation } from './driverScore';

/** Texto gerado pela IA a partir das métricas (a nota continua sendo por regras). */
export type DriverInsight = { resumo: string; dicas: string[] };

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

/** Assistente do motorista: envia o histórico e recebe a resposta da IA. */
export async function askAssistant(messages: ChatMessage[]): Promise<string> {
  if (!AI_BASE_URL) throw new Error('IA não configurada');
  const user = firebaseAuth?.currentUser;
  const idToken = user ? await user.getIdToken() : null;
  if (!idToken) throw new Error('sessão inválida');

  const res = await fetch(`${AI_BASE_URL.replace(/\/$/, '')}/ai/assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken, messages: messages.slice(-10) }),
  });
  if (!res.ok) throw new Error(`ia ${res.status}`);
  const data = await res.json();
  return String(data?.reply ?? '');
}

/**
 * Pede ao servidor de IA (Grok ou Gemini) a avaliação em texto de um motorista.
 * Envia o ID token do Firebase do usuário logado — a chave do Gemini fica só
 * no servidor. Lança erro se a IA não estiver configurada ou sem sessão.
 */
export async function generateDriverInsight(ev: DriverEvaluation): Promise<DriverInsight> {
  if (!AI_BASE_URL) throw new Error('IA não configurada');

  const user = firebaseAuth?.currentUser;
  const idToken = user ? await user.getIdToken() : null;
  if (!idToken) throw new Error('sessão inválida');

  const res = await fetch(`${AI_BASE_URL.replace(/\/$/, '')}/ai/driver`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken, evaluation: ev }),
  });
  if (!res.ok) throw new Error(`ia ${res.status}`);

  const data = await res.json();
  return {
    resumo: String(data?.resumo ?? ''),
    dicas: Array.isArray(data?.dicas) ? data.dicas.map(String) : [],
  };
}
