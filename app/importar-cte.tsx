import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, ScreenHeader } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { dbEnabled, dbAddTrip, dbFindVehicleIdByPlate } from '@/services/db';
import { parseCte, type CteData } from '@/services/cte';

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function ImportarCte() {
  const { c } = useTheme();
  const router = useRouter();
  const [xml, setXml] = useState('');
  const [data, setData] = useState<CteData | null>(null);
  const [saving, setSaving] = useState(false);

  // Campos editáveis após a análise.
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [freight, setFreight] = useState('');
  const [dist, setDist] = useState('');
  const [date, setDate] = useState('');
  const [cargo, setCargo] = useState('');
  const [plate, setPlate] = useState('');

  const analyze = () => {
    const d = parseCte(xml);
    if (!d) {
      Alert.alert('Não reconhecido', 'O texto colado não parece um CT-e/MDF-e válido. Cole o conteúdo do arquivo XML.');
      return;
    }
    setData(d);
    setOrigin(d.origin ?? '');
    setDestination(d.destination ?? '');
    setFreight(d.freightValue != null ? String(d.freightValue) : '');
    setDist(d.distanceKm != null ? String(d.distanceKm) : '');
    setDate(d.date ?? todayISO());
    setCargo(d.cargo ?? '');
    setPlate(d.plate ?? '');
  };

  const num = (s: string) => { const v = parseFloat(s.replace(',', '.')); return Number.isFinite(v) ? v : 0; };

  const createTrip = async () => {
    if (!origin.trim() || !destination.trim()) { Alert.alert('Faltam dados', 'Origem e destino são obrigatórios.'); return; }
    // Frete zerado distorce margem e rentabilidade — exige um valor real.
    if (num(freight) <= 0) { Alert.alert('Valor do frete', 'Informe o valor do frete (maior que zero).'); return; }
    setSaving(true);
    try {
      const vehicleId = plate.trim() ? await dbFindVehicleIdByPlate(plate.trim()) : undefined;
      await dbAddTrip({
        origin: origin.trim(), destination: destination.trim(), date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayISO(),
        cargo: cargo.trim() || null, status: 'concluida', distanceKm: num(dist), freightValue: num(freight),
        odometerStart: null, odometerEnd: null, tollCost: null, otherCost: null,
        vehicleId: vehicleId ?? null, driverId: null,
      });
      Alert.alert('Viagem criada', `Frete de ${origin} para ${destination} importado com sucesso.`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Erro', 'Não foi possível criar a viagem. Verifique a conexão.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader
          eyebrow="OPERAÇÃO" title="Importar CT-e" subtitle="Cria a viagem a partir do XML fiscal"
          right={
            <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
              <Ionicons name="close" size={18} color={c.text} />
            </Pressable>
          }
        />

        {!dbEnabled ? (
          <Card style={{ marginHorizontal: spacing.lg, padding: 16 }}>
            <Text style={{ color: c.muted, fontSize: 13 }}>Conecte o Firebase/Data Connect para importar.</Text>
          </Card>
        ) : (
          <>
            <Card style={{ marginHorizontal: spacing.lg, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Ionicons name="information-circle" size={18} color={c.primary} style={{ marginTop: 1 }} />
              <Text style={{ flex: 1, fontSize: 11.5, color: c.muted, lineHeight: 17 }}>
                Abra o arquivo XML do CT-e (ou MDF-e) no computador ou no e-mail, copie todo o conteúdo e cole abaixo.
                Eu extraio origem, destino, valor e placa e crio a viagem.
              </Text>
            </Card>

            <View style={{ paddingHorizontal: spacing.lg, marginTop: 12 }}>
              <Text style={{ fontSize: 12, color: c.muted, fontFamily: font.bodyBold, marginBottom: 6 }}>XML do CT-e / MDF-e</Text>
              <TextInput
                value={xml}
                onChangeText={setXml}
                placeholder="Cole aqui o conteúdo do XML…"
                placeholderTextColor={c.muted2}
                multiline
                textAlignVertical="top"
                style={{ minHeight: 120, borderRadius: 12, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface2, padding: 12, color: c.text, fontSize: 12.5 }}
              />
              <Pressable onPress={analyze} disabled={!xml.trim()} style={({ pressed }) => [styles.cta, { backgroundColor: c.primarySoft, marginTop: 10 }, !xml.trim() && { opacity: 0.5 }, pressed && { opacity: 0.8 }]}>
                <Ionicons name="scan-outline" size={16} color={c.primary} />
                <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>Analisar</Text>
              </Pressable>
            </View>

            {data && (
              <Card style={{ marginHorizontal: spacing.lg, marginTop: 14, padding: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 }}>
                  <Ionicons name="checkmark-circle" size={16} color={c.good} />
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.text }}>
                    {data.kind === 'mdfe' ? 'MDF-e' : 'CT-e'} lido{data.numero ? ` · nº ${data.numero}` : ''} — confira e ajuste
                  </Text>
                </View>
                <Field c={c} label="Origem" value={origin} onChangeText={setOrigin} />
                <Field c={c} label="Destino" value={destination} onChangeText={setDestination} />
                <Field c={c} label="Valor do frete (R$)" value={freight} onChangeText={setFreight} keyboardType="decimal-pad" />
                <Field c={c} label="Distância (km)" value={dist} onChangeText={setDist} keyboardType="number-pad" />
                <Field c={c} label="Data" value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" />
                <Field c={c} label="Carga" value={cargo} onChangeText={setCargo} />
                <Field c={c} label="Placa do veículo" value={plate} onChangeText={setPlate} placeholder="opcional — vincula ao caminhão" />

                <Pressable onPress={createTrip} disabled={saving} style={({ pressed }) => [styles.saveBtn, { backgroundColor: c.primary }, saving && { opacity: 0.6 }, pressed && { opacity: 0.85 }]}>
                  {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15 }}>Criar viagem</Text>}
                </Pressable>
              </Card>
            )}
            <View style={{ height: 24 }} />
          </>
        )}
      </ResponsiveScroll>
    </View>
  );
}

function Field({ c, label, ...props }: any) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={{ fontSize: 11.5, color: c.muted, fontFamily: font.bodyBold, marginBottom: 5 }}>{label}</Text>
      <TextInput placeholderTextColor={c.muted2} style={{ height: 44, borderRadius: 11, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface2, paddingHorizontal: 12, color: c.text, fontSize: 13.5 }} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: 44, borderRadius: 12 },
  saveBtn: { height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
});
