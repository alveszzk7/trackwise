import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TextInputProps, Pressable, StyleSheet, ScrollView, Platform, Image, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme, font, radius, spacing } from '@/theme/ThemeContext';
import { api } from '@/services/api';
import { useEntries } from '@/context/EntriesContext';

export type EntryKind = 'receita' | 'despesa' | 'viagem' | 'hodometro' | 'veiculo';

const TITLES: Record<EntryKind, string> = {
  receita: 'Nova receita',
  despesa: 'Nova despesa',
  viagem: 'Registrar viagem',
  hodometro: 'Registrar hodômetro',
  veiculo: 'Cadastrar veículo',
};

const LAST_ODO = 418320;

export function EntrySheet({ kind, onClose }: { kind: EntryKind | null; onClose: (msg?: string) => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { addEntry } = useEntries();
  const [type, setType] = useState<'receita' | 'despesa'>('receita');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<string | null>(null);

  useEffect(() => {
    if (kind === 'receita' || kind === 'despesa') setType(kind);
    setFields({});
    setErrors({});
    setReceipt(null);
  }, [kind]);

  if (!kind) return null;
  const effectiveType = kind === 'receita' || kind === 'despesa' ? type : undefined;

  const set = (k: string, v: string) => setFields((f) => ({ ...f, [k]: v }));
  const num = (v?: string) => parseInt((v || '').replace(/\D/g, ''), 10) || 0;

  // Foto do comprovante (câmera ou galeria). Funciona offline — guarda o URI local.
  const pickReceipt = async (fromCamera: boolean) => {
    try {
      const perm = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permissão necessária', 'Autorize o acesso para anexar o comprovante.');
        return;
      }
      const res = fromCamera
        ? await ImagePicker.launchCameraAsync({ quality: 0.5 })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.5, mediaTypes: ImagePicker.MediaTypeOptions.Images });
      if (!res.canceled && res.assets?.[0]) setReceipt(res.assets[0].uri);
    } catch {
      Alert.alert('Ops', 'Não foi possível abrir a câmera/galeria.');
    }
  };

  const submit = async () => {
    const e: Record<string, string> = {};

    if (effectiveType) {
      if (num(fields.amount) <= 0) e.amount = 'Informe um valor maior que zero.';
    }
    if (kind === 'viagem') {
      const ki = num(fields.ki);
      const kf = num(fields.kf);
      if (!ki) e.ki = 'Informe o km inicial.';
      if (!kf || kf <= ki) e.kf = 'O km final deve ser maior que o inicial.';
    }
    if (kind === 'hodometro') {
      if (num(fields.odo) <= LAST_ODO) e.odo = `Deve ser maior que o último registro (${LAST_ODO.toLocaleString('pt-BR')} km).`;
    }
    if (kind === 'veiculo') {
      if ((fields.plate || '').trim().length < 6) e.plate = 'Informe uma placa válida.';
    }

    setErrors(e);
    if (Object.keys(e).length) return;

    // Persiste (offline-first). Não bloqueia a UI se estiver sem rede.
    try {
      if (effectiveType) {
        const valor = num(fields.amount) / 100;
        const cat = fields.category || (effectiveType === 'receita' ? 'Receita' : 'Despesa');
        const date = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
        addEntry({ type: effectiveType, amount: valor, category: cat, vehicle: fields.vehicle, date });
        await api.createEntry({ type: effectiveType, amount: valor, category: cat, date, vehicleId: fields.vehicle, receiptUri: receipt || undefined });
      } else if (kind === 'viagem') {
        await api.createTrip({ vehicleId: fields.vehicle || '', origin: fields.origin || '', destination: fields.destination || '', odometerStart: num(fields.ki), odometerEnd: num(fields.kf) });
      } else if (kind === 'hodometro') {
        await api.createOdometer({ vehicleId: fields.vehicle || '', value: num(fields.odo) });
      } else if (kind === 'veiculo') {
        await api.createVehicle({ plate: fields.plate, model: fields.model || '', year: fields.year || '' });
      }
    } catch {
      /* já enfileirado offline */
    }

    const msg =
      kind === 'viagem' ? `Viagem salva offline ⟳ ${num(fields.kf) - num(fields.ki)} km`
      : kind === 'hodometro' ? 'Hodômetro salvo offline ⟳'
      : kind === 'veiculo' ? 'Veículo cadastrado ✓'
      : `${effectiveType === 'receita' ? 'Receita' : 'Despesa'} salva ✓`;
    onClose(msg);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={() => onClose()}>
      <Pressable style={styles.mask} onPress={() => onClose()} />
      <View style={[styles.sheet, { backgroundColor: c.surface, paddingBottom: insets.bottom + 22 }]}>
        <View style={[styles.grip, { backgroundColor: c.line }]} />
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: c.text }]}>{TITLES[kind]}</Text>

          {effectiveType && (
            <View style={styles.typeToggle}>
              <TypeBtn label="↑ Receita" active={type === 'receita'} tone="in" onPress={() => setType('receita')} />
              <TypeBtn label="↓ Despesa" active={type === 'despesa'} tone="out" onPress={() => setType('despesa')} />
            </View>
          )}

          {effectiveType && (
            <>
              <Field label="Valor (R$)" error={errors.amount}>
                <MoneyInput value={fields.amount} onChange={(v) => set('amount', v)} error={!!errors.amount} />
              </Field>
              <Field label={type === 'receita' ? 'Origem' : 'Categoria'}>
                <Input value={fields.category} onChangeText={(v) => set('category', v)} placeholder={type === 'receita' ? 'Frete concluído' : 'Combustível'} />
              </Field>
              <Field label="Veículo (opcional)">
                <Input value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" />
              </Field>
              <View style={{ paddingHorizontal: 22, paddingBottom: 14 }}>
                <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: c.muted, marginBottom: 7 }}>
                  Comprovante (foto)
                </Text>
                {receipt ? (
                  <View>
                    <Image source={{ uri: receipt }} style={{ width: '100%', height: 170, borderRadius: 14, backgroundColor: c.surface2 }} resizeMode="cover" />
                    <Pressable onPress={() => setReceipt(null)} style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(6,14,30,.72)', borderRadius: 20, padding: 6 }}>
                      <Ionicons name="close" size={16} color="#fff" />
                    </Pressable>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <Pressable onPress={() => pickReceipt(true)} style={[styles.receiptBtn, { borderColor: c.line, backgroundColor: c.surface2 }]}>
                      <Ionicons name="camera" size={18} color={c.primary} />
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.text }}>Tirar foto</Text>
                    </Pressable>
                    <Pressable onPress={() => pickReceipt(false)} style={[styles.receiptBtn, { borderColor: c.line, backgroundColor: c.surface2 }]}>
                      <Ionicons name="image" size={18} color={c.primary} />
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.text }}>Galeria</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </>
          )}

          {kind === 'viagem' && (
            <>
              <Field label="Veículo"><Input value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" /></Field>
              <Field label="Origem"><Input value={fields.origin} onChangeText={(v) => set('origin', v)} placeholder="São Paulo/SP" /></Field>
              <Field label="Destino"><Input value={fields.destination} onChangeText={(v) => set('destination', v)} placeholder="Curitiba/PR" /></Field>
              <Field label="Hodômetro inicial (km)" error={errors.ki}><Input keyboardType="numeric" value={fields.ki} onChangeText={(v) => set('ki', v)} placeholder="418320" error={!!errors.ki} /></Field>
              <Field label="Hodômetro final (km)" error={errors.kf}><Input keyboardType="numeric" value={fields.kf} onChangeText={(v) => set('kf', v)} placeholder="418728" error={!!errors.kf} /></Field>
            </>
          )}

          {kind === 'hodometro' && (
            <>
              <Field label="Veículo"><Input value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" /></Field>
              <Field label="Km atual" error={errors.odo}><Input keyboardType="numeric" value={fields.odo} onChangeText={(v) => set('odo', v)} placeholder="418728" error={!!errors.odo} /></Field>
            </>
          )}

          {kind === 'veiculo' && (
            <>
              <Field label="Placa" error={errors.plate}><Input autoCapitalize="characters" value={fields.plate} onChangeText={(v) => set('plate', v)} placeholder="ABC-1D23" error={!!errors.plate} /></Field>
              <Field label="Modelo"><Input value={fields.model} onChangeText={(v) => set('model', v)} placeholder="Scania R450" /></Field>
              <Field label="Ano"><Input keyboardType="numeric" value={fields.year} onChangeText={(v) => set('year', v)} placeholder="2021" /></Field>
            </>
          )}

          <Pressable style={[styles.submit, { backgroundColor: c.primary }]} onPress={submit}>
            <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15 }}>Salvar</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ paddingHorizontal: 22, paddingBottom: 14 }}>
      <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: c.muted, marginBottom: 7 }}>{label}</Text>
      {children}
      {error ? <Text style={{ fontSize: 11, color: c.bad, fontFamily: font.bodyBold, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}

function Input({ error, ...props }: TextInputProps & { error?: boolean }) {
  const { c } = useTheme();
  return (
    <TextInput
      placeholderTextColor={c.muted2}
      style={{
        fontFamily: font.bodyBold,
        fontSize: 14.5,
        color: c.text,
        backgroundColor: error ? c.badSoft : c.surface2,
        borderWidth: 1.5,
        borderColor: error ? c.bad : c.line,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: Platform.OS === 'ios' ? 13 : 10,
      }}
      {...props}
    />
  );
}

function MoneyInput({ value, onChange, error }: { value?: string; onChange: (v: string) => void; error?: boolean }) {
  const format = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    const n = (parseInt(digits, 10) / 100).toFixed(2).replace('.', ',');
    return 'R$ ' + n.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };
  return <Input keyboardType="numeric" value={value ? format(value) : ''} onChangeText={(v: string) => onChange(v)} placeholder="R$ 0,00" error={error} />;
}

function TypeBtn({ label, active, tone, onPress }: { label: string; active: boolean; tone: 'in' | 'out'; onPress: () => void }) {
  const { c } = useTheme();
  const fg = tone === 'in' ? c.good : c.bad;
  const bg = tone === 'in' ? c.goodSoft : c.badSoft;
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        borderWidth: 1.5,
        borderColor: active ? fg : c.line,
        backgroundColor: active ? bg : c.surface2,
        borderRadius: 14,
        paddingVertical: 13,
        alignItems: 'center',
      }}
    >
      <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: active ? fg : c.muted }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mask: { flex: 1, backgroundColor: 'rgba(6,14,30,.55)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '88%' },
  grip: { width: 40, height: 5, borderRadius: 6, alignSelf: 'center', marginVertical: 12 },
  title: { fontFamily: font.displayBold, fontSize: 18, marginHorizontal: 22, marginBottom: 12 },
  typeToggle: { flexDirection: 'row', gap: 10, paddingHorizontal: 22, paddingBottom: 16 },
  receiptBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderRadius: 14, paddingVertical: 14 },
  submit: { marginHorizontal: 22, marginTop: 8, borderRadius: 15, paddingVertical: 15, alignItems: 'center' },
});
