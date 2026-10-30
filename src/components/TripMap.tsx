import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import type { LatLng } from '@/services/activeTrip';

/**
 * Mapa em tela cheia da viagem do motorista: posição do caminhão, origem,
 * destino e TRÂNSITO AO VIVO (camada do Google). Módulo nativo — importado via
 * React.lazy só quando há suporte (fora do Expo Go), como o FleetMap.
 *
 * `follow` mantém a câmera no caminhão a cada nova leitura de GPS; o motorista
 * pode arrastar o mapa para olhar o caminho (o pai desliga o follow) e voltar
 * com o botão de centralizar.
 */
const BRASIL: Region = { latitude: -15.8, longitude: -47.9, latitudeDelta: 30, longitudeDelta: 30 };

export default function TripMap({
  me, origin, dest, originLabel, destLabel, follow, onUserPan, recenterKey,
}: {
  me: LatLng | null;
  origin?: LatLng | null;
  dest?: LatLng | null;
  originLabel: string;
  destLabel: string;
  follow: boolean;
  onUserPan: () => void;
  recenterKey: number;
}) {
  const ref = useRef<MapView>(null);
  const framed = useRef(false);

  // Primeira vez: enquadra posição + destino para o motorista ver o caminho todo.
  useEffect(() => {
    if (framed.current || !ref.current) return;
    const pts = [me, origin, dest].filter((p): p is LatLng => !!p);
    if (pts.length < 2) return;
    framed.current = true;
    ref.current.fitToCoordinates(pts.map((p) => ({ latitude: p.lat, longitude: p.lng })), {
      edgePadding: { top: 180, right: 60, bottom: 260, left: 60 }, animated: true,
    });
  }, [me, origin, dest]);

  // Seguindo o caminhão (ou o motorista tocou em centralizar).
  useEffect(() => {
    if (!me || !ref.current || !follow || !framed.current) return;
    ref.current.animateCamera({ center: { latitude: me.lat, longitude: me.lng }, zoom: 14 }, { duration: 600 });
  }, [me, follow, recenterKey]);

  const start: Region = me
    ? { latitude: me.lat, longitude: me.lng, latitudeDelta: 0.6, longitudeDelta: 0.6 }
    : dest ? { latitude: dest.lat, longitude: dest.lng, latitudeDelta: 4, longitudeDelta: 4 } : BRASIL;

  return (
    <MapView
      ref={ref}
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFill}
      initialRegion={start}
      showsUserLocation
      showsMyLocationButton={false}
      showsTraffic
      showsCompass
      toolbarEnabled={false}
      onPanDrag={onUserPan}
      onMapReady={() => {
        // Sem posição ainda: enquadra origem e destino.
        if (!me && origin && dest && ref.current && !framed.current) {
          framed.current = true;
          ref.current.fitToCoordinates([{ latitude: origin.lat, longitude: origin.lng }, { latitude: dest.lat, longitude: dest.lng }], {
            edgePadding: { top: 180, right: 60, bottom: 260, left: 60 }, animated: true,
          });
        }
      }}
    >
      {origin ? <Marker coordinate={{ latitude: origin.lat, longitude: origin.lng }} title="Origem" description={originLabel} pinColor="green" /> : null}
      {dest ? <Marker coordinate={{ latitude: dest.lat, longitude: dest.lng }} title="Destino" description={destLabel} pinColor="red" /> : null}
    </MapView>
  );
}
