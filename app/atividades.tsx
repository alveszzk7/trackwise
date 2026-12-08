import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, TextInput, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import { dbListAuditLogs, type DbAuditLog } from '@/services/db';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

/** Como cada ação aparece na lista. */
const ACTIONS: Record<string, { label: string; icon: string; group: Group }> = {
  'session.login': { label: 'Entrou no app', icon: 'log-in-outline', group: 'acesso' },
  'session.logout': { label: 'Saiu do app', icon: 'log-out-outline', group: 'acesso' },
  'session.expired': { label: 'Sessão expirada', icon: 'time-outline', group: 'acesso' },
  'company.claim': { label: 'Criou a empresa', icon: 'business-outline', group: 'equipe' },
  'company.create': { label: 'Abriu a empresa (cadastro)', icon: 'business-outline', group: 'equipe' },
  'member.upsert': { label: 'Convidou/alterou usuário', icon: 'person-add-outline', group: 'equipe' },
  'finance.add': { label: 'Lançamento no caixa', icon: 'cash-outline', group: 'financeiro' },
  'payable.add': { label: 'Nova conta', icon: 'receipt-outline', group: 'financeiro' },
  'payable.paid': { label: 'Baixa de conta', icon: 'checkmark-done-outline', group: 'financeiro' },
  'vehicle.add': { label: 'Cadastrou veículo', icon: 'car-outline', group: 'frota' },
  'vehicle.device': { label: 'Vinculou rastreador', icon: 'hardware-chip-outline', group: 'frota' },
  'vehicle.odometer': { label: 'Atualizou hodômetro', icon: 'speedometer-outline', group: 'frota' },
  'driver.add': { label: 'Cadastrou motorista', icon: 'person-outline', group: 'frota' },
  'driver.link': { label: 'Ligou motorista ao login', icon: 'link-outline', group: 'equipe' },
  'ai.driver': { label: 'Avaliação de motorista por IA', icon: 'sparkles-outline', group: 'acesso' },
  'ai.assistant': { label: 'Usou o assistente de IA', icon: 'chatbubbles-outline', group: 'acesso' },
  'alert.add': { label: 'Alerta de telemetria', icon: 'warning-outline', group: 'frota' },
  'document.add': { label: 'Cadastrou documento', icon: 'document-text-outline', group: 'frota' },
  'document.delete': { label: 'Excluiu documento', icon: 'trash-outline', group: 'frota' },
  'maintenance_plan.add': { label: 'Novo plano de manutenção', icon: 'construct-outline', group: 'frota' },
  'maintenance_plan.delete': { label: 'Excluiu plano de manutenção', icon: 'trash-outline', group: 'frota' },
  'maintenance_order.add': { label: 'Registrou manutenção', icon: 'build-outline', group: 'frota' },
  'trip.add': { label: 'Lançou viagem', icon: 'map-outline', group: 'frota' },
  'fuel.add': { label: 'Lançou abastecimento', icon: 'water-outline', group: 'frota' },
  'report.export': { label: 'Exportou relatório', icon: 'download-outline', group: 'acesso' },
  'app.error': { label: 'Erro no app', icon: 'bug-outline', group: 'erros' },
  'privacy.accept': { label: 'Aceitou a Política de Privacidade', icon: 'shield-checkmark-outline', group: 'lgpd' },
  'privacy.view': { label: 'Abriu a Política de Privacidade', icon: 'shield-outline', group: 'lgpd' },
  'privacy.data_request': { label: 'Pediu cópia dos dados (LGPD)', icon: 'download-outline', group: 'lgpd' },
  'privacy.deletion_request': { label: 'Pediu exclusão da conta (LGPD)', icon: 'alert-circle-outline', group: 'lgpd' },
};

