import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import {
  dbEnabled, dbListVehicles, dbListMaintenancePlans, dbListMaintenanceOrders,
  dbAddMaintenancePlan, dbAddMaintenanceOrder, dbDeleteMaintenancePlan,
  type DbVehicle, type DbMaintenancePlan, type DbMaintenanceOrder,
} from '@/services/db';
import {
  fleetMaintenance, maintenanceLabel, MAINT_TYPES, type PlanLike, type OrderLike, type MaintStatus,
} from '@/services/maintenance';
import { exportComplianceReport } from '@/services/complianceReport';

const todayISO = () => new Date().toISOString().slice(0, 10);
const STATUS: Record<MaintStatus, { label: string; tone: 'good' | 'warn' | 'bad' | 'mute' }> = {
  'em-dia': { label: 'Em dia', tone: 'good' },
  proximo: { label: 'Próximo', tone: 'warn' },
  vencido: { label: 'Vencido', tone: 'bad' },
  'sem-registro': { label: 'Sem registro', tone: 'mute' },
};

type FormMode = null | 'order' | 'plan';

export default function Manutencao() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, canDo } = useAuth();
  const allowed = canDo('fleet.view');
  const canEdit = canDo('fleet.edit');
  const canDelete = canDo('fleet.delete');

  const [vehicles, setVehicles] = useState<DbVehicle[]>([]);
  const [plans, setPlans] = useState<DbMaintenancePlan[]>([]);
  const [orders, setOrders] = useState<DbMaintenanceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mode, setMode] = useState<FormMode>(null);

  const load = useCallback(async () => {
    if (!dbEnabled) { setLoading(false); setRefreshing(false); return; }
    try {
      const [v, p, o] = await Promise.all([dbListVehicles(), dbListMaintenancePlans(), dbListMaintenanceOrders(200)]);
      setVehicles(v); setPlans(p); setOrders(o);
    } catch { /* offline */ } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { if (allowed) load(); else setLoading(false); }, [allowed, load]);

  const vehicleKm = useMemo(() => {
    const m: Record<string, number | null> = {};
    for (const v of vehicles) m[v.id] = v.odometerKm ?? null;
    return m;
  }, [vehicles]);

  const results = useMemo(() => {
    const planLikes: PlanLike[] = plans.map((p) => ({
      id: p.id, vehicleId: p.vehicle?.id ?? null, vehiclePlate: p.vehicle?.plate ?? null,
      type: p.type, label: p.label, intervalKm: p.intervalKm, intervalDays: p.intervalDays, active: p.active,
    }));
    const orderLikes: OrderLike[] = orders.map((o) => ({ vehicleId: o.vehicle?.id ?? null, type: o.type, date: o.date, odometerKm: o.odometerKm }));
    return fleetMaintenance(planLikes, orderLikes, vehicleKm, todayISO());
  }, [plans, orders, vehicleKm]);

  const overdue = results.filter((r) => r.status === 'vencido').length;
  const soon = results.filter((r) => r.status === 'proximo').length;

  const tone = (t: 'good' | 'warn' | 'bad' | 'mute') => (t === 'good' ? c.good : t === 'warn' ? '#C9860C' : t === 'bad' ? c.bad : c.muted);
  const toneSoft = (t: 'good' | 'warn' | 'bad' | 'mute') => (t === 'good' ? c.goodSoft : t === 'warn' ? c.amberSoft : t === 'bad' ? c.badSoft : c.surface2);

  const removePlan = (p: DbMaintenancePlan) => {
    Alert.alert('Remover plano', `Excluir o plano de ${maintenanceLabel(p.type, p.label)}${p.vehicle?.plate ? ` (${p.vehicle.plate})` : ''}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => { try { await dbDeleteMaintenancePlan(p.id); await load(); } catch {} } },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        <ScreenHeader
          eyebrow="FROTA" title="Manutenção" subtitle="Preventiva por km e por data"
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
            <EmptyState icon="lock-closed" title="Acesso restrito" subtitle="A manutenção é visível apenas para Administrador e Gestor de Frota." />
          </Card>
        ) : loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={c.primary} />
        ) : (
          <>
            {/* Resumo */}
            <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: spacing.lg }}>
              <Card style={{ flex: 1, padding: 14 }}>
                <Text style={{ fontFamily: font.display, fontSize: 24, color: overdue ? c.bad : c.text }}>{overdue}</Text>
                <Text style={{ fontSize: 11.5, color: c.muted }}>vencidas</Text>
              </Card>
              <Card style={{ flex: 1, padding: 14 }}>
                <Text style={{ fontFamily: font.display, fontSize: 24, color: soon ? '#C9860C' : c.text }}>{soon}</Text>
                <Text style={{ fontSize: 11.5, color: c.muted }}>próximas</Text>
              </Card>
            </View>

            {/* Ações (só quem pode editar a frota) */}
            {canEdit && <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: spacing.lg, marginTop: 12 }}>
              <Pressable onPress={() => setMode('order')} style={({ pressed }) => [styles.cta, { backgroundColor: c.primary }, pressed && { opacity: 0.85 }]}>
                <Ionicons name="build" size={16} color="#fff" />
                <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 13 }}>Registrar serviço</Text>
              </Pressable>
              <Pressable onPress={() => setMode('plan')} style={({ pressed }) => [styles.cta, { backgroundColor: c.primarySoft }, pressed && { opacity: 0.85 }]}>
                <Ionicons name="add" size={16} color={c.primary} />
                <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>Novo plano</Text>
              </Pressable>
            </View>}

            {/* Status por plano */}
            <SectionHeader title="Situação da frota" />
            {results.length === 0 ? (
              <Card style={{ marginHorizontal: spacing.lg }}>
                <EmptyState icon="construct-outline" title="Nenhum plano ainda"
                  subtitle="Crie um plano (ex.: óleo a cada 10.000 km) e registre o último serviço para acompanhar." />
              </Card>
            ) : (
              results.map((r, i) => {
                const s = STATUS[r.status];
                const km = r.kmRemaining;
                const days = r.daysRemaining;
                const detail = r.status === 'sem-registro'
                  ? 'registre o último serviço para começar'
                  : [
                      km != null ? (km >= 0 ? `faltam ${Math.round(km)} km` : `${Math.abs(Math.round(km))} km além`) : null,
                      days != null ? (days >= 0 ? `${days} dia${days === 1 ? '' : 's'}` : `${Math.abs(days)} dia${Math.abs(days) === 1 ? '' : 's'} atrás`) : null,
                    ].filter(Boolean).join(' · ');
                return (
                  <Card key={r.plan.id ?? i} style={{ marginHorizontal: spacing.lg, marginBottom: 10, padding: 14 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: c.text }}>{maintenanceLabel(r.plan.type, r.plan.label)}</Text>
                        <Text style={{ fontSize: 11.5, color: c.muted }}>{r.plan.vehiclePlate ?? 'Sem veículo'} · {detail}</Text>
                      </View>
                      <View style={{ backgroundColor: toneSoft(s.tone), paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 }}>
                        <Text style={{ color: tone(s.tone), fontFamily: font.bodyBold, fontSize: 10.5 }}>{s.label}</Text>
                      </View>
                    </View>
                  </Card>
                );
              })
            )}

            {/* Planos configurados */}
            {plans.length > 0 && (
              <>
                <SectionHeader title="Planos configurados" />
                <Card style={{ marginHorizontal: spacing.lg }}>
                  {plans.map((p, i) => (
                    <View key={p.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{maintenanceLabel(p.type, p.label)}</Text>
                        <Text style={{ fontSize: 11, color: c.muted }}>
                          {p.vehicle?.plate ?? 'Frota'} · {[p.intervalKm ? `${p.intervalKm} km` : null, p.intervalDays ? `${p.intervalDays} dias` : null].filter(Boolean).join(' ou ') || 'sem intervalo'}
                        </Text>
                      </View>
                      {canDelete && (
                        <Pressable onPress={() => removePlan(p)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remover plano ${maintenanceLabel(p.type, p.label)}`}>
                          <Ionicons name="trash-outline" size={18} color={c.muted2} />
                        </Pressable>
                      )}
                    </View>
                  ))}
                </Card>
              </>
            )}
            <View style={{ height: 24 }} />
          </>
        )}
      </ResponsiveScroll>

      {mode && (
        <MaintForm mode={mode} vehicles={vehicles} onClose={() => setMode(null)} onSaved={() => { setMode(null); load(); }} />
      )}
    </View>
  );
}

