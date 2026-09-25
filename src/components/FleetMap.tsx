import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { vehicles } from '@/data/mock';
import { dbEnabled, dbListVehiclePositions } from '@/services/db';

/**
 * Mapa real da frota (react-native-maps). É um MÓDULO NATIVO: importa
 * react-native-maps no topo, então só é carregado via React.lazy quando há
 * suporte nativo (build de dev/produção) — nunca no Expo Go. Ver M2M.
 *
 * Fonte das posições:
 *  1. Banco (Data Connect) — última posição enviada pelo "modo motorista"
 *     (GPS do celular). É a posição REAL.
 *  2. Fallback demo (COORDS) quando o banco está vazio/offline, só para o mapa
 *     não ficar em branco na apresentação.
 */
const COORDS: Record<string, { lat: number; lng: number }> = {
  'rtk-2f19': { lat: -24.49, lng: -47.84 }, // Registro/SP
  'bwl-9c02': { lat: -26.9, lng: -48.66 },  // Itajaí/SC
  'pxg-5510': { lat: -19.75, lng: -47.93 }, // Uberaba/MG
  'jhr-4420': { lat: -24.0, lng: -46.4 },   // Serra do Cafezal
  'lmn-1180': { lat: -23.55, lng: -46.63 }, // São Paulo/SP
  'qaz-7734': { lat: -16.33, lng: -48.95 }, // Anápolis/GO
};

type Pin = { key: string; lat: number; lng: number; title: string; desc: string; status: string; real: boolean };

const BR_REGION: Region = { latitude: -21, longitude: -47, latitudeDelta: 12, longitudeDelta: 12 };

/** Enquadra a câmera para caber todos os pinos, com uma folga nas bordas. */
function regionFor(pins: Pin[]): Region {
  if (pins.length === 0) return BR_REGION;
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

export default function FleetMap({ height = 200 }: { height?: number }) {
  const [pins, setPins] = useState<Pin[] | null>(null);

  useEffect(() => {
    if (!dbEnabled) return;
    let alive = true;
    dbListVehiclePositions()
      .then((rows) => {
        if (!alive) return;
        const real = rows
          .filter((v) => typeof v.lastLat === 'number' && typeof v.lastLng === 'number')
          .map<Pin>((v) => ({
            key: v.id,
            lat: v.lastLat as number,
            lng: v.lastLng as number,
            title: v.plate,
            desc: v.lastSpeedKmh != null ? `${Math.round(v.lastSpeedKmh)} km/h · ${v.model}` : v.model,
            status: v.status,
            real: true,
          }));
        setPins(real);
      })
      .catch(() => { if (alive) setPins(null); });
    return () => { alive = false; };
  }, []);

  // Fallback demo enquanto o banco não tem posição real (ou está offline).
  const fallback = useMemo<Pin[]>(
    () =>
      vehicles
        .filter((v) => COORDS[v.id])
        .map((v): Pin => {
          const p = COORDS[v.id];
          return { key: v.id, lat: p.lat, lng: p.lng, title: v.plate, desc: `${v.speed} · ${v.model}`, status: v.status, real: false };
        }),
    [],
  );

  const shown = pins && pins.length > 0 ? pins : fallback;
  const pin = (status: string) => (status === 'on' ? '#12B76A' : status === 'mn' ? '#FFB020' : '#8AA0D6');

  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden' }}>
      <MapView provider={PROVIDER_GOOGLE} style={{ flex: 1 }} region={regionFor(shown)}>
        {shown.map((p) => (
          <Marker
            key={p.key}
            coordinate={{ latitude: p.lat, longitude: p.lng }}
            title={p.title}
            description={p.desc}
            pinColor={pin(p.status)}
          />
        ))}
      </MapView>
    </View>
  );
}
