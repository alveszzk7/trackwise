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

/** Agenda uma notificação para uma data futura. Datas no passado são ignoradas. */
export async function scheduleAt(title: string, body: string, date: Date, data?: Record<string, unknown>): Promise<void> {
  if (!(date instanceof Date) || Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
    });
  } catch {
    /* ignore */
  }
}

/** Limpa os agendamentos (usado antes de reagendar os lembretes de vencimento). */
export async function cancelAllScheduled(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    /* ignore */
  }
}