type Group = 'todos' | 'acesso' | 'financeiro' | 'frota' | 'equipe' | 'erros' | 'lgpd';
const GROUPS: [Group, string][] = [
  ['todos', 'Todos'], ['acesso', 'Acessos'], ['financeiro', 'Financeiro'], ['frota', 'Frota'],
  ['equipe', 'Equipe'], ['lgpd', 'LGPD'], ['erros', 'Erros'],
];

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const when = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function Atividades() {
  const { c } = useTheme();
  const router = useRouter();
  const { canDo } = useAuth();
  const allowed = canDo('audit.view');

  const [items, setItems] = useState<DbAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [group, setGroup] = useState<Group>('todos');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(200);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setItems(await dbListAuditLogs({ limit }));
    } catch {
      setError('Não foi possível carregar o registro. Verifique a internet.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [limit]);

  useEffect(() => { if (allowed) load(); }, [allowed, load]);
  useLiveRefresh(load, allowed);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((it) => {
      if (group !== 'todos' && (ACTIONS[it.action]?.group ?? 'erros') !== group) return false;
      if (!term) return true;
      return [it.actorEmail, it.target, it.detail, ACTIONS[it.action]?.label].some((v) => (v ?? '').toLowerCase().includes(term));
    });
  }, [items, group, q]);

  if (!allowed) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center', padding: spacing.lg }}>
        <Card><EmptyState icon="lock-closed-outline" title="Sem permissão" subtitle="Só o administrador vê o registro de atividades." /></Card>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        <ScreenHeader
          eyebrow="SEGURANÇA"
          title="Registro de atividades"
          subtitle="Quem fez o quê, e quando"
          right={
            <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()} accessibilityLabel="Voltar">
              <Ionicons name="chevron-back" size={18} color={c.text} />
            </Pressable>
          }
        />

        <View style={{ paddingHorizontal: spacing.lg, marginBottom: 10 }}>
          <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.line }]}>
            <Ionicons name="search" size={16} color={c.muted2} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Buscar por pessoa, placa, categoria…"
              placeholderTextColor={c.muted2}
              autoCapitalize="none"
              style={{ flex: 1, color: c.text, fontFamily: font.bodyBold, fontSize: 13.5, paddingVertical: 10 }}
            />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 12 }}>
          {GROUPS.map(([g, label]) => {
            const on = g === group;
            return (
              <Pressable key={g} onPress={() => setGroup(g)} style={[styles.chip, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface }]}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.muted }}>{label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={c.primary} />
        ) : error ? (
          <View style={{ marginHorizontal: spacing.lg }}>
            <Card><EmptyState icon="cloud-offline-outline" title="Sem conexão" subtitle={error} /></Card>
          </View>
        ) : list.length === 0 ? (
          <View style={{ marginHorizontal: spacing.lg }}>
            <Card><EmptyState icon="list-outline" title="Nada por aqui" subtitle="Nenhuma atividade com esse filtro." /></Card>
          </View>
        ) : (
          <Card style={{ marginHorizontal: spacing.lg, marginBottom: 12 }}>
            {list.map((it, i) => {
              const meta = ACTIONS[it.action] ?? { label: it.action, icon: 'ellipse-outline', group: 'erros' as Group };
              const isErr = meta.group === 'erros' || it.action === 'privacy.deletion_request';
              const sub = [it.target, it.detail && it.action !== 'app.error' ? it.detail : null, it.amount != null ? (it.action === 'vehicle.odometer' ? `${it.amount.toLocaleString('pt-BR')} km` : brl(it.amount)) : null]
                .filter(Boolean).join(' · ');
              const expanded = open === it.id;
              return (
                <Pressable key={it.id} onPress={() => setOpen(expanded ? null : it.id)} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                  <View style={[styles.icon, { backgroundColor: isErr ? c.badSoft : c.primarySoft }]}>
                    <Ionicons name={meta.icon as any} size={16} color={isErr ? c.bad : c.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{meta.label}</Text>
                    {sub ? <Text style={{ fontSize: 11.5, color: c.muted }} numberOfLines={expanded ? undefined : 1}>{sub}</Text> : null}
                    <Text style={{ fontSize: 11, color: c.muted2, marginTop: 2 }}>{it.actorEmail} · {when(it.at)}</Text>
                    {expanded ? (
                      <Text style={{ fontSize: 11, color: c.muted2, marginTop: 6 }} selectable>
                        {it.action === 'app.error' && it.detail ? `${it.detail}\n` : ''}
                        Origem: {it.source === 'server' ? 'servidor' : 'app'}{it.platform ? ` · ${it.platform}` : ''}{it.appVersion ? ` · v${it.appVersion}` : ''}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </Card>
        )}

        {!loading && items.length >= limit ? (
          <Pressable onPress={() => { setLoading(true); setLimit((l) => l + 300); }} style={{ alignItems: 'center', paddingVertical: 14 }}>
            <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>Carregar mais antigos</Text>
          </Pressable>
        ) : null}
        <View style={{ height: 24 }} />
      </ResponsiveScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12 },
  chip: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 7 },
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  icon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
});
