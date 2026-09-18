/**
 * Fila offline-first (Resiliência).
 * Registros de viagem, hodômetro e lançamentos são salvos localmente quando
 * não há conexão e sincronizados com a API automaticamente ao reconectar.
 *
 * Implementação de referência usando AsyncStorage. Em produção, considere
 * WatermelonDB ou expo-sqlite para volume maior, e NetInfo para detectar rede.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from './config';

const QUEUE_KEY = '@trackwise/outbox';

export type QueuedOp = {
  id: string;
  method: string;
  path: string;
  body: unknown;
  createdAt: number;
  synced: boolean;
};

async function readQueue(): Promise<QueuedOp[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedOp[]) : [];
  } catch {
    return [];
  }
}

async function writeQueue(q: QueuedOp[]) {
  try {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(q));
  } catch {
    /* ignore */
  }
}

/** Enfileira uma escrita. Tenta sincronizar de imediato; se falhar, fica pendente. */
export async function enqueue(method: string, path: string, body: unknown): Promise<QueuedOp> {
  const op: QueuedOp = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    method,
    path,
    body,
    createdAt: Date.now(),
    synced: false,
  };
  const q = await readQueue();
  q.push(op);
  await writeQueue(q);
  // tenta sincronizar em background (não bloqueia a UI)
  void sync();
  return op;
}

/** Envia todas as operações pendentes. Chame ao reconectar (NetInfo). */
export async function sync(): Promise<{ sent: number; pending: number }> {
  const q = await readQueue();
  const pending = q.filter((o) => !o.synced);
  let sent = 0;
  for (const op of pending) {
    try {
      const res = await fetch(`${BASE_URL}${op.path}`, {
        method: op.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(op.body),
      });
      if (res.ok) {
        op.synced = true;
        sent++;
      }
    } catch {
      break; // sem rede: para e tenta depois
    }
  }
  const remaining = q.filter((o) => !o.synced);
  await writeQueue(remaining);
  return { sent, pending: remaining.length };
}

export async function pendingCount(): Promise<number> {
  return (await readQueue()).filter((o) => !o.synced).length;
}
