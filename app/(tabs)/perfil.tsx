import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { useAuth, ROLE_CONFIG, Role } from '@/context/AuthContext';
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
  const { user, signOut, setAvatar } = useAuth();
  const router = useRouter();
  const [photoSheet, setPhotoSheet] = useState(false);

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
  logout: { marginHorizontal: spacing.lg, marginTop: 20, borderWidth: 1, borderRadius: 15, paddingVertical: 15, alignItems: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingBottom: 24 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 22, paddingVertical: 12 },
});
