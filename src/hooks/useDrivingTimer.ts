import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import {
  initialDriveState, startDriving, pauseDriving, endJourney, warningTimes, fmtDuration,
  type DriveState,
} from '@/services/driveLog';

const KEY = '@trackwise/driveState';
// Notificação local precisa do módulo nativo (não existe no Expo Go).
const CAN_NOTIFY = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

/**
 * Agenda os avisos de parada no próprio Android. Como ficam no sistema,
 * tocam mesmo com o app fechado e o celular bloqueado. Prefixo "drive:" para
 * não apagar os lembretes de contas e documentos.
 */
async function reschedule(s: DriveState, now: number): Promise<boolean> {
  if (!CAN_NOTIFY) return false;
  try {
    const n = await import('@/services/notifications');
    await n.cancelByPrefix('drive:');
    const w = warningTimes(s, now);
    if (!w.length) return true;
    const ok = await n.ensureDriveNotifications();
    if (!ok) return false;
    for (const x of w) {
      const limite = x.minutesLeft === 0;
      await n.scheduleAt(
        limite ? '🛑 PARE AGORA — limite de 5h30 ao volante' : `⚠️ Faltam ${x.minutesLeft} min para o limite de direção`,
        limite
          ? 'Você atingiu 5h30 dirigindo sem parar. Pare em local seguro e descanse pelo menos 30 minutos (Lei 13.103).'
          : `Procure um local seguro para parar. Ao parar, toque em "Pausa" no Trackwise.`,
        new Date(x.at),
        { kind: 'drive', minutesLeft: x.minutesLeft },
        `drive:${x.minutesLeft}`,
        n.DRIVE_CHANNEL,
      );
    }
    return true;
  } catch {
    return false;
  }
}

/** Controle de jornada do motorista com avisos de parada (Lei 13.103). */
export function useDrivingTimer() {
  const [state, setState] = useState<DriveState>(() => initialDriveState(Date.now()));
  const [now, setNow] = useState(Date.now());
  const [loaded, setLoaded] = useState(false);
  const [notifyOk, setNotifyOk] = useState<boolean | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Restaura o estado salvo (o motorista pode ter fechado o app dirigindo).
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(async (v) => {
        if (v) {
          const s: DriveState = JSON.parse(v);
          setState(s);
          if (s.mode === 'driving') setNotifyOk(await reschedule(s, Date.now()));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  // Relógio da tela: a cada 30 s e ao voltar para o app.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30 * 1000);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') setNow(Date.now()); });
    return () => { clearInterval(t); sub.remove(); };
  }, []);

  const apply = useCallback(async (fn: (s: DriveState, t: number) => DriveState) => {
    const t = Date.now();
    const next = fn(stateRef.current, t);
    setState(next);
    setNow(t);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    const ok = await reschedule(next, t);
    if (next.mode === 'driving') setNotifyOk(ok);
    return next;
  }, []);

  return {
    state,
    now,
    loaded,
    /** false = permissão de notificação negada (os avisos não vão tocar). */
    notifyOk,
    start: () => apply(startDriving),
    pause: () => apply(pauseDriving),
    end: () => apply(endJourney),
    fmt: fmtDuration,
  };
}
