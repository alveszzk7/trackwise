import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { dbEnabled, dbListDrivers } from '@/services/db';
import { autoLinkAll } from '@/services/driverLink';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { useAuth, ROLE_CONFIG, Role } from '@/context/AuthContext';
import { useUsers } from '@/context/UsersContext';
import { Card, ScreenHeader } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { UserSheet } from '@/components/UserSheet';
import { TeamMember, MemberStatus, ROLE_ORDER, ROLE_META } from '@/data/users';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

export default function Usuarios() {
  const { c } = useTheme();
  const { user } = useAuth();
  const { members, reload, error: loadError } = useUsers();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  // Sempre que a aba abre, busca a equipe de novo (quem foi cadastrado em outro aparelho aparece).
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  useLiveRefresh(reload);
  const [query, setQuery] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [toast, setToastMsg] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => (q ? members.filter((m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)) : members),
    [members, q],
  );

  // Vínculo login ↔ cadastro de motorista (a viagem do motorista só entra na nota com ele).
  const [linked, setLinked] = useState<Set<string> | null>(null);
  const [linking, setLinking] = useState(false);
  const loadLinks = useCallback(() => {
    if (!dbEnabled) return;
    dbListDrivers()
      .then((ds) => setLinked(new Set(ds.map((d) => (d.email ?? '').toLowerCase()).filter(Boolean))))
      .catch(() => setLinked(null));
  }, []);
  useEffect(() => { loadLinks(); }, [loadLinks, members]);
  const unlinked = useMemo(
    () => (linked ? members.filter((m) => m.role === 'operador' && m.status !== 'inativo' && !linked.has(m.email.toLowerCase())) : []),
    [members, linked],
  );

  // Acesso restrito a Administrador e Gestor (defesa em profundidade) — após os hooks.
  if (user?.role !== 'admin' && user?.role !== 'gestor') {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Ionicons name="lock-closed" size={28} color={c.muted2} />
        <Text style={{ color: c.muted, fontFamily: font.bodyBold, marginTop: 10, textAlign: 'center' }}>
          Acesso restrito a Administrador e Gestor.
        </Text>
      </View>
    );
  }

  const openNew = () => { setEditing(null); setSheetOpen(true); };
  const openEdit = (m: TeamMember) => { setEditing(m); setSheetOpen(true); };
  const closeSheet = (msg?: string) => { setSheetOpen(false); setEditing(null); if (msg) { flash(msg); loadLinks(); } };
  const flash = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2600); };

  const linkAll = async () => {
    setLinking(true);
    try {
      const r = await autoLinkAll(unlinked.map((m) => ({ name: m.name, email: m.email })));
      const parts = [r.linked && `${r.linked} ligado(s) ao cadastro existente`, r.created && `${r.created} cadastro(s) criado(s)`].filter(Boolean);
      flash(r.failed ? `${r.failed} não deu certo — tente de novo` : parts.length ? `${parts.join(' · ')} ✓` : 'Tudo vinculado ✓');
    } catch {
      flash('Sem conexão. Tente de novo.');
    } finally {
      setLinking(false);
      loadLinks();
    }
  };

  const statusStyle = (s: MemberStatus) =>
    s === 'ativo' ? { fg: c.good, bg: c.goodSoft } : s === 'convidado' ? { fg: '#C9860C', bg: c.amberSoft } : { fg: c.muted, bg: c.surface2 };

  const roleTint: Record<Role, string> = {
    admin: c.primary, gestor: '#C9860C', financeiro: c.good, operador: c.muted,
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} tintColor={c.primary}
        onRefresh={() => { setRefreshing(true); reload().finally(() => setRefreshing(false)); }} />}>
        <ScreenHeader eyebrow="EQUIPE" title="Usuários"
          subtitle={`${members.length} pessoas · ${members.filter((m) => m.status === 'ativo').length} ativas`}
          right={
            <Pressable style={[styles.addBtn, { backgroundColor: c.primary }]} onPress={openNew}>
              <Ionicons name="add" size={16} color="#fff" />
              <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 12 }}>Novo</Text>
            </Pressable>
          } />

        {loadError ? (
          <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12.5, marginHorizontal: spacing.lg, marginBottom: 10 }}>{loadError} Puxe para atualizar.</Text>
        ) : null}

        {/* Resumo por categoria */}
        <View style={styles.summary}>
          {ROLE_ORDER.map((r) => (
            <View key={r} style={[styles.sumCard, { backgroundColor: c.surface, borderColor: c.line }]}>
              <View style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: roleTint[r] + '1f', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={ROLE_META[r].icon as any} size={16} color={roleTint[r]} />
              </View>
              <Text style={{ fontFamily: font.display, fontSize: 18, color: c.text, marginTop: 4 }}>
                {members.filter((m) => m.role === r).length}
              </Text>
              <Text style={{ fontSize: 9.5, color: c.muted, fontFamily: font.bodyBold, textAlign: 'center' }} numberOfLines={1}>
                {r === 'operador' ? 'Motoristas' : r === 'gestor' ? 'Gestores' : r === 'financeiro' ? 'Financeiro' : 'Admins'}
              </Text>
            </View>
          ))}
        </View>

        {/* Motoristas sem vínculo com o cadastro: as viagens deles não entram na nota */}
        {unlinked.length > 0 ? (
          <View style={[styles.linkCard, { backgroundColor: c.amberSoft, borderColor: c.amber + '55' }]}>
            <Ionicons name="link-outline" size={20} color="#9a6a00" />
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#7a5400', fontFamily: font.bodyBold, fontSize: 13 }}>
                {unlinked.length} motorista{unlinked.length > 1 ? 's' : ''} sem vínculo
              </Text>
              <Text style={{ color: '#9a6a00', fontSize: 11.5, lineHeight: 16, marginTop: 2 }}>
                Sem isso, as viagens que {unlinked.length > 1 ? 'eles lançam' : 'ele lança'} não entram na nota de avaliação. Liga pelo nome ou cria o cadastro.
              </Text>
            </View>
            <Pressable onPress={linkAll} disabled={linking} accessibilityRole="button" accessibilityLabel="Vincular motoristas automaticamente"
              style={[styles.linkBtn, { backgroundColor: '#9a6a00' }, linking && { opacity: 0.6 }]}>
              <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 12 }}>{linking ? 'Vinculando…' : 'Vincular'}</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Busca */}
        <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.line }]}>
          <Ionicons name="search" size={18} color={c.muted2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar por nome ou e-mail"
            placeholderTextColor={c.muted2}
            style={{ flex: 1, fontFamily: font.body, fontSize: 14, color: c.text, paddingVertical: 0 }}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}><Ionicons name="close-circle" size={18} color={c.muted2} /></Pressable>
          ) : null}
        </View>

        {/* Grupos por categoria */}
        {ROLE_ORDER.map((r) => {
          const group = filtered.filter((m) => m.role === r);
          if (group.length === 0) return null;
          return (
            <View key={r}>
              <View style={styles.groupHead}>
                <Ionicons name={ROLE_META[r].icon as any} size={15} color={roleTint[r]} />
                <Text style={{ fontFamily: font.display, fontSize: 14.5, color: c.text }}>{ROLE_META[r].label}</Text>
                <View style={[styles.countPill, { backgroundColor: c.surface2 }]}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 11, color: c.muted }}>{group.length}</Text>
                </View>
              </View>
              <Card style={{ marginHorizontal: spacing.lg }}>
                {group.map((m, i) => {
                  const ss = statusStyle(m.status);
                  return (
                    <Pressable key={m.id} onPress={() => openEdit(m)} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                      <View style={[styles.avatar, { backgroundColor: roleTint[r] + '22' }]}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: roleTint[r] }}>{m.initials}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }} numberOfLines={1}>{m.name}</Text>
                        <Text style={{ fontSize: 11, color: c.muted }} numberOfLines={1}>
                          {m.email}{m.vehicle ? ` · ${m.vehicle}` : ''}
                        </Text>
                        {r === 'operador' && linked ? (
                          linked.has(m.email.toLowerCase()) ? (
                            <Text style={{ fontSize: 10.5, color: c.good, fontFamily: font.bodyBold, marginTop: 2 }}>✓ ligado ao cadastro de motorista</Text>
                          ) : m.status !== 'inativo' ? (
                            <Text style={{ fontSize: 10.5, color: '#C9860C', fontFamily: font.bodyBold, marginTop: 2 }}>sem vínculo · viagens fora da nota</Text>
                          ) : null
                        ) : null}
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <View style={[styles.pill, { backgroundColor: ss.bg }]}>
                          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: ss.fg }} />
                          <Text style={{ color: ss.fg, fontFamily: font.bodyBold, fontSize: 10, textTransform: 'capitalize' }}>{m.status}</Text>
                        </View>
                        <Text style={{ fontSize: 9.5, color: c.muted2 }}>{m.lastActive}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </Card>
            </View>
          );
        })}

        {filtered.length === 0 ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Ionicons name="people-outline" size={28} color={c.muted2} />
            <Text style={{ color: c.muted, fontFamily: font.bodyBold, marginTop: 10 }}>Nenhum usuário encontrado</Text>
          </View>
        ) : null}
      </ResponsiveScroll>

      {toast ? (
        <View style={[styles.toast, { backgroundColor: c.navy, bottom: insets.bottom + 90 }]}>
          <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 12.5 }}>{toast}</Text>
        </View>
      ) : null}

      <UserSheet open={sheetOpen} editing={editing} onClose={closeSheet} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: 8 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  summary: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, paddingTop: 4 },
  sumCard: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 10, alignItems: 'center', gap: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: spacing.lg, marginTop: 14, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.lg, paddingTop: 20, paddingBottom: 10 },
  countPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16 },
  avatar: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  toast: { position: 'absolute', alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 11, borderRadius: 14 },
  linkCard: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: spacing.lg, marginTop: 14, borderWidth: 1, borderRadius: radius.lg, padding: 12 },
  linkBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
});
