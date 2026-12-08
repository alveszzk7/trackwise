import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TextInputProps, Pressable, StyleSheet, ScrollView, Platform, Image, Alert, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme, font, radius, spacing } from '@/theme/ThemeContext';
import { dbAddVehicle, dbAddTrip, dbAddFuelEntry, dbAddPayable, dbFindVehicleIdByPlate, dbListVehicles, dbReportOdometer, dbUpdateVehicleOdometer, dbMyDriver } from '@/services/db';
import { useEntries } from '@/context/EntriesContext';
import { useAuth } from '@/context/AuthContext';
import { CityField } from '@/components/CityField';
import { dbAddMyTrip, dbListDrivers } from '@/services/db';
import { getMyDriverId } from '@/services/driverLink';
import { loadRecentCities, pushRecentCities } from '@/services/recentCities';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';

export type EntryKind = 'receita' | 'despesa' | 'viagem' | 'abastecimento' | 'conta' | 'hodometro' | 'veiculo';

const TITLES: Record<EntryKind, string> = {
  receita: 'Nova receita',
  despesa: 'Nova despesa',
  viagem: 'Registrar viagem',
  abastecimento: 'Registrar abastecimento',
  conta: 'Nova conta',
  hodometro: 'Registrar hodômetro',
  veiculo: 'Cadastrar veículo',
};

/** Data de hoje em ISO (YYYY-MM-DD) no fuso do aparelho. Não usar toISOString:
 *  ele é UTC e, depois das 21h no Brasil, já devolve o dia seguinte. */
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** Hoje em DD/MM/AAAA (valor inicial do campo Data). */
const todayBR = () => todayISO().split('-').reverse().join('/');

/** Categorias mais usadas — um toque e mantém o "Para onde foi o dinheiro" organizado. */
const QUICK_CATEGORIES: Record<'receita' | 'despesa', string[]> = {
  receita: ['Frete', 'Adiantamento de frete', 'Outras receitas'],
  despesa: ['Diesel', 'Pedágio', 'Manutenção', 'Pneus', 'Salários', 'Seguro', 'Impostos', 'Alimentação', 'Outras despesas'],
};

const LAST_PLATE_KEY = '@trackwise/last-plate';
const QUICK_AMOUNTS = [5000, 10000, 20000, 50000, 100000, 200000];

