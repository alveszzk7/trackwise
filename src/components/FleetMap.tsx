import { useLiveInterval } from '@/hooks/useLiveRefresh';
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { vehicles } from '@/data/mock';
import { dbEnabled, dbListVehiclePositions } from '@/services/db';

/**
 * Mapa real da frota (react-native-maps). É um MÓDULO NATIVO: importa
 * react-native-maps no topo, então só é carregado via React.lazy quando há
 * suporte nativo (build de dev/produção) — nunca no Expo Go.
 *
 * Fonte das posições:
 *  1. Banco (Data Connect) — última posição enviada pelo "modo motorista"
 *     (GPS do celular) ou pelo rastreador. É a posição REAL.
 *  2. Demonstração (COORDS) — no modo demonstração, ou quando o banco não tem
 *     nenhuma posição ainda (mapa geral), para não ficar em branco.
 *
 * `focusId` mostra só aquele veículo, com zoom nele.
 */
const COORDS: Record<string, { lat: number; lng: number }> = {
  'rtk-2f19': { lat: -24.49, lng: -47.84 }, // Registro/SP
  'bwl-9c02': { lat: -26.9, lng: -48.66 },  // Itajaí/SC
  'pxg-5510': { lat: -19.75, lng: -47.93 }, // Uberaba/MG
  'jhr-4420': { lat: -24.0, lng: -46.4 },   // Serra do Cafezal
  'lmn-1180': { lat: -23.55, lng: -46.63 }, // São Paulo/SP
  'qaz-7734': { lat: -16.33, lng: -48.95 }, // Anápolis/GO
};

export type Pin = { key: string; lat: number; lng: number; title: string; desc: string; status: string; real: boolean; seenAt?: string | null };

const BR_REGION: Region = { latitude: -21, longitude: -47, latitudeDelta: 12, longitudeDelta: 12 };

/** Enquadra a câmera para caber todos os pinos, com uma folga nas bordas. */
function regionFor(pins: Pin[], single: boolean): Region {
  if (pins.length === 0) return BR_REGION;
  if (single) return { latitude: pins[0].lat, longitude: pins[0].lng, latitudeDelta: 0.06, longitudeDelta: 0.06 };
  const lats = pins.map((p) => p.lat);
  const lngs = pins.map((p) => p.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(0.05, (maxLat - minLat) * 1.6),
    longitudeDelta: Math.max(0.05, (maxLng - minLng) * 1.6),
  };
}

const demoPins = (): Pin[] =>
  vehicles
    .filter((v) => COORDS[v.id])
    .map((v) => ({ key: v.id, lat: COORDS[v.id].lat, lng: COORDS[v.id].lng, title: v.plate, desc: `${v.speed} · ${v.location}`, status: v.status, real: false }));

export default function FleetMap({ height = 200, focusId, demo = false, onPins }: {
  height?: number;
  focusId?: string;
  demo?: boolean;
  /** Avisa a tela quais pinos estão no mapa (ex.: para mostrar "visto há X min"). */
  onPins?: (pins: Pin[]) => void;
}) {
  const [pins, setPins] = useState<Pin[] | null>(null);
  // Posições novas a cada 15 s (o celular do motorista/rastreador envia a cada 15 s).
  const [tick, setTick] = useState(0);
  useLiveInterval(() => setTick((t) => t + 1), !demo);

  useEffect(() => {
    if (demo || !dbEnabled) return;
    let alive = true;
    dbListVehiclePositions()
      .then((rows) => {
        if (!alive) return;
        setPins(rows
          .filter((v) => typeof v.lastLat === 'number' && typeof v.lastLng === 'number')
          .map<Pin>((v) => ({
            key: v.id,
            lat: v.lastLat as number,
            lng: v.lastLng as number,
            title: v.plate,
            desc: v.lastSpeedKmh != null ? `${Math.round(v.lastSpeedKmh)} km/h · ${v.model}` : v.model,
            status: v.status,
            real: true,
            seenAt: v.lastSeenAt,
          })));
      })
      .catch(() => { /* falha momentânea: mantém os pinos que já estavam */ });
    return () => { alive = false; };
  }, [demo, tick]);

  const shown = useMemo<Pin[]>(() => {
    const all = demo ? demoPins() : pins && pins.length > 0 ? pins : focusId ? [] : demoPins();
    return focusId ? all.filter((p) => p.key === focusId) : all;
  }, [demo, pins, focusId]);

  useEffect(() => { onPins?.(shown); }, [shown, onPins]);

  const color = (status: string) => (status === 'on' ? '#12B76A' : status === 'mn' ? '#FFB020' : '#8AA0D6');

  // Veículo escolhido ainda sem nenhuma posição: explica em vez de mostrar um mapa vazio.
  if (focusId && !demo && pins !== null && shown.length === 0) {
    return (
      <View style={{ height, borderRadius: 16, overflow: 'hidden', backgroundColor: '#0F2B57', alignItems: 'center', justifyContent: 'center', padding: 18 }}>
        <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700', textAlign: 'center' }}>Sem posição ainda</Text>
        <Text style={{ color: '#AEBFE8', fontSize: 12, marginTop: 6, textAlign: 'center', lineHeight: 17 }}>
          Abra M2M → Rastrear pelo celular no celular do motorista, ou vincule o IMEI do rastreador.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden' }}>
      <MapView provider={PROVIDER_GOOGLE} style={{ flex: 1 }} region={regionFor(shown, !!focusId)}>
        {shown.map((p) => (
          <Marker key={p.key} coordinate={{ latitude: p.lat, longitude: p.lng }} title={p.title} description={p.desc} pinColor={color(p.status)} />
        ))}
      </MapView>
    </View>
  );
}
