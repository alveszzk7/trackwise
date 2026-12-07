import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { dbEnabled, dbListVehicles, dbSetVehicleDevice, type DbVehicle } from '@/services/db';
import { useLocationTracking } from '@/hooks/useLocationTracking';
import { useAuth } from '@/context/AuthContext';
import { saveError } from '@/components/EntrySheet';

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
  const { user, canDo } = useAuth();
  // Vincular IMEI de rastreador é tarefa de gestão — o motorista só rastreia.
  const canManage = canDo('fleet.edit');
  const [vehicles, setVehicles] = useState<DbVehicle[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);

  const { status, last, sent, pushError, start, stop } = useLocationTracking();
  const tracking = status === 'tracking';

  // Vínculo do rastreador de hardware (IMEI) por veículo.
  const [imei, setImei] = useState<Record<string, string>>({});
  const [savingImei, setSavingImei] = useState<string | null>(null);
  const [imeiMsg, setImeiMsg] = useState<Record<string, { ok: boolean; text: string }>>({});

  useEffect(() => {
    if (!dbEnabled) { setVehicles([]); setLoading(false); return; }
    let alive = true;
    dbListVehicles()
      .then((vs) => {
        if (!alive) return;
        setVehicles(vs);
        if (vs.length === 1) setPicked(vs[0].id);
        setImei(Object.fromEntries(vs.map((v) => [v.id, v.deviceId ?? ''])));
      })
      .catch(() => { if (alive) setVehicles([]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const saveImei = useCallback(async (id: string) => {
    setSavingImei(id);
    try {
      const val = (imei[id] ?? '').trim();
      if (val && !/^\d{15}$/.test(val)) {
        setImeiMsg((m) => ({ ...m, [id]: { ok: false, text: 'O IMEI tem 15 números (está na etiqueta do rastreador).' } }));
        return;
      }
      await dbSetVehicleDevice(id, val || null);
      setVehicles((prev) => prev?.map((v) => (v.id === id ? { ...v, deviceId: val || null } : v)) ?? prev);
      setImeiMsg((m) => ({ ...m, [id]: { ok: true, text: val ? 'Rastreador vinculado ✓' : 'Rastreador desvinculado' } }));
    } catch (e) {
      setImeiMsg((m) => ({ ...m, [id]: { ok: false, text: saveError(e) } }));
    } finally {
      setSavingImei(null);
    }
  }, [imei]);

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
            subtitle="Cadastre um caminhão na aba Frota (ou no botão + Veículo do M2M) para poder rastreá-lo." />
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
                {pushError ? (
                  <Text style={{ color: c.bad, fontSize: 12, marginTop: 10, fontFamily: font.bodyBold }}>{pushError}</Text>
                ) : null}
                <Text style={{ color: c.muted2, fontSize: 11, marginTop: 12 }}>
                  Mantenha o app aberto durante a viagem. O rastreamento para quando você sai desta tela.
                </Text>
              </Card>
            ) : null}

            {/* Rastreador de hardware: vincula o IMEI ao caminhão (só gestão) */}
            {canManage && (<>
            <SectionHeader title="Rastreador de hardware (IMEI)" />
            <Card style={{ marginHorizontal: spacing.lg, padding: 14, gap: 4 }}>
              <Text style={{ fontSize: 12, color: c.muted, lineHeight: 18, marginBottom: 6 }}>
                Se o caminhão tem um rastreador (ex.: HE-214W), coloque o IMEI dele aqui. É assim que a
                posição enviada pela plataforma encontra o caminhão certo no mapa.
              </Text>
              {list.map((v, i) => (
                <View key={v.id} style={[{ paddingTop: 12 }, i > 0 && { borderTopColor: c.line, borderTopWidth: 1, marginTop: 6 }]}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text, marginBottom: 6 }}>{v.plate}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <TextInput
                      value={imei[v.id] ?? ''}
                      onChangeText={(t) => setImei((m) => ({ ...m, [v.id]: t }))}
                      placeholder="IMEI do rastreador"
                      placeholderTextColor={c.muted2}
                      keyboardType="number-pad"
                      accessibilityLabel={`IMEI do rastreador do ${v.plate}`}
                      style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]}
                    />
                    <Pressable
                      onPress={() => saveImei(v.id)}
                      disabled={savingImei === v.id || (imei[v.id] ?? '') === (v.deviceId ?? '')}
                      accessibilityRole="button"
                      accessibilityLabel={`Salvar IMEI do ${v.plate}`}
                      style={({ pressed }) => [
                        styles.saveBtn,
                        { backgroundColor: c.primary },
                        (savingImei === v.id || (imei[v.id] ?? '') === (v.deviceId ?? '')) && { opacity: 0.4 },
                        pressed && { opacity: 0.8 },
                      ]}
                    >
                      {savingImei === v.id ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 12.5 }}>Salvar</Text>
                      )}
                    </Pressable>
                  </View>
                  {imeiMsg[v.id] ? (
                    <Text style={{ fontSize: 11, color: imeiMsg[v.id].ok ? c.good : c.bad, marginTop: 5, fontFamily: font.bodyBold }}>{imeiMsg[v.id].text}</Text>
                  ) : v.deviceId ? (
                    <Text style={{ fontSize: 10.5, color: c.good, marginTop: 5 }}>✓ rastreador vinculado</Text>
                  ) : null}
                </View>
              ))}
            </Card>
            </>)}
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
  input: { flex: 1, height: 42, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, fontSize: 13.5 },
  saveBtn: { height: 42, minWidth: 72, paddingHorizontal: 14, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