/** "24/09/2026" -> "2026-09-24". Devolve null se a data for inválida. */
export function parseBrDate(v?: string): string | null {
  const m = (v || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [, d, mo, y] = m;
  const day = Number(d);
  const month = Number(mo);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const iso = `${y}-${mo}-${d}`;
  const dt = new Date(`${iso}T00:00:00`);
  // rejeita datas que "viram" (ex.: 31/02)
  if (Number.isNaN(dt.getTime()) || dt.getDate() !== day) return null;
  return iso;
}

/** Máscara progressiva de data: 24092026 -> 24/09/2026 */
export const maskDate = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

/** Mensagem legível para o erro do servidor (as travas de acesso já vêm em pt-BR). */
export function saveError(err: unknown): string {
  const m = err instanceof Error ? err.message : String(err ?? '');
  if (/network|fetch|unavailable|timeout/i.test(m)) return 'Sem conexão. Verifique a internet e tente de novo.';
  if (/Sem empresa ativa/i.test(m)) return 'Sua sessão expirou. Entre novamente.';
  if (/unique constraint|duplicate key/i.test(m) && /plate/i.test(m)) return 'Essa placa já está cadastrada na sua frota.';
  const known = m.match(/(Sem acesso a esta empresa|Acesso desativado|Seu perfil não pode[^.\n"]*|Perfil sem permissão[^.\n"]*|Km muito acima[^\n"(]*|(?:Veículo|Motorista|Viagem) não encontrad[ao] nesta empresa|Só [^.\n"]*)/);
  if (known) return known[1].trim();
  // Mostra um trecho do motivo real: sem isso, ninguém sabe por que não salvou.
  const detail = m.replace(/\s+/g, ' ').trim().slice(0, 140);
  return detail ? `Não foi possível salvar: ${detail}` : 'Não foi possível salvar. Tente de novo.';
}

export function EntrySheet({ kind, onClose }: { kind: EntryKind | null; onClose: (msg?: string) => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { addEntry } = useEntries();
  const { user, demoMode } = useAuth();
  const kb = useKeyboardHeight();
  const { height: winH } = useWindowDimensions();
  const [type, setType] = useState<'receita' | 'despesa'>('receita');
  const [payKind, setPayKind] = useState<'pagar' | 'receber'>('pagar');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [recentCities, setRecentCities] = useState<string[]>([]);
  const [driverList, setDriverList] = useState<{ id: string; name: string }[]>([]);
  const [plates, setPlates] = useState<string[]>([]);
  // Quem pode escolher o motorista da viagem (o motorista só lança no próprio nome).
  const picksDriver = user?.role === 'admin' || user?.role === 'gestor';

  useEffect(() => {
    if (kind === 'receita' || kind === 'despesa') setType(kind);
    setFields({});
    setErrors({});
    setReceipt(null);
    setSaving(false);
    if (kind === 'viagem') {
      loadRecentCities().then(setRecentCities);
      if (picksDriver) dbListDrivers().then((ds) => setDriverList(ds.map((d) => ({ id: d.id, name: d.name })))).catch(() => setDriverList([]));
    }
    if ((kind === 'receita' || kind === 'despesa') && !picksDriver) {
      const defaultCat = kind === 'receita' ? 'Frete' : 'Diesel';
      setFields((f) => ({ ...f, category: defaultCat }));
      dbMyDriver().then((d) => {
        if (d?.vehicle?.plate) setFields((f) => ({ ...f, vehicle: d.vehicle!.plate }));
      }).catch(() => {});
    }
    // Veículo já escolhido: o do motorista (acima), senão o último usado, senão o 1º da frota.
    if (kind && kind !== 'veiculo') {
      Promise.all([dbListVehicles().catch(() => []), AsyncStorage.getItem(LAST_PLATE_KEY).catch(() => null)])
        .then(([vs, last]) => {
          const ps = vs.map((v) => v.plate.trim().toUpperCase());
          setPlates(ps);
          const pick = last && ps.includes(last) ? last : ps[0];
          if (pick) setFields((f) => (f.vehicle ? f : { ...f, vehicle: pick }));
        });
    } else {
      setPlates([]);
    }
  }, [kind, picksDriver]);

  if (!kind) return null;
  const effectiveType = kind === 'receita' || kind === 'despesa' ? type : undefined;

  const set = (k: string, v: string) => setFields((f) => ({ ...f, [k]: v }));
  const num = (v?: string) => parseInt((v || '').replace(/\D/g, ''), 10) || 0;
  /** Decimal digitado em pt-BR ("340,5") -> 340.5. Usado em litros. */
  const dec = (v?: string) => parseFloat((v || '').replace(/\./g, '').replace(',', '.')) || 0;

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
    const usedPlate = (fields.vehicle || '').trim().toUpperCase();
    if (usedPlate) AsyncStorage.setItem(LAST_PLATE_KEY, usedPlate).catch(() => {});

    if (effectiveType) {
      if (num(fields.amount) <= 0) e.amount = 'Informe um valor maior que zero.';
      const iso = parseBrDate(fields.date ?? todayBR());
      if (!iso) e.date = 'Data inválida. Use DD/MM/AAAA.';
      else if (iso > todayISO()) e.date = 'Data no futuro: para algo que ainda vai acontecer, cadastre uma Conta.';
    }
    if (kind === 'viagem') {
      const ki = num(fields.ki);
      const kf = num(fields.kf);
      if (!ki) e.ki = 'Informe o km inicial.';
      if (!kf || kf <= ki) e.kf = 'O km final deve ser maior que o inicial.';
      if (num(fields.freight) <= 0) e.freight = 'Informe o valor do frete (é o que define a margem).';
      if (!(fields.origin || '').trim()) e.origin = 'Informe a origem.';
      if (!(fields.destination || '').trim()) e.destination = 'Informe o destino.';
    }
    if (kind === 'abastecimento') {
      if (num(fields.liters) <= 0) e.liters = 'Informe os litros.';
      if (num(fields.fuelTotal) <= 0) e.fuelTotal = 'Informe o valor pago.';
    }
    if (kind === 'conta') {
      if (num(fields.amount) <= 0) e.amount = 'Informe um valor maior que zero.';
      if (!(fields.description || '').trim()) e.description = 'Descreva a conta.';
      if (!parseBrDate(fields.due)) e.due = 'Vencimento inválido. Use DD/MM/AAAA.';
    }
    if (kind === 'hodometro') {
      if (!(fields.vehicle || '').trim()) e.vehicle = 'Informe a placa do veículo.';
      if (num(fields.odo) <= 0) e.odo = 'Informe o km atual.';
    }
    if (kind === 'veiculo') {
      if ((fields.plate || '').trim().length < 6) e.plate = 'Informe uma placa válida.';
    }

    setErrors(e);
    if (Object.keys(e).length || saving) return;

    // Lançamento financeiro: vai para a fila local do EntriesContext (funciona
    // offline e sincroniza ao reconectar). O resto grava direto no banco — e, se
    // falhar, o erro aparece aqui em vez de um "salvo ✓" falso.
    setSaving(true);
    try {
      if (demoMode && !effectiveType) {
        // Demonstração: nada vai para o banco (só os lançamentos do caixa aparecem na tela fictícia).
        onClose('Demonstração: não foi gravado. Desligue a demonstração no Perfil para salvar de verdade.');
        return;
      } else if (kind === 'hodometro') {
        const plate = fields.vehicle.trim().toUpperCase();
        const v = (await dbListVehicles()).find((x) => x.plate.trim().toUpperCase() === plate);
        if (!v) { setErrors({ vehicle: 'Veículo não encontrado na frota.' }); return; }
        const km = num(fields.odo);
        if (v.odometerKm != null && km <= v.odometerKm) {
          setErrors({ odo: `Deve ser maior que o último registro (${v.odometerKm.toLocaleString('pt-BR')} km).` });
          return;
        }
        // Motorista usa a operação com limite de salto; gestor/admin, a completa.
        const save = user?.role === 'operador' ? dbReportOdometer : dbUpdateVehicleOdometer;
        if ((await save(v.id, km)) === 0) {
          setErrors({ odo: 'O km já foi atualizado por outra pessoa. Confira o valor.' });
          return;
        }
      } else if (effectiveType) {
        const valor = num(fields.amount) / 100;
        const cat = (fields.category || '').trim() || (effectiveType === 'receita' ? 'Outras receitas' : 'Outras despesas');
        const isoDate = parseBrDate(fields.date ?? todayBR())!;
        const date = isoDate.split('-').reverse().slice(0, 2).join('/');
        const vehicle = (fields.vehicle || '').trim().toUpperCase() || undefined;
        addEntry({ type: effectiveType, amount: valor, category: cat, vehicle, date, isoDate });
      } else if (kind === 'veiculo') {
        await dbAddVehicle({
          plate: fields.plate.trim().toUpperCase(),
          model: fields.model || '—',
          year: fields.year || undefined,
          status: 'off',
        });
      } else if (kind === 'viagem') {
        const ki = num(fields.ki);
        const kf = num(fields.kf);
        const trip = {
          origin: (fields.origin || '').trim(),
          destination: (fields.destination || '').trim(),
          date: todayISO(),
          cargo: fields.cargo || undefined,
          status: 'concluida',
          distanceKm: kf - ki,
          odometerStart: ki,
          odometerEnd: kf,
          freightValue: num(fields.freight) / 100,
          tollCost: num(fields.toll) / 100 || undefined,
          vehicleId: await dbFindVehicleIdByPlate(fields.vehicle),
        };
        // Gestor/admin escolhe o motorista; o motorista lança no próprio nome
        // (o servidor confere) — assim a viagem entra na nota e no histórico dele.
        if (picksDriver) await dbAddTrip({ ...trip, driverId: fields.driverId || undefined });
        else await dbAddMyTrip({ ...trip, driverId: (user ? await getMyDriverId(user) : null) ?? undefined });
        pushRecentCities(fields.destination, fields.origin);
      } else if (kind === 'abastecimento') {
        const liters = dec(fields.liters);
        const total = num(fields.fuelTotal) / 100;
        await dbAddFuelEntry({
          date: todayISO(),
          liters,
          pricePerLiter: liters > 0 ? total / liters : 0,
          totalCost: total,
          odometerKm: num(fields.odo) || undefined,
          station: fields.station || undefined,
          vehicleId: await dbFindVehicleIdByPlate(fields.vehicle),
        });
      } else if (kind === 'conta') {
        await dbAddPayable({
          kind: payKind,
          description: (fields.description || '').trim(),
          counterparty: fields.counterparty || undefined,
          category: fields.category || undefined,
          amount: num(fields.amount) / 100,
          dueDate: parseBrDate(fields.due)!,
          vehicleId: await dbFindVehicleIdByPlate(fields.vehicle),
        });
      }
    } catch (err) {
      setErrors({ save: saveError(err) });
      return;
    } finally {
      setSaving(false);
    }

    const msg =
      kind === 'viagem' ? `Viagem salva ✓ · ${num(fields.kf) - num(fields.ki)} km`
      : kind === 'abastecimento' ? `Abastecimento salvo ✓ · ${dec(fields.liters).toLocaleString('pt-BR')} L`
      : kind === 'conta' ? `Conta ${payKind === 'pagar' ? 'a pagar' : 'a receber'} salva ✓`
      : kind === 'hodometro' ? `Hodômetro salvo ✓ · ${num(fields.odo).toLocaleString('pt-BR')} km`
      : kind === 'veiculo' ? 'Veículo cadastrado ✓'
      : `${effectiveType === 'receita' ? 'Receita' : 'Despesa'} salva ✓`;
    onClose(msg);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={() => onClose()}>
      <Pressable style={styles.mask} onPress={() => onClose()} />
      <View style={[styles.sheet, { backgroundColor: c.surface, bottom: kb, paddingBottom: kb ? 12 : insets.bottom + 22, maxHeight: winH - kb - insets.top - 24 }]}>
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
                <View style={styles.quickCats}>
                  {QUICK_AMOUNTS.map((cents) => {
                    const on = fields.amount === String(cents);
                    const label = cents >= 100000 ? `${cents / 100000}k` : `R$ ${(cents / 100).toFixed(0)}`;
                    return (
                      <Pressable key={cents} onPress={() => set('amount', String(cents))} accessibilityRole="button"
                        style={[styles.quickCat, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface2, marginTop: 8 }]}>
                        <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: on ? c.primary : c.muted }}>{label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Field>
              <Field label={type === 'receita' ? 'Origem' : 'Categoria'}>
                <View style={styles.quickCats}>
                  {QUICK_CATEGORIES[type].map((qc) => {
                    const on = (fields.category || '').trim().toLowerCase() === qc.toLowerCase();
                    return (
                      <Pressable key={qc} onPress={() => set('category', qc)} accessibilityRole="button" accessibilityState={{ selected: on }}
                        style={[styles.quickCat, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface2 }]}>
                        <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: on ? c.primary : c.muted }}>{qc}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Input value={fields.category} onChangeText={(v) => set('category', v)} placeholder="ou digite outra" />
              </Field>
              <Field label="Data" error={errors.date}>
                <Input value={fields.date ?? todayBR()} onChangeText={(v) => set('date', maskDate(v))} placeholder="DD/MM/AAAA" keyboardType="number-pad" maxLength={10} error={!!errors.date} />
              </Field>
              <Field label="Veículo (opcional)">
                <Input value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" autoCapitalize="characters" /><PlateChips plates={plates} value={fields.vehicle} onPick={(p) => set('vehicle', p)} />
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

          {kind === 'conta' && (
            <>
              <View style={styles.typeToggle}>
                <TypeBtn label="↓ A pagar" active={payKind === 'pagar'} tone="out" onPress={() => setPayKind('pagar')} />
                <TypeBtn label="↑ A receber" active={payKind === 'receber'} tone="in" onPress={() => setPayKind('receber')} />
              </View>
              <Field label="Valor (R$)" error={errors.amount}>
                <MoneyInput value={fields.amount} onChange={(v) => set('amount', v)} error={!!errors.amount} />
              </Field>
              <Field label="Vencimento" error={errors.due}>
                <Input
                  keyboardType="numeric"
                  value={fields.due}
                  onChangeText={(v) => set('due', maskDate(v))}
                  placeholder="DD/MM/AAAA"
                  error={!!errors.due}
                />
              </Field>
              <Field label="Descrição" error={errors.description}>
                <Input value={fields.description} onChangeText={(v) => set('description', v)} placeholder="Parcela do financiamento" error={!!errors.description} />
              </Field>
              <Field label={payKind === 'pagar' ? 'Fornecedor (opcional)' : 'Cliente (opcional)'}>
                <Input value={fields.counterparty} onChangeText={(v) => set('counterparty', v)} placeholder={payKind === 'pagar' ? 'Banco / Posto' : 'Transportadora X'} />
              </Field>
              <Field label="Categoria (opcional)">
                <Input value={fields.category} onChangeText={(v) => set('category', v)} placeholder="Financiamento" />
              </Field>
              <Field label="Veículo (opcional)">
                <Input autoCapitalize="characters" value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" /><PlateChips plates={plates} value={fields.vehicle} onPick={(p) => set('vehicle', p)} />
              </Field>
            </>
          )}

          {kind === 'viagem' && (
            <>
              <Field label="Valor do frete (R$)" error={errors.freight}>
                <MoneyInput value={fields.freight} onChange={(v) => set('freight', v)} error={!!errors.freight} />
              </Field>
              <Field label="Pedágio (R$)">
                <MoneyInput value={fields.toll} onChange={(v) => set('toll', v)} />
              </Field>
              <Field label="Veículo"><Input autoCapitalize="characters" value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" /><PlateChips plates={plates} value={fields.vehicle} onPick={(p) => set('vehicle', p)} /></Field>
              {picksDriver && driverList.length > 0 ? (
                <Field label="Motorista">
                  <View style={styles.quickCats}>
                    {driverList.map((d) => {
                      const on = fields.driverId === d.id;
                      return (
                        <Pressable key={d.id} onPress={() => set('driverId', on ? '' : d.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                          style={[styles.quickCat, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface2 }]}>
                          <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: on ? c.primary : c.muted }}>{d.name}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </Field>
              ) : null}
              <View style={{ paddingHorizontal: 22, paddingBottom: 2 }}>
                <CityField label="Origem" value={fields.origin ?? ''} onChange={(v) => set('origin', v)} recent={recentCities}
                  error={errors.origin} icon="radio-button-on-outline" placeholder="Cidade de saída" />
                <CityField label="Destino" value={fields.destination ?? ''} onChange={(v) => set('destination', v)} recent={recentCities}
                  error={errors.destination} icon="flag-outline" placeholder="Cidade de destino" />
              </View>
              <Field label="Carga (opcional)"><Input value={fields.cargo} onChangeText={(v) => set('cargo', v)} placeholder="Cimento · 28t" /></Field>
              <Field label="Hodômetro inicial (km)" error={errors.ki}><Input keyboardType="numeric" value={fields.ki} onChangeText={(v) => set('ki', v)} placeholder="418320" error={!!errors.ki} /></Field>
              <Field label="Hodômetro final (km)" error={errors.kf}><Input keyboardType="numeric" value={fields.kf} onChangeText={(v) => set('kf', v)} placeholder="418728" error={!!errors.kf} /></Field>
            </>
          )}

          {kind === 'abastecimento' && (
            <>
              <Field label="Valor pago (R$)" error={errors.fuelTotal}>
                <MoneyInput value={fields.fuelTotal} onChange={(v) => set('fuelTotal', v)} error={!!errors.fuelTotal} />
              </Field>
              <Field label="Litros" error={errors.liters}>
                <Input keyboardType="decimal-pad" value={fields.liters} onChangeText={(v) => set('liters', v)} placeholder="340,5" error={!!errors.liters} />
              </Field>
              <Field label="Hodômetro no abastecimento (km)">
                <Input keyboardType="numeric" value={fields.odo} onChangeText={(v) => set('odo', v)} placeholder="418728" />
              </Field>
              <Field label="Veículo"><Input autoCapitalize="characters" value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" /><PlateChips plates={plates} value={fields.vehicle} onPick={(p) => set('vehicle', p)} /></Field>
              <Field label="Posto (opcional)"><Input value={fields.station} onChangeText={(v) => set('station', v)} placeholder="Posto Graal" /></Field>
              {dec(fields.liters) > 0 && num(fields.fuelTotal) > 0 ? (
                <View style={{ paddingHorizontal: 22, marginTop: -6, paddingBottom: 12 }}>
                  <Text style={{ fontSize: 12, color: c.muted, fontFamily: font.bodyBold }}>
                    Preço por litro: R$ {(num(fields.fuelTotal) / 100 / dec(fields.liters)).toFixed(2).replace('.', ',')}
                  </Text>
                </View>
              ) : null}
            </>
          )}

          {kind === 'hodometro' && (
            <>
              <Field label="Veículo" error={errors.vehicle}><Input autoCapitalize="characters" value={fields.vehicle} onChangeText={(v) => set('vehicle', v)} placeholder="RTK-2F19" error={!!errors.vehicle} /><PlateChips plates={plates} value={fields.vehicle} onPick={(p) => set('vehicle', p)} /></Field>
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

          {errors.save ? (
            <Text style={{ fontSize: 12, color: c.bad, fontFamily: font.bodyBold, paddingHorizontal: 22, marginBottom: 4 }}>{errors.save}</Text>
          ) : null}

          <Pressable style={[styles.submit, { backgroundColor: c.primary }, saving && { opacity: 0.6 }]} onPress={submit} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : (
              <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15 }}>Salvar</Text>
            )}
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

/** Agrupa milhares no padrão BR: 2000 -> "2.000". */
const groupBR = (int: string) => int.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Centavos (string) -> texto exibido: "200000" -> "R$ 2.000", "200050" -> "R$ 2.000,50". */
export function centsToMoneyText(cents?: string): string {
  const n = parseInt((cents || '').replace(/\D/g, ''), 10);
  if (!n) return '';
  const int = String(Math.floor(n / 100));
  const dec = n % 100;
  return `R$ ${groupBR(int)}${dec ? ',' + String(dec).padStart(2, '0') : ''}`;
}

/**
 * Texto digitado -> { texto exibido, centavos }. Digita-se em REAIS (2000 = R$ 2.000);
 * centavos só depois da vírgula. Pontos são sempre separador de milhar.
 */
export function parseMoneyText(v: string): { text: string; cents: string } {
  const raw = v.replace(/^\s*R\$\s?/, '');
  const comma = raw.indexOf(',');
  const intDigits = (comma >= 0 ? raw.slice(0, comma) : raw).replace(/\D/g, '').slice(0, 9);
  const decDigits = comma >= 0 ? raw.slice(comma + 1).replace(/\D/g, '').slice(0, 2) : null;
  if (!intDigits && !decDigits) return { text: comma >= 0 ? 'R$ 0,' : '', cents: '' };
  const int = intDigits || '0';
  const cents = parseInt(int, 10) * 100 + (decDigits ? parseInt(decDigits.padEnd(2, '0'), 10) : 0);
  return { text: `R$ ${groupBR(int)}${decDigits !== null ? ',' + decDigits : ''}`, cents: cents ? String(cents) : '' };
}

function MoneyInput({ value, onChange, error }: { value?: string; onChange: (v: string) => void; error?: boolean }) {
  const [text, setText] = React.useState(() => centsToMoneyText(value));
  // Valor trocado de fora (botões R$ 50 / 1k / 2k ou formulário limpo): reflete no campo.
  React.useEffect(() => {
    if (parseMoneyText(text).cents !== (value || '')) setText(centsToMoneyText(value));
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Input
      keyboardType="decimal-pad"
      value={text}
      onChangeText={(v: string) => {
        const r = parseMoneyText(v);
        setText(r.text);
        onChange(r.cents);
      }}
      placeholder="R$ 0"
      error={error}
    />
  );
}

/** Placas da frota para tocar e escolher (evita digitar e errar a placa). */
function PlateChips({ plates, value, onPick }: { plates: string[]; value?: string; onPick: (p: string) => void }) {
  const { c } = useTheme();
  if (!plates.length) return null;
  const cur = (value || '').trim().toUpperCase();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginTop: 8 }}
      contentContainerStyle={{ gap: 6 }}>
      {plates.map((p) => {
        const on = p.toUpperCase() === cur;
        return (
          <Pressable key={p} onPress={() => onPick(on ? '' : p)} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1.5,
              borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface2 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.text }}>{p}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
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
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  grip: { width: 40, height: 5, borderRadius: 6, alignSelf: 'center', marginVertical: 12 },
  title: { fontFamily: font.displayBold, fontSize: 18, marginHorizontal: 22, marginBottom: 12 },
  typeToggle: { flexDirection: 'row', gap: 10, paddingHorizontal: 22, paddingBottom: 16 },
  receiptBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderRadius: 14, paddingVertical: 14 },
  quickCats: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 9 },
  quickCat: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5 },
  submit: { marginHorizontal: 22, marginTop: 8, borderRadius: 15, paddingVertical: 15, alignItems: 'center' },
});
