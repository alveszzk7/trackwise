import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

/**
 * Push / notificações locais. expo-notifications é módulo nativo; este arquivo
 * é importado dinamicamente só fora do Expo Go (ver src/hooks/usePush.ts).
 * Push remoto (getExpoPushTokenAsync) exige credenciais FCM configuradas no EAS.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Pede permissão e devolve o Expo push token (ou null). */
export async function registerForPush(): Promise<string | null> {
  if (!Device.isDevice) return null;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('alertas', {
        name: 'Alertas M2M',
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: '#3355FF',
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return null;
    const projectId = (Constants.expoConfig?.extra as any)?.eas?.projectId;
    const token = (await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined)).data;
    return token;
  } catch {
    return null;
  }
}

/** Dispara uma notificação local imediata (ex.: alerta de telemetria). */
export async function notifyLocal(title: string, body: string): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null });
  } catch {
    /* ignore */
  }
}

/**
 * Agenda uma notificação para uma data futura. Datas no passado são ignoradas.
 * `identifier` (opcional) permite cancelar depois só este grupo (ver cancelByPrefix).
 */
export async function scheduleAt(
  title: string,
  body: string,
  date: Date,
  data?: Record<string, unknown>,
  identifier?: string,
  channelId?: string,
): Promise<void> {
  if (!(date instanceof Date) || Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) return;
  try {
    await Notifications.scheduleNotificationAsync({
      ...(identifier ? { identifier } : {}),
      content: { title, body, data, sound: 'default', priority: Notifications.AndroidNotificationPriority.MAX },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        ...(channelId && Platform.OS === 'android' ? { channelId } : {}),
      },
    });
  } catch {
    /* ignore */
  }
}

/** Canal Android dos avisos de jornada: importância máxima, som e vibração. */
export const DRIVE_CHANNEL = 'jornada';

/**
 * Pede permissão de notificação (se ainda não tiver) e garante o canal de
 * jornada. Devolve true se pode notificar.
 */
export async function ensureDriveNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(DRIVE_CHANNEL, {
        name: 'Jornada do motorista',
        description: 'Aviso para parar antes do limite de direção contínua',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 400, 250, 400, 250, 800],
        sound: 'default',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    return status === 'granted';
  } catch {
    return false;
  }
}

/** Limpa TODOS os agendamentos. */
export async function cancelAllScheduled(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    /* ignore */
  }
}

/**
 * Cancela só os agendamentos cujo identifier começa com `prefix`. Assim os
 * lembretes de contas ("due:") e de documentos ("doc:") não apagam uns aos
 * outros ao reagendar.
 */
export async function cancelByPrefix(prefix: string): Promise<void> {
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      all
        .filter((n) => (n.identifier || '').startsWith(prefix))
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch {
    /* ignore */
  }
}
