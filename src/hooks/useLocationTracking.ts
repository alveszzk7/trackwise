import { useCallback, useEffect, useRef, useState } from 'react';
import { dbUpdateVehiclePosition } from '@/services/db';

/**
 * "Modo motorista": com o app aberto na viagem, envia o GPS do celular para o
 * banco a cada MIN_PUSH_MS. O mapa da frota (FleetMap) lê essa posição.
 *
 * É rastreamento em PRIMEIRO PLANO (app aberto) — de propósito: não exige
 * permissão de localização em segundo plano nem serviço em background, o que
 * mantém a bateria e a privacidade sob controle. Para rastrear com o app
 * fechado seria preciso um rastreador de hardware (ver opções 2/3 no README).
 *
 * expo-location é importado dinamicamente para não pesar no bundle das telas
 * que não rastreiam.
 */
export type TrackStatus = 'idle' | 'requesting' | 'tracking' | 'denied' | 'error';
export type Fix = { lat: number; lng: number; speedKmh: number | null; heading: number | null; at: string };

const MIN_PUSH_MS = 15000; // grava no banco no máximo a cada 15 s

export function useLocationTracking() {
  const [status, setStatus] = useState<TrackStatus>('idle');
  const [last, setLast] = useState<Fix | null>(null);
  const [sent, setSent] = useState(0);
  const [pushError, setPushError] = useState<string | null>(null);

  const subRef = useRef<{ remove: () => void } | null>(null);
  const lastPushRef = useRef(0);
  const vehicleRef = useRef<string | null>(null);

  const stop = useCallback(() => {
    subRef.current?.remove();
    subRef.current = null;
    vehicleRef.current = null;
    setStatus('idle');
  }, []);

  /**
   * `navigation: true` = leitura a cada ~2 s / 10 m com precisão alta (o caminhão
   * anda suave no mapa da viagem). O envio ao banco continua limitado a MIN_PUSH_MS.
   */
  const start = useCallback(async (vehicleId: string, opts: { navigation?: boolean } = {}) => {
    // já rastreando: troca o veículo alvo sem recriar a assinatura
    if (subRef.current) {
      vehicleRef.current = vehicleId;
      return;
    }
    try {
      setStatus('requesting');
      const Location = await import('expo-location');
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      if (perm !== 'granted') {
        setStatus('denied');
        return;
      }

      vehicleRef.current = vehicleId;
      lastPushRef.current = 0;
      setSent(0);

      const sub = await Location.watchPositionAsync(
        opts.navigation
          ? { accuracy: Location.Accuracy.High, timeInterval: 2000, distanceInterval: 10 }
          : { accuracy: Location.Accuracy.Balanced, timeInterval: 10000, distanceInterval: 50 },
        (loc) => {
          const raw = loc.coords.speed;
          const speedKmh = raw != null && raw >= 0 ? raw * 3.6 : null;
          const h = loc.coords.heading;
          const fix: Fix = {
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
            speedKmh,
            heading: h != null && h >= 0 ? h : null,
            at: new Date(loc.timestamp || Date.now()).toISOString(),
          };
          setLast(fix);

          const now = Date.now();
          if (now - lastPushRef.current < MIN_PUSH_MS) return;
          lastPushRef.current = now;

          const vid = vehicleRef.current;
          if (!vid) return;
          dbUpdateVehiclePosition(vid, fix.lat, fix.lng, fix.speedKmh, fix.at)
            .then((n) => {
              if (n > 0) { setSent((s) => s + 1); setPushError(null); }
              else setPushError('O servidor não aceitou a posição: o veículo não é desta empresa.');
            })
            .catch((e) => {
              // Offline: segue rastreando e tenta no próximo ponto; mostra o motivo.
              const m = String(e?.message ?? '');
              setPushError(/network|fetch|unavailable|timeout/i.test(m) ? 'Sem internet: a posição será enviada quando voltar.' : `Posição não enviada: ${m.slice(0, 120)}`);
            });
        },
      );
      subRef.current = sub;
      setStatus('tracking');
    } catch {
      setStatus('error');
    }
  }, []);

  // Encerra a assinatura de GPS se a tela for desmontada.
  useEffect(() => () => { subRef.current?.remove(); subRef.current = null; }, []);

  return { status, last, sent, pushError, start, stop };
}