function MaintForm({ mode, vehicles, onClose, onSaved }: { mode: 'order' | 'plan'; vehicles: DbVehicle[]; onClose: () => void; onSaved: () => void }) {
  const { c } = useTheme();
  const [vehicleId, setVehicleId] = useState<string | undefined>(vehicles.length === 1 ? vehicles[0].id : undefined);
  const [type, setType] = useState('oleo');
  const [saving, setSaving] = useState(false);
  // order fields
  const [date, setDate] = useState(todayISO());
  const [odometer, setOdometer] = useState('');
  const [cost, setCost] = useState('');
  const [provider, setProvider] = useState('');
  // plan fields
  const [intervalKm, setIntervalKm] = useState('');
  const [intervalDays, setIntervalDays] = useState('');
  const [label, setLabel] = useState('');

  const num = (s: string) => { const v = parseFloat(s.replace(',', '.')); return Number.isFinite(v) ? v : undefined; };

  const save = async () => {
    setSaving(true);
    try {
      if (mode === 'order') {
        await dbAddMaintenanceOrder({ vehicleId: vehicleId ?? null, type, date, odometerKm: num(odometer) ?? null, cost: num(cost) ?? null, provider: provider.trim() || null, notes: null });
      } else {
        if (!num(intervalKm) && !num(intervalDays)) { Alert.alert('Defina um intervalo', 'Informe a cada quantos km ou quantos dias.'); setSaving(false); return; }
        await dbAddMaintenancePlan({ vehicleId: vehicleId ?? null, type, label: label.trim() || null, intervalKm: num(intervalKm) ?? null, intervalDays: num(intervalDays) ?? null });
      }
      onSaved();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar. Verifique a conexão.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: c.bg }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
            <Text style={{ flex: 1, fontFamily: font.display, fontSize: 18, color: c.text }}>{mode === 'order' ? 'Registrar serviço' : 'Novo plano'}</Text>
            <Pressable onPress={onClose} hitSlop={8}><Ionicons name="close" size={22} color={c.muted} /></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            {/* Veículo */}
            <Label c={c}>Veículo</Label>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {vehicles.map((v) => {
                  const on = vehicleId === v.id;
                  return (
                    <Chip key={v.id} c={c} on={on} label={v.plate} onPress={() => setVehicleId(v.id)} />
                  );
                })}
              </View>
            </ScrollView>

            {/* Tipo */}
            <Label c={c}>Tipo</Label>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {MAINT_TYPES.map((t) => (
                  <Chip key={t} c={c} on={type === t} label={maintenanceLabel(t)} onPress={() => setType(t)} />
                ))}
              </View>
            </ScrollView>

            {mode === 'order' ? (
              <>
                <Field c={c} label="Data" value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" />
                <Field c={c} label="Hodômetro (km)" value={odometer} onChangeText={setOdometer} placeholder="ex.: 152300" keyboardType="number-pad" />
                <Field c={c} label="Custo (opcional)" value={cost} onChangeText={setCost} placeholder="ex.: 850" keyboardType="decimal-pad" />
                <Field c={c} label="Oficina (opcional)" value={provider} onChangeText={setProvider} placeholder="ex.: Auto Center X" />
              </>
            ) : (
              <>
                <Field c={c} label="A cada (km)" value={intervalKm} onChangeText={setIntervalKm} placeholder="ex.: 10000" keyboardType="number-pad" />
                <Field c={c} label="A cada (dias)" value={intervalDays} onChangeText={setIntervalDays} placeholder="ex.: 180" keyboardType="number-pad" />
                <Field c={c} label="Descrição (opcional)" value={label} onChangeText={setLabel} placeholder="ex.: Óleo + filtro" />
              </>
            )}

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
  cta: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: 46, borderRadius: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, maxHeight: '88%' },
  saveBtn: { height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
});
