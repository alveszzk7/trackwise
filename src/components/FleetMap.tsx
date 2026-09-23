import React from 'react';
import { View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { vehicles } from '@/data/mock';

/**
 * Mapa real da frota (react-native-maps). É um MÓDULO NATIVO: importa
 * react-native-maps no topo, então só é carregado via React.lazy quando há
 * suporte nativo (build de dev/produção) — nunca no Expo Go. Ver M2M.
 *
 * As coordenadas são aproximadas (demo). Em produção virão da telemetria M2M.
 */
const COORDS: Record<string, { lat: number; lng: number }> = {
  'rtk-2f19': { lat: -24.49, lng: -47.84 }, // Registro/SP
  'bwl-9c02': { lat: -26.9, lng: -48.66 },  // Itajaí/SC
  'pxg-5510': { lat: -19.75, lng: -47.93 }, // Uberaba/MG
  'jhr-4420': { lat: -24.0, lng: -46.4 },   // Serra do Cafezal
  'lmn-1180': { lat: -23.55, lng: -46.63 }, // São Paulo/SP
  'qaz-7734': { lat: -16.33, lng: -48.95 }, // Anápolis/GO
};

export default function FleetMap({ height = 200 }: { height?: number }) {
  const pin = (status: string) => (status === 'on' ? '#12B76A' : status === 'mn' ? '#FFB020' : '#8AA0D6');
  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden' }}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={{ latitude: -21, longitude: -47, latitudeDelta: 12, longitudeDelta: 12 }}
      >
        {vehicles.map((v) => {
          const p = COORDS[v.id];
          if (!p) return null;
          return (
            <Marker
              key={v.id}
              coordinate={{ latitude: p.lat, longitude: p.lng }}
              title={v.plate}
              description={`${v.speed} · ${v.model}`}
              pinColor={pin(v.status)}
            />
          );
        })}
      </MapView>
    </View>
  );
}
