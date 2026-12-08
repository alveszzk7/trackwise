import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, ActivityIndicator, TextInput, Linking, Alert, Modal, ScrollView,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, ScreenHeader } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { CityField } from '@/components/CityField';
import { useAuth } from '@/context/AuthContext';
import { useDemoGuard } from '@/hooks/useDemoGuard';
import { useLocationTracking } from '@/hooks/useLocationTracking';
import { dbAddMyTrip, dbEnabled, dbListVehicles, dbReportOdometer, dbUpdateVehicleOdometer } from '@/services/db';
import { getMyDriverId } from '@/services/driverLink';
import { demoData } from '@/data/demo';
import { matchCity, type City } from '@/services/cities';
import { loadRecentCities, pushRecentCities } from '@/services/recentCities';
import {
  addLeg, clearActiveTrip, formatElapsed, haversineKm, loadActiveTrip, saveActiveTrip, wazeUrl,
  type ActiveTrip, type LatLng,
} from '@/services/activeTrip';
import {
  bearing, etaClock, formatDist, maneuverAngle, maneuverText, navState, type NavState, type Route,
} from '@/services/navigation';
import { fetchRoute } from '@/services/routing';
import { startBackgroundTracking, stopBackgroundTracking } from '@/services/backgroundTracking';
import { loadRecentAddresses, placeLabel, pushRecentAddress } from '@/services/activeTrip';
import type { CameraMode } from '@/components/TripMap'; // só o tipo: não carrega o módulo nativo
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useKeepAwake } from 'expo-keep-awake';
import { VoiceAssistant } from '@/components/VoiceAssistant';

// Mapa nativo só fora do Expo Go (mesma regra do mapa da frota).
const NATIVE_MAPS = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
const TripMap = lazy(() => import('@/components/TripMap'));

const LAST_VEHICLE = '@trackwise/lastVehicle';
type Truck = { id: string; plate: string; model: string; odometerKm?: number | null };

/** Último km do painel informado por caminhão (no aparelho), para a próxima viagem. */
const lastOdoKey = (vehicleId: string) => `@trackwise/lastOdo/${vehicleId}`;

const localIso = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const digits = (v?: string) => parseInt((v || '').replace(/\D/g, ''), 10) || 0;

/** Coordenadas da cidade pelo geocoder do celular (melhor esforço, sem custo). */
async function geocode(label: string): Promise<LatLng | null> {
  try {
    const Location = await import('expo-location');
    const r = await Location.geocodeAsync(`${label}, Brasil`);
    return r[0] ? { lat: r[0].latitude, lng: r[0].longitude } : null;
  } catch {
    return null;
  }
}

export default function Viagem() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, demoMode } = useAuth();
  const guard = useDemoGuard();
  const owner = user ? `${user.companyId}:${user.email.toLowerCase()}` : '';

  const [trip, setTrip] = useState<ActiveTrip | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    if (!owner) return;
    loadActiveTrip(owner).then((t) => { setTrip(t); setBooting(false); });
  }, [owner]);

  if (!user || booting) {
    return <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={c.primary} /></View>;
  }

  return trip ? (
    <TripRunning trip={trip} onChange={setTrip} onDone={() => { setTrip(null); router.replace('/(tabs)'); }} />
  ) : (
    <TripPlanner owner={owner} demoMode={demoMode} guard={guard} onStart={setTrip} onBack={() => router.back()} c={c} />
  );
}

