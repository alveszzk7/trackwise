import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import type { LatLng } from '@/services/activeTrip';

/**
 * Mapa da viagem do motorista, em modo navegação: rota pela estrada (o trecho
 * já rodado fica cinza), o caminhão como seta que gira com a direção, trânsito
 * ao vivo do Google, origem e destino. Módulo nativo — carregado via
 * React.lazy só fora do Expo Go, como o FleetMap.
 *
 * Câmera: 'follow' = atrás do caminhão, inclinada, virando com ele;
 * 'overview' = rota inteira na tela; 'free' = o motorista arrastou o mapa.
 */
export type CameraMode = 'follow' | 'overview' | 'free';

const BRASIL: Region = { latitude: -15.8, longitude: -47.9, latitudeDelta: 30, longitudeDelta: 30 };
const PADDING = { top: 210, right: 50, bottom: 250, left: 50 };

/** No máximo ~400 pontos para enquadrar/desenhar sem pesar. */
function thin(points: LatLng[], max = 400): LatLng[] {
  if (points.length <= max) return points;
  const step = Math.ceil(points.length / max);
  return points.filter((_, i) => i % step === 0 || i === points.length - 1);
}
const ll = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });

export default function TripMap({
  me, heading, origin, dest, originLabel, destLabel, route, routeIdx, mode, onUserPan, cameraKey,
}: {
  me: LatLng | null;
  heading: number | null;
  origin?: LatLng | null;
  dest?: LatLng | null;
  originLabel: string;
  destLabel: string;
  route: LatLng[] | null;
  routeIdx: number; // ponto da rota onde o caminhão está (divide rodado / falta)
  mode: CameraMode;
  onUserPan: () => void;
  cameraKey: number; // muda quando o motorista toca em seguir/visão geral
}) {
  const ref = useRef<MapView>(null);

  const done = useMemo(() => (route ? thin(route.slice(0, routeIdx + 1), 300).map(ll) : []), [route, routeIdx]);
  const ahead = useMemo(() => (route ? thin(route.slice(routeIdx), 600).map(ll) : []), [route, routeIdx]);

  // Visão geral: rota inteira (ou posição + destino) na tela.
  useEffect(() => {
    if (mode !== 'overview' || !ref.current) return;
    const pts = route?.length ? thin(route, 200) : [me, origin, dest].filter((p): p is LatLng => !!p);
    if (pts.length >= 2) ref.current.fitToCoordinates(pts.map(ll), { edgePadding: PADDING, animated: true });
  }, [mode, cameraKey, route]); // eslint-disable-line react-hooks/exhaustive-deps

  // Seguindo: câmera atrás do caminhão, inclinada, virando com a direção.
  useEffect(() => {
    if (mode !== 'follow' || !me || !ref.current) return;
    ref.current.animateCamera(
      { center: ll(me), heading: heading ?? 0, pitch: 50, zoom: 16.5 },
      { duration: 900 },
    );
  }, [mode, me, heading, cameraKey]);

  const start: Region = me
    ? { latitude: me.lat, longitude: me.lng, latitudeDelta: 0.05, longitudeDelta: 0.05 }
    : dest ? { latitude: dest.lat, longitude: dest.lng, latitudeDelta: 4, longitudeDelta: 4 } : BRASIL;

  return (
    <MapView
      ref={ref}
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFill}
      initialRegion={start}
      showsUserLocation={!me} // com posição, o caminhão desenhado substitui o ponto azul
      showsMyLocationButton={false}
      showsTraffic
      showsCompass={false}
      showsBuildings={false}
      toolbarEnabled={false}
      onPanDrag={onUserPan}
    >
      {done.length > 1 ? <Polyline coordinates={done} strokeColor="#9AA6BF" strokeWidth={7} /> : null}
      {ahead.length > 1 ? <Polyline coordinates={ahead} strokeColor="#1A73E8" strokeWidth={8} /> : null}
      {origin ? <Marker coordinate={ll(origin)} title="Origem" description={originLabel} pinColor="green" /> : null}
      {dest ? <Marker coordinate={ll(dest)} title="Destino" description={destLabel} pinColor="red" /> : null}
      {me ? (
        <Marker coordinate={ll(me)} flat anchor={{ x: 0.5, y: 0.5 }} rotation={heading ?? 0} tracksViewChanges={false}>
          <View style={styles.truck}>
            <Ionicons name="navigate" size={22} color="#fff" style={{ transform: [{ rotate: '-45deg' }] }} />
          </View>
        </Marker>
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  truck: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#1A73E8', borderWidth: 3, borderColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 6,
  },
});
