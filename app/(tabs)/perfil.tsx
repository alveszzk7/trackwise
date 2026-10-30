import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Updates from 'expo-updates';
import Constants from 'expo-constants';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { useAuth, ROLE_CONFIG, Role, OWNER_EMAIL } from '@/context/AuthContext';
import { Card, SectionHeader, StatusPill, ScreenHeader } from '@/components/ui';
import { Avatar } from '@/components/Avatar';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';

const RBAC: { role: Role; icon: any; desc: string }[] = [
  { role: 'admin', icon: 'shield-checkmark', desc: 'Acesso total ao sistema' },
  { role: 'gestor', icon: 'bus', desc: 'Frota, rotas e M2M' },
  { role: 'financeiro', icon: 'wallet', desc: 'Caixa, projeções e relatórios' },
  { role: 'operador', icon: 'car-sport', desc: 'Input de hodômetro e viagens' },
];

export default function Perfil() {
  const { c, isDark, toggle } = useTheme();
  const { user, signOut, setAvatar, canDo, canPreview, realRole, setPreviewRole, demoMode, setDemoMode, switchCompany } = useAuth();
  const [switching, setSwitching] = useState<string | null>(null);
  const changeCompany = async (id: string) => {
    setSwitching(id);
    const ok = await switchCompany(id);
    setSwitching(null);
    if (ok) router.replace('/(tabs)');
    else Alert.alert('Não foi possível trocar', 'Verifique a internet ou se o seu acesso a essa empresa ainda está ativo.');
  };
  const router = useRouter();
  const [photoSheet, setPhotoSheet] = useState(false);
  const [checking, setChecking] = useState(false);
  const appVersion = Updates.runtimeVersion || Constants.expoConfig?.version || '—';

  const checkUpdate = async () => {
    if (__DEV__ || !Updates.isEnabled) {
      Alert.alert('Indisponível aqui', 'As atualizações só funcionam no app instalado (APK), não no Expo Go.');
      return;
    }
    setChecking(true);
    try {
      const res = await Updates.checkForUpdateAsync();
      if (res.isAvailable) {
        await Updates.fetchUpdateAsync();
        Alert.alert('Atualização baixada', 'O app vai reiniciar para aplicar a nova versão.', [
          { text: 'Aplicar agora', onPress: () => Updates.reloadAsync() },
        ]);
      } else {
        Alert.alert('Tudo em dia', `Você já está na versão mais recente (v${appVersion}).`);
      }
    } catch {
      Alert.alert('Ops', 'Não foi possível verificar agora. Confira sua internet e tente de novo.');
    } finally {
      setChecking(false);
    }
  };

  if (!user) return null;

  const doLogout = async () => {
    await signOut();
    router.replace('/login');
  };

  const changePhoto = async (fromCamera: boolean) => {
    setPhotoSheet(false);
    try {
      const perm = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permissão necessária', 'Autorize o acesso para escolher uma foto.');
        return;
      }
      const res = fromCamera
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.6 })
        : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.6, mediaTypes: ImagePicker.MediaTypeOptions.Images });
      if (!res.canceled && res.assets?.[0]) await setAvatar(res.assets[0].uri);
    } catch {
      Alert.alert('Ops', 'Não foi possível abrir a câmera/galeria.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
      <ScreenHeader eyebrow="CONTA" title="Perfil" subtitle="Conta & permissões" />

      <Card style={{ marginHorizontal: spacing.lg, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => setPhotoSheet(true)}>
          <Avatar uri={user.avatarUri} initials={user.initials} size={60} radius={20} fontSize={20} />
          <View style={[styles.camBadge, { backgroundColor: c.primary, borderColor: c.surface }]}>
            <Ionicons name="camera" size={13} color="#fff" />
          </View>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.display, fontSize: 16, color: c.text }}>{user.name}</Text>
          <Text style={{ fontSize: 12, color: c.muted }}>{user.email}</Text>
          <View style={{ backgroundColor: c.primarySoft, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, marginTop: 6 }}>
            <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 10.5 }}>● {ROLE_CONFIG[user.role].short}</Text>
          </View>
        </View>
      </Card>

      <SectionHeader title="Perfis de acesso (RBAC)" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        {RBAC.map((r, i) => (
          <View key={r.role} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
            <View style={[styles.rIcon, { backgroundColor: r.role === user.role ? c.primarySoft : c.surface2 }]}>
              <Ionicons name={r.icon} size={17} color={r.role === user.role ? c.primary : c.muted} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{ROLE_CONFIG[r.role].name}</Text>
              <Text style={{ fontSize: 11, color: c.muted }}>{r.desc}</Text>
            </View>
            {r.role === user.role ? <StatusPill status="on" /> : <Text style={{ color: c.muted2 }}>—</Text>}
          </View>
        ))}
      </Card>

      <SectionHeader title="Preferências" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        <Pressable style={styles.row} onPress={toggle}>
          <View style={[styles.rIcon, { backgroundColor: c.surface2 }]}><Ionicons name="moon-outline" size={17} color={c.text} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Tema escuro</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>Alternar aparência</Text>
          </View>
          <View style={{ backgroundColor: isDark ? c.goodSoft : c.surface2, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20 }}>
            <Text style={{ color: isDark ? c.good : c.muted, fontFamily: font.bodyBold, fontSize: 10.5 }}>{isDark ? 'ativo' : 'toque'}</Text>
          </View>
        </Pressable>
        <View style={[styles.row, { borderTopColor: c.line, borderTopWidth: 1 }]}>
          <View style={[styles.rIcon, { backgroundColor: c.goodSoft }]}><Ionicons name="sync-outline" size={17} color={c.good} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Modo offline</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>Sincroniza ao reconectar</Text>
          </View>
          <StatusPill status="on" />
        </View>
        <Pressable
          style={[styles.row, { borderTopColor: c.line, borderTopWidth: 1 }]}
          onPress={checkUpdate}
          disabled={checking}
          accessibilityRole="button"
          accessibilityLabel="Buscar atualização do app"
          accessibilityState={{ busy: checking }}
        >
          <View style={[styles.rIcon, { backgroundColor: c.primarySoft }]}><Ionicons name="cloud-download-outline" size={17} color={c.primary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Buscar atualização</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>Versão {appVersion}</Text>
          </View>
          {checking ? <ActivityIndicator size="small" color={c.primary} /> : <Ionicons name="chevron-forward" size={16} color={c.muted2} />}
        </Pressable>
      </Card>

      {(user.companies?.length ?? 0) > 1 ? (
        <>
          <SectionHeader title="Suas empresas" />
          <Card style={{ marginHorizontal: spacing.lg }}>
            {user.companies!.map((co, i) => {
              const on = co.id === user.companyId;
              return (
                <Pressable key={co.id} disabled={on || !!switching} onPress={() => changeCompany(co.id)}
                  accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Entrar na empresa ${co.name}`}
                  style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                  <View style={[styles.rIcon, { backgroundColor: on ? c.primarySoft : c.surface2 }]}>
                    <Ionicons name="business-outline" size={17} color={on ? c.primary : c.text} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }} numberOfLines={1}>{co.name}</Text>
                    <Text style={{ fontSize: 11, color: c.muted }}>{ROLE_CONFIG[co.role].name}{on ? ' · em uso' : ''}</Text>
                  </View>
                  {switching === co.id ? <ActivityIndicator size="small" color={c.primary} />
                    : on ? <Ionicons name="checkmark-circle" size={19} color={c.primary} />
                    : <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 12 }}>Entrar</Text>}
                </Pressable>
              );
            })}
          </Card>
        </>
      ) : null}

      {canPreview && realRole ? (
        <>
          <SectionHeader title="Modo de teste · Ver como" />
          <Card style={{ marginHorizontal: spacing.lg }}>
            <Pressable onPress={() => setDemoMode(!demoMode)} accessibilityRole="switch" accessibilityState={{ checked: demoMode }}
              accessibilityLabel="Dados de demonstração" style={styles.row}>
              <View style={[styles.rIcon, { backgroundColor: demoMode ? c.amberSoft : c.surface2 }]}>
                <Ionicons name="flask-outline" size={17} color={demoMode ? '#C9860C' : c.text} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Dados de demonstração</Text>
                <Text style={{ fontSize: 11, color: c.muted, lineHeight: 15 }}>
                  {demoMode ? 'Ligado: Início, Caixa e Avaliação mostram uma frota fictícia (nada vai para o banco).' : 'Desligado: telas mostram seus dados reais.'}
                </Text>
              </View>
              <View style={[styles.switch, { backgroundColor: demoMode ? '#C9860C' : c.line }]}>
                <View style={[styles.knob, demoMode && { alignSelf: 'flex-end' }]} />
              </View>
            </Pressable>
            <Text style={{ fontSize: 11.5, color: c.muted, lineHeight: 17, paddingHorizontal: 16, paddingTop: 10, borderTopColor: c.line, borderTopWidth: 1 }}>
              Ver como: troca só a visão do app para testar cada perfil. Seu acesso real continua sendo {ROLE_CONFIG[realRole].name}.
            </Text>
            {RBAC.map((r, i) => {
              const on = user.role === r.role;
              return (
                <Pressable key={r.role} onPress={async () => { await setPreviewRole(r.role); router.replace('/(tabs)'); }}
                  accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Ver como ${ROLE_CONFIG[r.role].name}`}
                  style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                  <View style={[styles.rIcon, { backgroundColor: on ? c.primarySoft : c.surface2 }]}>
                    <Ionicons name={r.icon} size={17} color={on ? c.primary : c.text} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>
                      {ROLE_CONFIG[r.role].name}{r.role === realRole ? ' · seu perfil real' : ''}
                    </Text>
                    <Text style={{ fontSize: 11, color: c.muted }}>{r.desc}</Text>
                  </View>
                  {on ? <Ionicons name="checkmark-circle" size={19} color={c.primary} /> : null}
                </Pressable>
              );
            })}
          </Card>
        </>
      ) : null}

      <SectionHeader title="Privacidade e segurança" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        <Pressable style={styles.row} onPress={() => router.push('/privacidade')} accessibilityRole="button">
          <View style={[styles.rIcon, { backgroundColor: c.primarySoft }]}><Ionicons name="shield-checkmark-outline" size={17} color={c.primary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Política de Privacidade (LGPD)</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>Seus dados e seus direitos</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={c.muted2} />
        </Pressable>
        {canDo('audit.view') ? (
          <Pressable style={[styles.row, { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push('/atividades')} accessibilityRole="button">
            <View style={[styles.rIcon, { backgroundColor: c.surface2 }]}><Ionicons name="list-outline" size={17} color={c.text} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Registro de atividades</Text>
              <Text style={{ fontSize: 11, color: c.muted }}>Quem fez o quê, e quando</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={c.muted2} />
          </Pressable>
        ) : null}
        {user.email === OWNER_EMAIL ? (
          <Pressable style={[styles.row, { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push('/licencas')} accessibilityRole="button">
            <View style={[styles.rIcon, { backgroundColor: c.primarySoft }]}><Ionicons name="pricetags-outline" size={17} color={c.primary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Códigos de ativação</Text>
              <Text style={{ fontSize: 11, color: c.muted }}>Gerar e enviar aos clientes</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={c.muted2} />
          </Pressable>
        ) : null}
      </Card>

      <Pressable style={[styles.logout, { backgroundColor: c.surface, borderColor: c.line }]} onPress={doLogout}>
        <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 15 }}>Sair da conta</Text>
      </Pressable>
      </ResponsiveScroll>

      <Modal visible={photoSheet} transparent animationType="slide" onRequestClose={() => setPhotoSheet(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(6,14,30,.55)' }} onPress={() => setPhotoSheet(false)} />
        <View style={[styles.sheet, { backgroundColor: c.surface }]}>
          <View style={{ width: 40, height: 5, borderRadius: 6, backgroundColor: c.line, alignSelf: 'center', marginVertical: 12 }} />
          <Text style={{ fontFamily: font.displayBold, fontSize: 17, color: c.text, marginHorizontal: 22, marginBottom: 12 }}>Foto de perfil</Text>
          <PhotoOption icon="camera-outline" label="Tirar foto" onPress={() => changePhoto(true)} />
          <PhotoOption icon="image-outline" label="Escolher da galeria" onPress={() => changePhoto(false)} />
          {user.avatarUri ? <PhotoOption icon="trash-outline" label="Remover foto" danger onPress={() => { setPhotoSheet(false); setAvatar(null); }} /> : null}
          <View style={{ height: 10 }} />
        </View>
      </Modal>
    </View>
  );
}

function PhotoOption({ icon, label, onPress, danger }: { icon: any; label: string; onPress: () => void; danger?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.opt, { backgroundColor: pressed ? c.surface2 : 'transparent' }]}>
      <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: danger ? c.badSoft : c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={19} color={danger ? c.bad : c.primary} />
      </View>
      <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: danger ? c.bad : c.text }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  camBadge: { position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  rIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  switch: { width: 42, height: 24, borderRadius: 12, padding: 3, justifyContent: 'center' },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' },
  logout: { marginHorizontal: spacing.lg, marginTop: 20, borderWidth: 1, borderRadius: 15, paddingVertical: 15, alignItems: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingBottom: 24 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 22, paddingVertical: 12 },
});
