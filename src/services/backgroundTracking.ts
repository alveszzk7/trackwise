import AsyncStorage from '@react-native-async-storage/async-storage';
import { dbUpdateVehiclePosition, setDbCompany } from '@/services/db';
import { firebaseAuth } from '@/services/firebase';

/**
 * Rastreio em SEGUNDO PLANO durante a viagem: continua enviando a posição do
 * caminhão para a central mesmo com o app minimizado ou fechado (Android mostra
 * a notificação fixa "Trackwise · viagem em andamento", exigida pelo sistema).
 *
 * Liga ao iniciar a viagem e desliga só ao ENCERRAR a viagem.
 *
 * Precisa do módulo nativo expo-task-manager (APK a partir de 08/12/2026). Nos
 * aparelhos com APK antigo o módulo não existe: tudo aqui vira "não suportado"
 * e o app segue rastreando só com a tela aberta — sem travar.
 */
export const BG_TASK = 'trackwise-trip-location';
const CFG_KEY = '@trackwise/bgTracking';
const LAST_PUSH_KEY = '@trackwise/bgLastPush';
const MIN_PUSH_MS = 15_000; // no máximo uma posição a cada 15 s

type Cfg = { vehicleId: string; companyId: string };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let TaskManager: any = null;
try {
  // require dentro do try: no APK antigo o módulo nativo não existe e o import lançaria erro.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  TaskManager = require('expo-task-manager');
} catch {
  TaskManager = null;
}

/** true quando este APK consegue rastrear com o app fechado. */
export const backgroundSupported = !!TaskManager;

type LocData = { locations?: { coords: { latitude: number; longitude: number; speed: number | null }; timestamp: number }[] };

// A tarefa precisa ser registrada no escopo global, logo na abertura do bundle
// (inclusive quando o Android acorda o app só para entregar a posição).
if (TaskManager && !TaskManager.isTaskDefined?.(BG_TASK)) {
  TaskManager.defineTask(BG_TASK, async ({ data, error }: { data?: LocData; error?: unknown }) => {
    if (error || !data?.locations?.length) return;
    try {
      const raw = await AsyncStorage.getItem(CFG_KEY);
      const cfg: Cfg | null = raw ? JSON.parse(raw) : null;
      if (!cfg?.vehicleId || !cfg.companyId) return;
      const now = Date.now();
      const last = Number(await AsyncStorage.getItem(LAST_PUSH_KEY)) || 0;
      if (now - last < MIN_PUSH_MS) return;
      await AsyncStorage.setItem(LAST_PUSH_KEY, String(now));

      const loc = data.locations[data.locations.length - 1];
      const speed = loc.coords.speed;
      // Em segundo plano o app pode ter acabado de "acordar": espera o login restaurar.
      if (firebaseAuth) await firebaseAuth.authStateReady();
      if (!firebaseAuth?.currentUser) return;
      setDbCompany(cfg.companyId);
      await dbUpdateVehiclePosition(
        cfg.vehicleId,
        loc.coords.latitude,
        loc.coords.longitude,
        speed != null && speed >= 0 ? speed * 3.6 : null,
        new Date(loc.timestamp || now).toISOString(),
      );
    } catch {
      // sem internet: tenta de novo na próxima posição
    }
  });
}

/**
 * Liga o envio em segundo plano. Devolve:
 *  - 'on'           rastreando mesmo com o app fechado
 *  - 'denied'       a pessoa não liberou "Permitir o tempo todo"
 *  - 'unsupported'  APK antigo (só rastreia com o app aberto)
 */
export async function startBackgroundTracking(vehicleId: string, companyId: string): Promise<'on' | 'denied' | 'unsupported'> {
  if (!TaskManager || !vehicleId || !companyId) return 'unsupported';
  try {
    const Location = await import('expo-location');
    const fg = await Location.requestForegroundPermissionsAsync();
    if (fg.status !== 'granted') return 'denied';
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') return 'denied';
    await AsyncStorage.setItem(CFG_KEY, JSON.stringify({ vehicleId, companyId } satisfies Cfg));
    const running = await Location.hasStartedLocationUpdatesAsync(BG_TASK).catch(() => false);
    if (running) return 'on';
    await Location.startLocationUpdatesAsync(BG_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: MIN_PUSH_MS,
      distanceInterval: 25,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      activityType: Location.ActivityType.AutomotiveNavigation,
      foregroundService: {
        notificationTitle: 'Trackwise · viagem em andamento',
        notificationBody: 'Enviando a posição do caminhão para a central. Encerre a viagem no app para parar.',
        notificationColor: '#3355FF',
        killServiceOnDestroy: false,
      },
    });
    return 'on';
  } catch {
    return 'unsupported';
  }
}

/** Desliga ao encerrar a viagem. */
export async function stopBackgroundTracking(): Promise<void> {
  await AsyncStorage.multiRemove([CFG_KEY, LAST_PUSH_KEY]).catch(() => {});
  if (!TaskManager) return;
  try {
    const Location = await import('expo-location');
    if (await Location.hasStartedLocationUpdatesAsync(BG_TASK)) await Location.stopLocationUpdatesAsync(BG_TASK);
  } catch {
    /* já parado */
  }
}