// =============================================================================
// 1) Planejar: caminhão, origem e destino (com a cidade atual já sugerida)
// =============================================================================
function TripPlanner({ owner, demoMode, guard, onStart, onBack, c }: {
  owner: string; demoMode: boolean; guard: (fn: () => void) => void; onStart: (t: ActiveTrip) => void; onBack: () => void; c: any;
}) {
  const [trucks, setTrucks] = useState<Truck[] | null>(null);
  const [truck, setTruck] = useState<string | null>(null);
  const [origin, setOrigin] = useState('');
  const [dest, setDest] = useState('');
  const [kmStart, setKmStart] = useState('');
  // true enquanto o km foi preenchido sozinho (aí troca junto com o caminhão).
  const [kmAuto, setKmAuto] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [here, setHere] = useState<City | null>(null);
  const [hereAt, setHereAt] = useState<LatLng | null>(null);
  const [originAddr, setOriginAddr] = useState('');
  const [destAddr, setDestAddr] = useState('');
  const [recentAddrs, setRecentAddrs] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ origin?: string; dest?: string }>({});
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    let alive = true;
    loadRecentCities().then((r) => alive && setRecent(r));
    loadRecentAddresses().then((r) => alive && setRecentAddrs(r));
    (async () => {
      let list: Truck[] = [];
      try {
        list = demoMode ? demoData().vehicles : dbEnabled ? await dbListVehicles() : [];
      } catch { /* offline: deixa sem caminhão (a viagem ainda pode começar) */ }
      if (!alive) return;
      setTrucks(list);
      const last = await AsyncStorage.getItem(LAST_VEHICLE).catch(() => null);
      setTruck(list.find((v) => v.id === last)?.id ?? (list.length === 1 ? list[0].id : null));
    })();
    // Cidade atual pelo GPS → vira o atalho "minha localização" e a origem padrão.
    (async () => {
      try {
        const Location = await import('expo-location');
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        if (alive) setHereAt({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        const [g] = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        const city = matchCity(g?.city ?? g?.subregion, g?.region) ?? matchCity(g?.subregion, g?.region);
        if (alive && city) { setHere(city); setOrigin((o) => o || city.label); }
      } catch { /* sem GPS: a pessoa escolhe na lista */ }
    })();
    return () => { alive = false; };
  }, [demoMode]);

  // Km do painel já preenchido: o maior entre o hodômetro do caminhão no banco e o
  // último km que este aparelho informou ao encerrar uma viagem. O motorista só ajusta.
  useEffect(() => {
    if (!truck || (kmStart && !kmAuto)) return;
    let alive = true;
    (async () => {
      const v = trucks?.find((x) => x.id === truck);
      const local = Number(await AsyncStorage.getItem(lastOdoKey(truck)).catch(() => null)) || 0;
      const best = Math.max(Math.round(Number(v?.odometerKm) || 0), local);
      if (alive && best > 0) { setKmStart(String(best)); setKmAuto(true); }
    })();
    return () => { alive = false; };
  }, [truck, trucks]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    const e: typeof errors = {};
    if (!origin) e.origin = 'Escolha a cidade de saída.';
    if (!dest) e.dest = 'Escolha a cidade de destino.';
    if (origin && dest && origin === dest) e.dest = 'O destino é igual à origem.';
    setErrors(e);
    if (Object.keys(e).length) return;

    guard(async () => {
      setStarting(true);
      const v = trucks?.find((x) => x.id === truck) ?? null;
      const oAddr = originAddr.trim();
      const dAddr = destAddr.trim();
      // Saída: a posição REAL do celular quando sai da cidade atual sem endereço digitado.
      const useGps = !oAddr && !!hereAt && !!here && origin === here.label;
      // Endereço digitado: busca rua + cidade; se não achar, cai no centro da cidade.
      const [originAt, destAt] = await Promise.all([
        useGps ? Promise.resolve(hereAt) : (oAddr ? geocode(`${oAddr}, ${origin}`) : Promise.resolve(null)).then((p) => p ?? geocode(origin)),
        (dAddr ? geocode(`${dAddr}, ${dest}`) : Promise.resolve(null)).then((p) => p ?? geocode(dest)),
      ]);
      const t: ActiveTrip = {
        owner, vehicleId: v?.id ?? null, plate: v?.plate ?? null, origin, destination: dest,
        startedAt: Date.now(), kmStart: digits(kmStart) || null, gpsKm: 0, originAt, destAt,
        originAddr: oAddr || null, destAddr: dAddr || null, originIsGps: useGps,
      };
      await saveActiveTrip(t);
      if (v) await AsyncStorage.setItem(LAST_VEHICLE, v.id).catch(() => {});
      await pushRecentCities(dest, origin);
      await pushRecentAddress(dAddr);
      await pushRecentAddress(oAddr);
      setStarting(false);
      onStart(t);
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ResponsiveScroll>
        <ScreenHeader
          eyebrow="MOTORISTA"
          title="Iniciar viagem"
          subtitle="Escolha de onde sai e para onde vai"
          right={
            <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
              <Ionicons name="close" size={18} color={c.text} />
            </Pressable>
          }
        />

        <Card style={{ marginHorizontal: spacing.lg, padding: 16 }}>
          <CityField label="Saindo de" value={origin} onChange={setOrigin} recent={recent} here={here} error={errors.origin}
            icon="radio-button-on-outline" placeholder="Cidade de saída" />
          <Text style={[styles.label, { color: c.muted }]}>Endereço de saída (opcional)</Text>
          <TextInput value={originAddr} onChangeText={setOriginAddr}
            placeholder={hereAt && here && origin === here.label ? 'Em branco = sua localização atual (GPS)' : 'Rua, número, bairro'}
            placeholderTextColor={c.muted2} style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]} />

          <CityField label="Indo para" value={dest} onChange={setDest} recent={recent} error={errors.dest}
            icon="flag-outline" placeholder="Cidade de destino" />
          <Text style={[styles.label, { color: c.muted }]}>Endereço de destino (opcional)</Text>
          <TextInput value={destAddr} onChangeText={setDestAddr} placeholder="Rua, número, bairro (ex.: Av. Rio Branco, 500, Centro)"
            placeholderTextColor={c.muted2} style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]} />
          {recentAddrs.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
              style={{ marginTop: -4, marginBottom: 12 }} contentContainerStyle={{ gap: 6 }}>
              {recentAddrs.map((a) => (
                <Pressable key={a} onPress={() => setDestAddr(a)} accessibilityRole="button" accessibilityLabel={`Usar endereço ${a}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface2 }}>
                  <Ionicons name="time-outline" size={12} color={c.muted} />
                  <Text style={{ fontSize: 11.5, color: c.text }} numberOfLines={1}>{a}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <Text style={[styles.label, { color: c.muted }]}>Caminhão</Text>
          {trucks === null ? (
            <ActivityIndicator color={c.primary} style={{ alignSelf: 'flex-start', marginBottom: 12 }} />
          ) : trucks.length === 0 ? (
            <Text style={{ color: c.muted, fontSize: 12.5, marginBottom: 12 }}>Nenhum caminhão cadastrado — a viagem é salva sem placa.</Text>
          ) : (
            <View style={styles.trucks}>
              {trucks.map((v) => {
                const on = v.id === truck;
                return (
                  <Pressable key={v.id} onPress={() => setTruck(on ? null : v.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                    style={[styles.truck, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface2 }]}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: on ? c.primary : c.text }}>{v.plate}</Text>
                    <Text style={{ fontSize: 10.5, color: c.muted }} numberOfLines={1}>{v.model}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <Text style={[styles.label, { color: c.muted }]}>
            Km do painel agora{kmAuto ? ' (puxado da última viagem — confira e ajuste)' : ' (opcional)'}
          </Text>
          <TextInput value={kmStart} onChangeText={(t) => { setKmStart(t.replace(/\D/g, '')); setKmAuto(false); }} keyboardType="number-pad" placeholder="Ex.: 184500"
            placeholderTextColor={c.muted2} style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]} />
        </Card>

        <View style={{ paddingHorizontal: spacing.lg, marginTop: 16, marginBottom: 24 }}>
          <Pressable onPress={start} disabled={starting} accessibilityRole="button" accessibilityLabel="Iniciar viagem e abrir o mapa"
            style={({ pressed }) => [styles.cta, { backgroundColor: c.good }, (starting || pressed) && { opacity: 0.85 }]}>
            {starting ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="navigate" size={20} color="#fff" />
                <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 16 }}>Iniciar viagem</Text>
              </>
            )}
          </Pressable>
          <Text style={{ color: c.muted2, fontSize: 11.5, textAlign: 'center', marginTop: 10, lineHeight: 17 }}>
            Abre o mapa com o trânsito ao vivo e envia a posição do caminhão para a central enquanto o app estiver aberto.
          </Text>
        </View>
      </ResponsiveScroll>
    </KeyboardAvoidingView>
  );
}

// =============================================================================
// 2) Em viagem: navegação dentro do app (rota pela estrada, caminhão andando,
//    próxima manobra, km e horário de chegada) — Waze fica como extra.
// =============================================================================
function TripRunning({ trip, onChange, onDone }: { trip: ActiveTrip; onChange: (t: ActiveTrip) => void; onDone: () => void }) {
  useKeepAwake();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { status, last, start, stop } = useLocationTracking();
  const [mode, setMode] = useState<CameraMode>('follow');
  const [cameraKey, setCameraKey] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [closing, setClosing] = useState(false);
  const [route, setRoute] = useState<Route | null>(null);
  const [routing, setRouting] = useState<'idle' | 'loading' | 'failed'>('idle');
  const [heading, setHeading] = useState<number | null>(null);
  const prevFix = useRef<LatLng | null>(null);
  const tripRef = useRef(trip);
  tripRef.current = trip;
  const hintIdx = useRef(0);
  const offCount = useRef(0);
  const lastFetch = useRef(0);
  // A rota já foi calculada a partir da posição REAL do GPS? (senão recalcula no 1º sinal)
  const routeFromGps = useRef(false);

  // Liga o GPS em modo navegação (também quando o app foi fechado e reaberto).
  // Sem caminhão, o GPS roda só para o mapa e os km — não envia posição à central.
  useEffect(() => {
    start(trip.vehicleId ?? '', { navigation: true });
    return () => stop();
  }, [trip.vehicleId, start, stop]);

  // Segundo plano: continua mandando a posição com o app minimizado ou fechado,
  // até o motorista ENCERRAR a viagem (sai do ar só em onSaved).
  const { user: me0 } = useAuth();
  const [bgState, setBgState] = useState<'on' | 'denied' | 'unsupported' | null>(null);
  useEffect(() => {
    if (!trip.vehicleId || !me0?.companyId) return;
    startBackgroundTracking(trip.vehicleId, me0.companyId).then(setBgState);
  }, [trip.vehicleId, me0?.companyId]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const me = last ? { lat: last.lat, lng: last.lng } : null;

  /** Calcula (ou recalcula) a rota pela estrada a partir de `from`. */
  const loadRoute = useCallback(async (from: LatLng | null) => {
    const to = tripRef.current.destAt;
    const src = from ?? tripRef.current.originAt;
    if (!to || !src) { setRouting('failed'); return; }
    lastFetch.current = Date.now();
    if (from || tripRef.current.originIsGps) routeFromGps.current = true;
    setRouting('loading');
    const r = await fetchRoute(src, to);
    if (r) { setRoute(r); hintIdx.current = 0; offCount.current = 0; setRouting('idle'); }
    else setRouting('failed');
  }, []);

  // Primeira rota: sai da posição real do celular. Se o GPS demorar (túnel,
  // garagem), usa o ponto de saída escolhido e recalcula assim que o GPS responder.
  useEffect(() => {
    const t = setTimeout(() => { if (!route && !lastFetch.current) loadRoute(prevFix.current); }, 12_000);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!last || routeFromGps.current || routing === 'loading') return;
    loadRoute({ lat: last.lat, lng: last.lng });
  }, [last, routing, loadRoute]);

  // A cada leitura de GPS: km rodados, direção e progresso na rota.
  useEffect(() => {
    if (!last) return;
    const p = { lat: last.lat, lng: last.lng };
    const prev = prevFix.current;
    // Direção: a do GPS quando andando; senão calcula pelo deslocamento.
    if (last.heading != null && (last.speedKmh ?? 0) > 5) setHeading(last.heading);
    else if (prev && haversineKm(prev, p) > 0.015) setHeading(bearing(prev, p));
    const gpsKm = addLeg(tripRef.current.gpsKm, prev, p);
    prevFix.current = p;
    if (gpsKm !== tripRef.current.gpsKm) {
      const next = { ...tripRef.current, gpsKm };
      onChange(next);
      saveActiveTrip(next);
    }
  }, [last, onChange]);

  const nav: NavState | null = useMemo(() => {
    if (!route || !me) return null;
    const s = navState(route, me, hintIdx.current);
    hintIdx.current = s.idx;
    return s;
  }, [route, me?.lat, me?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  // Saiu da rota em 2 leituras seguidas → recalcula (no máximo 1x a cada 20 s).
  useEffect(() => {
    if (!nav || !me) return;
    offCount.current = nav.offRoute ? offCount.current + 1 : 0;
    if (offCount.current >= 2 && Date.now() - lastFetch.current > 20_000 && routing !== 'loading') loadRoute(me);
  }, [nav]); // eslint-disable-line react-hooks/exhaustive-deps

  const speed = last?.speedKmh != null ? Math.round(last.speedKmh) : null;
  const straight = me && trip.destAt ? haversineKm(me, trip.destAt) : null;

  const open = async (url: string, app: string) => {
    try { await Linking.openURL(url); } catch { Alert.alert(`Não foi possível abrir o ${app}`, 'Confira se o app está instalado.'); }
  };
  const setCam = (m: CameraMode) => { setMode(m); setCameraKey((k) => k + 1); };

  return (
    <View style={{ flex: 1, backgroundColor: '#0B1E3F' }}>
      {NATIVE_MAPS ? (
        <Suspense fallback={<View style={StyleSheet.absoluteFill} />}>
          <TripMap me={me} heading={heading} origin={trip.originAt} dest={trip.destAt} originLabel={trip.origin} destLabel={trip.destination}
            route={route?.points ?? null} routeIdx={nav?.idx ?? 0} mode={mode} cameraKey={cameraKey}
            onUserPan={() => setMode('free')} />
        </Suspense>
      ) : (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 32 }]}>
          <Ionicons name="map-outline" size={42} color="#5B78FF" />
          <Text style={{ color: '#cfdcff', textAlign: 'center', marginTop: 10, fontSize: 13 }}>
            O mapa aparece no app instalado (não no Expo Go).
          </Text>
        </View>
      )}

      {/* Topo: próxima manobra (ou o resumo da viagem, sem rota) */}
      <View style={[styles.topWrap, { top: insets.top + 8 }]}>
        {nav?.arrived ? (
          <View style={[styles.maneuver, { backgroundColor: c.good }]}>
            <Ionicons name="flag" size={30} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.manDist}>Você chegou</Text>
              <Text style={styles.manText} numberOfLines={2}>{placeLabel(trip.destination, trip.destAddr)}</Text>
            </View>
          </View>
        ) : nav?.next && nav.nextInKm != null ? (
          <View style={[styles.maneuver, { backgroundColor: '#0B5CD5' }]}>
            {nav.next.maneuver.type === 'arrive' ? <Ionicons name="flag" size={30} color="#fff" />
              : /roundabout|rotary/.test(nav.next.maneuver.type) ? <Ionicons name="sync" size={30} color="#fff" />
              : <Ionicons name="arrow-up" size={34} color="#fff" style={{ transform: [{ rotate: `${maneuverAngle(nav.next)}deg` }] }} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.manDist}>{formatDist(nav.nextInKm)}</Text>
              <Text style={styles.manText} numberOfLines={2}>{maneuverText(nav.next)}</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.maneuver, { backgroundColor: c.surface, borderColor: c.line, borderWidth: 1 }]}>
            <Ionicons name={routing === 'loading' ? 'hourglass-outline' : 'navigate-outline'} size={26} color={c.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.text, fontFamily: font.bodyBold, fontSize: 14 }} numberOfLines={1}>{trip.origin} → {placeLabel(trip.destination, trip.destAddr)}</Text>
              <Text style={{ color: c.muted, fontSize: 11.5, marginTop: 2 }}>
                {routing === 'loading' ? 'Calculando a rota pela estrada…'
                  : routing === 'failed' ? (trip.destAt ? 'Sem rota agora (sem internet?). Toque para tentar de novo.' : 'Cidade sem localização: use o Waze para navegar.')
                  : !me ? 'Aguardando o GPS…' : ''}
              </Text>
            </View>
            {routing === 'failed' && trip.destAt ? (
              <Pressable onPress={() => loadRoute(me)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Tentar calcular a rota de novo">
                <Ionicons name="refresh" size={22} color={c.primary} />
              </Pressable>
            ) : null}
          </View>
        )}
        {nav?.offRoute && !nav.arrived ? (
          <View style={[styles.offRoute, { backgroundColor: c.amberSoft }]}>
            <Ionicons name="alert-circle" size={15} color="#9a6a00" />
            <Text style={{ color: '#9a6a00', fontFamily: font.bodyBold, fontSize: 12 }}>
              {routing === 'loading' ? 'Recalculando a rota…' : 'Fora da rota — recalculando se continuar'}
            </Text>
          </View>
        ) : null}
        {status === 'denied' ? (
          <View style={[styles.offRoute, { backgroundColor: c.badSoft }]}>
            <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12 }}>Localização negada: libere nas configurações do celular.</Text>
          </View>
        ) : null}
        {bgState === 'denied' ? (
          <Pressable onPress={() => Linking.openSettings().catch(() => {})} style={[styles.offRoute, { backgroundColor: c.amberSoft }]}
            accessibilityRole="button" accessibilityLabel="Abrir configurações de localização">
            <Ionicons name="location-outline" size={15} color="#9a6a00" />
            <Text style={{ color: '#9a6a00', fontFamily: font.bodyBold, fontSize: 12, flexShrink: 1 }}>
              Com o app fechado o rastreio para: toque e escolha Localização → "Permitir o tempo todo".
            </Text>
          </Pressable>
        ) : bgState === 'unsupported' && trip.vehicleId ? (
          <View style={[styles.offRoute, { backgroundColor: c.surface2 }]}>
            <Ionicons name="information-circle-outline" size={15} color={c.muted} />
            <Text style={{ color: c.muted, fontFamily: font.bodyBold, fontSize: 12, flexShrink: 1 }}>
              Rastreio com o app fechado: instale o app novo (APK 08/12). Mantenha esta tela aberta.
            </Text>
          </View>
        ) : null}
      </View>

      {/* Botões do mapa: seguir o caminhão / ver a rota inteira */}
      {NATIVE_MAPS ? (
        <View style={[styles.mapBtns, { bottom: insets.bottom + 200 }]}>
          <Pressable onPress={() => setCam(mode === 'overview' ? 'follow' : 'overview')} accessibilityRole="button"
            accessibilityLabel={mode === 'overview' ? 'Seguir o caminhão' : 'Ver a rota inteira'}
            style={[styles.round, { backgroundColor: c.surface, borderColor: c.line }]}>
            <Ionicons name={mode === 'overview' ? 'navigate' : 'map-outline'} size={21} color={c.primary} />
          </Pressable>
          {mode === 'free' ? (
            <Pressable onPress={() => setCam('follow')} accessibilityRole="button" accessibilityLabel="Centralizar no caminhão"
              style={[styles.round, { backgroundColor: c.surface, borderColor: c.line }]}>
              <Ionicons name="locate" size={22} color={c.primary} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <VoiceAssistant bottom={insets.bottom + 200} />

      {/* Base: números da viagem, alertas no Waze e encerrar */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12, backgroundColor: c.surface, borderColor: c.line }]}>
        <View style={styles.statsRow}>
          <Stat label="Chegada" value={nav ? etaClock(nav.etaMin, now) : '—'} c={c} big />
          <Stat label="Faltam" value={nav ? formatDist(nav.remainingKm) : straight != null ? `~${Math.round(straight)} km*` : '—'} c={c} big />
          <Stat label="Velocidade" value={speed != null ? `${speed} km/h` : '—'} c={c} />
          <Stat label="Em viagem" value={formatElapsed(now - trip.startedAt)} c={c} />
        </View>
        {!nav && straight != null ? <Text style={{ color: c.muted2, fontSize: 10.5, textAlign: 'center', marginBottom: 6 }}>* em linha reta</Text> : null}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => open(wazeUrl(trip.destination, trip.destAt), 'Waze')} accessibilityRole="button"
            accessibilityLabel="Abrir no Waze para ver acidentes, radares e obras"
            style={({ pressed }) => [styles.waze, { borderColor: c.line, backgroundColor: c.surface2 }, pressed && { opacity: 0.8 }]}>
            <Ionicons name="warning-outline" size={17} color={c.text} />
            <Text style={{ color: c.text, fontFamily: font.bodyBold, fontSize: 12.5 }}>Alertas (Waze)</Text>
          </Pressable>
          <Pressable onPress={() => setClosing(true)} accessibilityRole="button" accessibilityLabel="Encerrar viagem"
            style={({ pressed }) => [styles.end, { borderColor: c.bad, backgroundColor: nav?.arrived ? c.bad : 'transparent' }, pressed && { opacity: 0.8 }]}>
            <Ionicons name="flag" size={17} color={nav?.arrived ? '#fff' : c.bad} />
            <Text style={{ color: nav?.arrived ? '#fff' : c.bad, fontFamily: font.bodyBold, fontSize: 14 }}>Encerrar viagem</Text>
          </Pressable>
        </View>
      </View>

      <FinishSheet open={closing} trip={trip} onCancel={() => setClosing(false)}
        onSaved={async () => { stop(); await stopBackgroundTracking(); await clearActiveTrip(); setClosing(false); onDone(); }} />
    </View>
  );
}

function Stat({ label, value, c, big }: { label: string; value: string; c: any; big?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontFamily: font.display, fontSize: big ? 18 : 14, color: c.text }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 9.5, color: c.muted, fontFamily: font.bodyBold }}>{label}</Text>
    </View>
  );
}

// =============================================================================
// 3) Encerrar: km final, distância (sugerida pelo GPS) e frete opcional
// =============================================================================
function FinishSheet({ open, trip, onCancel, onSaved }: { open: boolean; trip: ActiveTrip; onCancel: () => void; onSaved: () => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, demoMode } = useAuth();
  const [kmEnd, setKmEnd] = useState('');
  const [dist, setDist] = useState('');
  const [freight, setFreight] = useState('');
  const [toll, setToll] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Distância sugerida: pelo painel (se informou os dois km) ou pelo GPS.
  const suggested = useMemo(() => {
    const end = digits(kmEnd);
    if (trip.kmStart && end > trip.kmStart) return end - trip.kmStart;
    return Math.round(trip.gpsKm);
  }, [kmEnd, trip.kmStart, trip.gpsKm]);

  useEffect(() => {
    if (!open) return;
    setError(''); setDist('');
    // Km final sugerido: km do início + o que o GPS mediu. O motorista confere e ajusta.
    if (trip.kmStart) setKmEnd((k) => k || String(trip.kmStart! + Math.round(trip.gpsKm)));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = useCallback(async () => {
    setError('');
    const distanceKm = digits(dist) || suggested;
    const end = digits(kmEnd);
    if (distanceKm <= 0) { setError('Informe a distância percorrida (ou o km do painel no início e no fim).'); return; }
    if (trip.kmStart && end && end <= trip.kmStart) { setError(`O km final deve ser maior que o inicial (${trip.kmStart.toLocaleString('pt-BR')}).`); return; }
    if (demoMode) {
      Alert.alert('Demonstração', 'Com os dados de demonstração ligados a viagem não é salva no banco.');
      onSaved();
      return;
    }
    setSaving(true);
    try {
      // No nome de quem dirigiu: entra na nota e no histórico do motorista.
      const driverId = user ? await getMyDriverId(user) : null;
      await dbAddMyTrip({
        driverId: driverId ?? undefined,
        origin: trip.origin,
        destination: trip.destination,
        date: localIso(trip.startedAt),
        status: 'concluida',
        distanceKm,
        odometerStart: trip.kmStart ?? undefined,
        odometerEnd: end || undefined,
        freightValue: digits(freight) / 100,
        tollCost: digits(toll) ? digits(toll) / 100 : undefined,
        vehicleId: trip.vehicleId ?? undefined,
      });
      // Km do painel também atualiza o hodômetro do caminhão (manutenção por km)
      // e fica guardado para já vir preenchido na próxima viagem.
      if (trip.vehicleId && end) {
        await AsyncStorage.setItem(lastOdoKey(trip.vehicleId), String(end)).catch(() => {});
        const saveOdo = user?.role === 'operador' ? dbReportOdometer : dbUpdateVehicleOdometer;
        await saveOdo(trip.vehicleId, end).catch(() => 0);
      }
      setSaving(false);
      Alert.alert('Viagem salva ✓', 'Ela entrou no histórico: veja em "Minhas viagens".');
      onSaved();
    } catch (e) {
      setSaving(false);
      const m = e instanceof Error ? e.message : '';
      setError(/network|fetch|unavailable|timeout/i.test(m)
        ? 'Sem internet agora. A viagem continua guardada no celular — tente de novo quando tiver sinal.'
        : 'Não foi possível salvar a viagem. Tente de novo.');
    }
  }, [dist, suggested, kmEnd, freight, toll, trip, demoMode, user?.role, onSaved]);

  const money = (v: string) => { const n = digits(v); return n ? (n / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : ''; };

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable style={styles.mask} onPress={onCancel} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, { backgroundColor: c.surface, paddingBottom: insets.bottom + 18 }]}>
          <View style={[styles.grip, { backgroundColor: c.line }]} />
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={{ fontFamily: font.displayBold, fontSize: 19, color: c.text }}>Encerrar viagem</Text>
            <Text style={{ fontSize: 12.5, color: c.muted, marginTop: 2, marginBottom: 14 }}>{placeLabel(trip.origin, trip.originAddr)} → {placeLabel(trip.destination, trip.destAddr)}{trip.plate ? ` · ${trip.plate}` : ''}</Text>

            <Text style={[styles.label, { color: c.muted }]}>Km do painel agora (opcional)</Text>
            <TextInput value={kmEnd} onChangeText={(t) => setKmEnd(t.replace(/\D/g, ''))} keyboardType="number-pad"
              placeholder={trip.kmStart ? `maior que ${trip.kmStart.toLocaleString('pt-BR')}` : 'Ex.: 184900'} placeholderTextColor={c.muted2}
              style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]} />

            <Text style={[styles.label, { color: c.muted }]}>Distância percorrida (km)</Text>
            <TextInput value={dist} onChangeText={(t) => setDist(t.replace(/\D/g, ''))} keyboardType="number-pad"
              placeholder={suggested > 0 ? `${suggested} (calculado)` : 'Ex.: 410'} placeholderTextColor={c.muted2}
              style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]} />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.muted }]}>Frete (se souber)</Text>
                <TextInput value={money(freight)} onChangeText={(t) => setFreight(t.replace(/\D/g, ''))} keyboardType="number-pad"
                  placeholder="R$ 0,00" placeholderTextColor={c.muted2} style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.muted }]}>Pedágio</Text>
                <TextInput value={money(toll)} onChangeText={(t) => setToll(t.replace(/\D/g, ''))} keyboardType="number-pad"
                  placeholder="R$ 0,00" placeholderTextColor={c.muted2} style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]} />
              </View>
            </View>

            {error ? <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12.5, marginBottom: 10 }}>{error}</Text> : null}

            <Pressable onPress={save} disabled={saving} accessibilityRole="button"
              style={({ pressed }) => [styles.cta, { backgroundColor: c.primary }, (saving || pressed) && { opacity: 0.85 }]}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15.5 }}>Salvar viagem</Text>}
            </Pressable>
            <Pressable onPress={onCancel} style={{ alignSelf: 'center', marginTop: 12 }} hitSlop={8}>
              <Text style={{ color: c.muted, fontFamily: font.bodyBold, fontSize: 13 }}>Continuar a viagem</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.bodyBold, fontSize: 11.5, marginBottom: 7 },
  input: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 13, height: 48, fontSize: 15, fontFamily: font.bodyBold, marginBottom: 12 },
  trucks: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  truck: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, minWidth: 104 },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 54, borderRadius: 15 },

  topWrap: { position: 'absolute', left: 12, right: 12, gap: 6 },
  maneuver: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 16,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 7 },
  manDist: { color: '#fff', fontFamily: font.displayBold, fontSize: 24 },
  manText: { color: '#E3ECFF', fontFamily: font.bodyBold, fontSize: 14.5, marginTop: 1 },
  offRoute: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: 18, paddingHorizontal: 11, paddingVertical: 6 },
  mapBtns: { position: 'absolute', left: 14, gap: 10 },
  round: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center', elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 1, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 },
  statsRow: { flexDirection: 'row', marginBottom: 12 },
  waze: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14 },
  end: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 14, borderWidth: 1.5 },

  mask: { flex: 1, backgroundColor: 'rgba(6,14,30,.55)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 22, maxHeight: '88%' },
  grip: { width: 40, height: 5, borderRadius: 6, alignSelf: 'center', marginVertical: 12 },
});
