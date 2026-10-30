import React, { useEffect, useRef } from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import type { LatLng } from '@/services/activeTrip';

/**
 * Mapa das cidades por onde o motorista passou (histórico). Pino maior/mais
 * forte = cidade mais visitada. Módulo nativo: carregar via React.lazy.
 */
export type CityPin = { label: string; at: LatLng; visits: number };

export default function CitiesMap({ pins, height = 240 }: { pins: CityPin[]; height?: number }) {
  const ref = useRef<MapView>(null);
  const max = Math.max(1, ...pins.map((p) => p.visits));

  useEffect(() => {
    if (!ref.current || pins.length === 0) return;
    if (pins.length === 1) {
      ref.current.animateToRegion({ latitude: pins[0].at.lat, longitude: pins[0].at.lng, latitudeDelta: 3, longitudeDelta: 3 });
      return;
    }
    ref.current.fitToCoordinates(pins.map((p) => ({ latitude: p.at.lat, longitude: p.at.lng })), {
      edgePadding: { top: 40, right: 40, bottom: 40, left: 40 }, animated: false,
    });
  }, [pins]);

  return (
    <MapView
      ref={ref}
      provider={PROVIDER_GOOGLE}
      style={{ height, width: '100%' }}
      initialRegion={{ latitude: -15.8, longitude: -47.9, latitudeDelta: 30, longitudeDelta: 30 }}
      toolbarEnabled={false}
      showsCompass={false}
    >
      {pins.map((p) => (
        <Marker
          key={p.label}
          coordinate={{ latitude: p.at.lat, longitude: p.at.lng }}
          title={p.label}
          description={`${p.visits} passage${p.visits === 1 ? 'm' : 'ns'}`}
          pinColor={p.visits >= max * 0.6 ? 'red' : p.visits >= max * 0.3 ? 'orange' : 'azure'}
        />
      ))}
    </MapView>
  );
}
