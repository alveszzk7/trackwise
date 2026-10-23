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

const todayISO = () => new Date().toISOString().slice(0, 10);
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
  const { user, canDo } = useAuth();
  const allowed = canDo('fleet.view');
  const canEdit = canDo('fleet.edit');
  const canDelete = canDo('fleet.delete');

  const [vehicles, setVehicles] = useState<DbVehicle[]>([]);
  const [drivers, setDrivers] = useState<DbDriver[]>([]);
  const [docs, setDocs] = useState<DbDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    if (!dbEnabled) { setLoading(false); setRefreshing(false); return; }
    try {
      const [v, dr, d] = await Promise.all([dbListVehicles(), dbListDrivers(), dbListDocuments()]);
      setVehicles(v); setDrivers(dr); setDocs(d);
    } catch { /* offline */ } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { if (allowed) load(); else setLoading(false); }, [allowed, load]);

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
      { text: 'Excluir', style: 'destructive', onPress: async () => { try { await dbDeleteDocument(d.id); await load(); } catch {} } },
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

      {showForm && <DocForm vehicles={vehicles} drivers={drivers} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
    </View>
  );
}

function DocForm({ vehicles, drivers, onClose, onSaved }: { vehicles: DbVehicle[]; drivers: DbDriver[]; onClose: () => void; onSaved: () => void }) {
  const { c } = useTheme();
  const [type, setType] = useState('crlv');
  const [dueDate, setDueDate] = useState('');
  const [number, setNumber] = useState('');
  const [vehicleId, setVehicleId] = useState<string | undefined>(undefined);
  const [driverId, setDriverId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const scope = scopeOf(type);

  const save = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) { Alert.alert('Data inválida', 'Use o formato AAAA-MM-DD.'); return; }
    setSaving(true);
    try {
      await dbAddDocument({
        scope, type, label: null, number: number.trim() || null, dueDate,
        vehicleId: scope === 'veiculo' ? (vehicleId ?? null) : null,
        driverId: scope === 'motorista' ? (driverId ?? null) : null,
      });
      onSaved();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar. Verifique a conexão.');
    } finally { setSaving(false); }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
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

            <Field c={c} label="Vencimento" value={dueDate} onChangeText={setDueDate} placeholder="AAAA-MM-DD" />
            <Field c={c} label="Número (opcional)" value={number} onChangeText={setNumber} placeholder="ex.: nº do documento" />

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
