import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import {
  dbEnabled, dbListVehicles, dbListDrivers, dbListDocuments, dbAddDocument, dbDeleteDocument,
  type DbVehicle, type DbDriver, type DbDocument,
} from '@/services/db';
import {
  rankDocuments, documentsSummary, docLabel, scopeOf, DOC_TYPES, type DocLike, type DocStatus,
} from '@/services/documents';
import { exportComplianceReport } from '@/services/complianceReport';
import { maskDate, parseBrDate, saveError } from '@/components/EntrySheet';
import { demoDocuments, demoFleetVehicles } from '@/data/demoFleet';
import { drivers as mockDrivers } from '@/data/drivers';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

/** Hoje (AAAA-MM-DD) no fuso do aparelho. */
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtDate = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return m ? `${String(d).padStart(2, '0')} ${MONTHS[m - 1]}` : iso; };

const STATUS: Record<DocStatus, { label: string; tone: 'good' | 'warn' | 'bad' }> = {
  'em-dia': { label: 'Em dia', tone: 'good' },
  'vence-breve': { label: 'Vence em breve', tone: 'warn' },
  vencido: { label: 'Vencido', tone: 'bad' },
};

export default function Documentos() {
  const { c } = useTheme();
  const router = useRouter();
  const { canDo, demoMode } = useAuth();
  const allowed = canDo('fleet.view');
  const canEdit = canDo('fleet.edit');
  const canDelete = canDo('fleet.delete');

  const [vehicles, setVehicles] = useState<DbVehicle[]>([]);
  const [drivers, setDrivers] = useState<DbDriver[]>([]);
  const [docs, setDocs] = useState<DbDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (demoMode) {
      setVehicles(demoFleetVehicles());
      setDrivers(mockDrivers.map((d) => ({ id: d.id, name: d.name, email: null, score: d.score, vehicle: undefined })));
      setDocs(demoDocuments(todayISO()));
      setLoadError(null); setLoading(false); setRefreshing(false);
      return;
    }
    if (!dbEnabled) { setLoading(false); setRefreshing(false); return; }
    // Cada lista separada: se a de motoristas falhar, os documentos ainda aparecem.
    const [v, dr, d] = await Promise.allSettled([dbListVehicles(), dbListDrivers(), dbListDocuments()]);
    if (v.status === 'fulfilled') setVehicles(v.value);
    if (dr.status === 'fulfilled') setDrivers(dr.value);
    if (d.status === 'fulfilled') setDocs(d.value);
    setLoadError(d.status === 'rejected' ? saveError(d.reason).replace('Não foi possível salvar', 'Não foi possível carregar os documentos') : null);
    setLoading(false); setRefreshing(false);
  }, [demoMode]);

  useEffect(() => { if (allowed) load(); else setLoading(false); }, [allowed, load]);
  useLiveRefresh(load, allowed);

  const ranking = useMemo(() => {
    const list: DocLike[] = docs.map((d) => ({
      id: d.id, scope: d.scope, type: d.type, label: d.label, number: d.number, dueDate: d.dueDate,
      vehiclePlate: d.vehicle?.plate ?? null, driverName: d.driver?.name ?? null,
    }));
    return rankDocuments(list, todayISO());
  }, [docs]);
  const s = documentsSummary(ranking, todayISO());

  const tone = (t: 'good' | 'warn' | 'bad') => (t === 'good' ? c.good : t === 'warn' ? '#C9860C' : c.bad);
  const toneSoft = (t: 'good' | 'warn' | 'bad') => (t === 'good' ? c.goodSoft : t === 'warn' ? c.amberSoft : c.badSoft);

  const remove = (d: DbDocument) => {
    Alert.alert('Remover documento', `Excluir ${docLabel(d.type, d.label)}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        if (demoMode) { setDocs((ds) => ds.filter((x) => x.id !== d.id)); return; }
        try { await dbDeleteDocument(d.id); await load(); } catch (e) { Alert.alert('Erro', saveError(e)); }
      } },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        <ScreenHeader
          eyebrow="FROTA" title="Documentos" subtitle="Vencimentos com aviso antecipado"
          right={
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {canDo('reports.fleet') && (
              <Pressable onPress={() => exportComplianceReport().catch(() => Alert.alert('Erro', 'Não foi possível gerar o PDF.'))}
                accessibilityRole="button" accessibilityLabel="Exportar PDF" hitSlop={8}
                style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
                <Ionicons name="document-text-outline" size={17} color={c.text} />
              </Pressable>
              )}
              <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
                style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
                <Ionicons name="close" size={18} color={c.text} />
              </Pressable>
            </View>
          }
        />

        {!allowed ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState icon="lock-closed" title="Acesso restrito" subtitle="Os documentos são visíveis apenas para Administrador e Gestor de Frota." />
          </Card>
        ) : loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={c.primary} />
        ) : (
          <>
            {loadError ? (
              <Card style={{ marginHorizontal: spacing.lg, marginBottom: 12, padding: 14, backgroundColor: c.badSoft }}>
                <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12.5 }}>{loadError}</Text>
              </Card>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: spacing.lg }}>
              <Card style={{ flex: 1, padding: 14 }}>
                <Text style={{ fontFamily: font.display, fontSize: 24, color: s.overdue ? c.bad : c.text }}>{s.overdue}</Text>
                <Text style={{ fontSize: 11.5, color: c.muted }}>vencidos</Text>
              </Card>
              <Card style={{ flex: 1, padding: 14 }}>
                <Text style={{ fontFamily: font.display, fontSize: 24, color: s.soon ? '#C9860C' : c.text }}>{s.soon}</Text>
                <Text style={{ fontSize: 11.5, color: c.muted }}>a vencer (30d)</Text>
              </Card>
            </View>

            {canEdit && (
              <View style={{ paddingHorizontal: spacing.lg, marginTop: 12 }}>
                <Pressable onPress={() => setShowForm(true)} style={({ pressed }) => [styles.cta, { backgroundColor: c.primary }, pressed && { opacity: 0.85 }]}>
                  <Ionicons name="document-attach" size={16} color="#fff" />
                  <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 13 }}>Adicionar documento</Text>
                </Pressable>
              </View>
            )}

            <SectionHeader title="Vencimentos" />
            {ranking.length === 0 ? (
              <Card style={{ marginHorizontal: spacing.lg }}>
                <EmptyState icon="file-tray-outline" title="Nenhum documento" subtitle="Cadastre CRLV, seguro, ANTT, CNH e receba aviso antes de vencer." />
              </Card>
            ) : (
              ranking.map((d, i) => {
                const st = STATUS[d.status];
                const dias = d.daysRemaining;
                const detail = dias < 0 ? `venceu há ${Math.abs(dias)} dia${Math.abs(dias) === 1 ? '' : 's'}` : dias === 0 ? 'vence hoje' : `vence em ${dias} dia${dias === 1 ? '' : 's'}`;
                const alvo = d.vehiclePlate || d.driverName || 'Empresa';
                return (
                  <Card key={d.id ?? i} style={{ marginHorizontal: spacing.lg, marginBottom: 10, padding: 14 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: c.text }}>{docLabel(d.type, d.label)}</Text>
                        <Text style={{ fontSize: 11.5, color: c.muted }}>{alvo} · {fmtDate(d.dueDate)} · {detail}</Text>
                      </View>
                      <View style={{ backgroundColor: toneSoft(st.tone), paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 }}>
                        <Text style={{ color: tone(st.tone), fontFamily: font.bodyBold, fontSize: 10 }}>{st.label}</Text>
                      </View>
                      {canDelete && (
                        <Pressable onPress={() => remove(docs.find((x) => x.id === d.id)!)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Remover documento">
                          <Ionicons name="trash-outline" size={17} color={c.muted2} />
                        </Pressable>
                      )}
                    </View>
                  </Card>
                );
              })
            )}
            <View style={{ height: 24 }} />
          </>
        )}
      </ResponsiveScroll>

      {showForm && (
        <DocForm vehicles={vehicles} drivers={drivers} demo={demoMode} onClose={() => setShowForm(false)}
          onSaved={(local) => { setShowForm(false); if (local) setDocs((ds) => [...ds, local]); else load(); }} />
      )}
    </View>
  );
}

function DocForm({ vehicles, drivers, demo, onClose, onSaved }: {
  vehicles: DbVehicle[]; drivers: DbDriver[]; demo: boolean; onClose: () => void; onSaved: (local?: DbDocument) => void;
}) {
  const { c } = useTheme();
  const kb = useKeyboardHeight();
  const [error, setError] = useState('');
  const [type, setType] = useState('crlv');
  const [dueDate, setDueDate] = useState('');
  const [number, setNumber] = useState('');
  const [vehicleId, setVehicleId] = useState<string | undefined>(vehicles.length === 1 ? vehicles[0].id : undefined);
  const [driverId, setDriverId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const scope = scopeOf(type);

  const save = async () => {
    setError('');
    const iso = parseBrDate(dueDate);
    if (!iso) { setError('Vencimento inválido. Use DD/MM/AAAA.'); return; }
    if (scope === 'veiculo' && !vehicleId) { setError('Escolha o veículo.'); return; }
    if (scope === 'motorista' && !driverId) { setError('Escolha o motorista.'); return; }
    if (demo) {
      const v = vehicles.find((x) => x.id === vehicleId);
      const d = drivers.find((x) => x.id === driverId);
      onSaved({
        id: `local-${Date.now()}`, scope, type, label: null, number: number.trim() || null, dueDate: iso, issueDate: null, notes: null,
        vehicle: scope === 'veiculo' && v ? { plate: v.plate } : undefined, driver: scope === 'motorista' && d ? { name: d.name } : undefined,
      });
      return;
    }
    setSaving(true);
    try {
      await dbAddDocument({
        scope, type, label: null, number: number.trim() || null, dueDate: iso,
        vehicleId: scope === 'veiculo' ? (vehicleId ?? null) : null,
        driverId: scope === 'motorista' ? (driverId ?? null) : null,
      });
      onSaved();
    } catch (e) {
      setError(saveError(e));
    } finally { setSaving(false); }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.backdrop, { paddingBottom: kb }]}>
        <View style={[styles.sheet, { backgroundColor: c.bg }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
            <Text style={{ flex: 1, fontFamily: font.display, fontSize: 18, color: c.text }}>Adicionar documento</Text>
            <Pressable onPress={onClose} hitSlop={8}><Ionicons name="close" size={22} color={c.muted} /></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Label c={c}>Tipo</Label>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {DOC_TYPES.map((t) => (
                  <Chip key={t.type} c={c} on={type === t.type} label={t.label} onPress={() => setType(t.type)} />
                ))}
              </View>
            </ScrollView>

            {scope === 'veiculo' && (
              <>
                <Label c={c}>Veículo</Label>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {vehicles.map((v) => <Chip key={v.id} c={c} on={vehicleId === v.id} label={v.plate} onPress={() => setVehicleId(v.id)} />)}
                  </View>
                </ScrollView>
              </>
            )}
            {scope === 'motorista' && (
              <>
                <Label c={c}>Motorista</Label>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {drivers.map((d) => <Chip key={d.id} c={c} on={driverId === d.id} label={d.name} onPress={() => setDriverId(d.id)} />)}
                  </View>
                </ScrollView>
              </>
            )}

            <Field c={c} label="Vencimento" value={dueDate} onChangeText={(t: string) => setDueDate(maskDate(t))} placeholder="DD/MM/AAAA" keyboardType="number-pad" maxLength={10} />
            <Field c={c} label="Número (opcional)" value={number} onChangeText={setNumber} placeholder="ex.: nº do documento" />

            {error ? <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12.5, marginBottom: 8 }}>{error}</Text> : null}
            {demo ? <Text style={{ color: c.muted, fontSize: 11.5, marginBottom: 8 }}>Demonstração: aparece na tela, mas não é gravado no banco.</Text> : null}
            <Pressable onPress={save} disabled={saving} style={({ pressed }) => [styles.saveBtn, { backgroundColor: c.primary }, saving && { opacity: 0.6 }, pressed && { opacity: 0.85 }]}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15 }}>Salvar</Text>}
            </Pressable>
            <View style={{ height: 12 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const Label = ({ c, children }: any) => <Text style={{ fontSize: 12, color: c.muted, fontFamily: font.bodyBold, marginBottom: 6 }}>{children}</Text>;
function Chip({ c, on, label, onPress }: any) {
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: on ? c.primary : c.surface2, borderWidth: 1, borderColor: on ? c.primary : c.line }}>
      <Text style={{ color: on ? '#fff' : c.text, fontFamily: font.bodyBold, fontSize: 12.5 }}>{label}</Text>
    </Pressable>
  );
}
function Field({ c, label, ...props }: any) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Label c={c}>{label}</Label>
      <TextInput placeholderTextColor={c.muted2} style={{ height: 46, borderRadius: 12, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface2, paddingHorizontal: 14, color: c.text, fontSize: 14 }} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: 46, borderRadius: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, maxHeight: '88%' },
  saveBtn: { height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
});
