import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { dbEnabled, dbListVehicles, type DbVehicle } from '@/services/db';
import { useLocationTracking } from '@/hooks/useLocationTracking';

/** ISO -> "há X s / min". */
function ago(iso: string): string {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `há ${s}s`;
  const m = Math.floor(s / 60);
  return `há ${m} min`;
}

export default function Rastrear() {
  const { c } = useTheme();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<DbVehicle[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);

  const { status, last, sent, start, stop } = useLocationTracking();
  const tracking = status === 'tracking';

  useEffect(() => {
    if (!dbEnabled) { setVehicles([]); setLoading(false); return; }
    let alive = true;
    dbListVehicles()
      .then((vs) => { if (alive) { setVehicles(vs); if (vs.length === 1) setPicked(vs[0].id); } })
      .catch(() => { if (alive) setVehicles([]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const toggle = useCallback(() => {
    if (tracking) { stop(); return; }
    if (picked) start(picked);
  }, [tracking, picked, start, stop]);

  const list = vehicles ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader
          eyebrow="MODO MOTORISTA"
          title="Rastrear pelo celular"
          subtitle="Compartilha a posição do caminhão em tempo real, sem hardware"
          right={
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}
            >
              <Ionicons name="close" size={18} color={c.text} />
            </Pressable>
          }
        />
        {/* Como funciona */}
        <Card style={{ marginHorizontal: spacing.lg, padding: 14, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="navigate" size={18} color={c.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>Como funciona</Text>
            <Text style={{ fontSize: 12, color: c.muted, marginTop: 3, lineHeight: 18 }}>
              Escolha o caminhão e toque em iniciar. Com o app aberto na viagem, a posição do celular
              atualiza o pino no mapa da frota. Sem chip, sem rastreador. Para funcionar com o app
              fechado é preciso um rastreador de hardware.
            </Text>
          </View>
        </Card>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 32 }} color={c.primary} />
        ) : !dbEnabled ? (
          <EmptyState icon="cloud-offline" title="Banco não configurado"
            subtitle="Conecte o Firebase/Data Connect para enviar a posição." />
        ) : list.length === 0 ? (
          <EmptyState icon="car-outline" title="Nenhum veículo cadastrado"
            subtitle="Cadastre um caminhão na aba Frota para poder rastreá-lo." />
        ) : (
          <>
            <SectionHeader title="Qual caminhão você está dirigindo?" />
            <Card style={{ marginHorizontal: spacing.lg }}>
              {list.map((v, i) => {
                const on = picked === v.id;
                return (
                  <Pressable
                    key={v.id}
                    disabled={tracking}
                    onPress={() => setPicked(v.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on, disabled: tracking }}
                    accessibilityLabel={`${v.plate}, ${v.model}`}
                    style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, tracking && !on && { opacity: 0.4 }]}
                  >
                    <View style={[styles.radio, { borderColor: on ? c.primary : c.line }]}>
                      {on ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.primary }} /> : null}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: c.text }}>{v.plate}</Text>
                      <Text style={{ fontSize: 11.5, color: c.muted }}>{v.model}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </Card>

            {/* Botão iniciar/parar */}
            <View style={{ paddingHorizontal: spacing.lg, marginTop: 16 }}>
              <Pressable
                onPress={toggle}
                disabled={!picked || status === 'requesting'}
                accessibilityRole="button"
                accessibilityLabel={tracking ? 'Parar rastreamento' : 'Iniciar rastreamento'}
                style={({ pressed }) => [
                  styles.cta,
                  { backgroundColor: tracking ? c.bad : c.primary },
                  (!picked || status === 'requesting') && { opacity: 0.5 },
                  pressed && { opacity: 0.85 },
                ]}
              >
                {status === 'requesting' ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name={tracking ? 'stop-circle' : 'play-circle'} size={20} color="#fff" />
                    <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15 }}>
                      {tracking ? 'Parar rastreamento' : 'Iniciar rastreamento'}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>

            {/* Estado ao vivo */}
            {status === 'denied' ? (
              <Card style={{ marginHorizontal: spacing.lg, marginTop: 16, padding: 14, backgroundColor: c.badSoft }}>
                <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 13 }}>Permissão de localização negada</Text>
                <Text style={{ color: c.muted, fontSize: 12, marginTop: 4 }}>
                  Autorize o acesso à localização nas configurações do celular para usar o modo motorista.
                </Text>
              </Card>
            ) : status === 'error' ? (
              <Card style={{ marginHorizontal: spacing.lg, marginTop: 16, padding: 14, backgroundColor: c.badSoft }}>
                <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 13 }}>Não foi possível acessar o GPS</Text>
                <Text style={{ color: c.muted, fontSize: 12, marginTop: 4 }}>Tente novamente em um dispositivo com localização ativa.</Text>
              </Card>
            ) : tracking ? (
              <Card style={{ marginHorizontal: spacing.lg, marginTop: 16, padding: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.good }} />
                  <Text style={{ color: c.good, fontFamily: font.bodyBold, fontSize: 12 }}>AO VIVO · enviando posição</Text>
                </View>
                {last ? (
                  <View style={{ gap: 6 }}>
                    <Info c={c} label="Coordenada" value={`${last.lat.toFixed(5)}, ${last.lng.toFixed(5)}`} />
                    <Info c={c} label="Velocidade" value={last.speedKmh != null ? `${Math.round(last.speedKmh)} km/h` : '—'} />
                    <Info c={c} label="Última leitura" value={ago(last.at)} />
                    <Info c={c} label="Enviados ao banco" value={String(sent)} />
                  </View>
                ) : (
                  <Text style={{ color: c.muted, fontSize: 12 }}>Aguardando o primeiro ponto de GPS…</Text>
                )}
                <Text style={{ color: c.muted2, fontSize: 11, marginTop: 12 }}>
                  Mantenha o app aberto durante a viagem. O rastreamento para quando você sai desta tela.
                </Text>
              </Card>
            ) : null}
          </>
        )}
      </ResponsiveScroll>
    </View>
  );
}

function Info({ c, label, value }: { c: any; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ color: c.muted, fontSize: 12.5 }}>{label}</Text>
      <Text style={{ color: c.text, fontSize: 12.5, fontFamily: font.bodyBold }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: 14 },
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
