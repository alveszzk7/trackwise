import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TextInputProps, Pressable, StyleSheet, ScrollView, Platform, ActivityIndicator, Alert, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, radius } from '@/theme/ThemeContext';
import { Role, ROLE_CONFIG, useAuth } from '@/context/AuthContext';
import { useUsers } from '@/context/UsersContext';
import { TeamMember, MemberStatus, ROLE_ORDER, ROLE_META, initialsFrom } from '@/data/users';
import { ensureDriverForMember } from '@/services/driverLink';

const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/** Convite pronto para mandar por WhatsApp/e-mail (sem senha: cada um cria a sua). */
export function inviteMessage(name: string, email: string, roleName: string, company?: string): string {
  return [
    `Olá, ${name.split(' ')[0]}! Você foi cadastrado(a) no Trackwise${company ? ` da ${company}` : ''} como ${roleName}.`,
    '',
    'Para entrar:',
    '1. Abra o app Trackwise',
    '2. Toque em "Fui convidado · criar minha senha"',
    `3. Use este e-mail: ${email}`,
    '4. Crie sua senha, confirme o e-mail pelo link que chegar e volte ao app para entrar.',
    '',
    'Se usar Google com esse mesmo e-mail, pode só tocar em "Entrar com Google".',
  ].join('\n');
}

export function UserSheet({
  open,
  editing,
  onClose,
}: {
  open: boolean;
  editing?: TeamMember | null;
  onClose: (msg?: string) => void;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { addMember, updateMember, removeMember } = useUsers();
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('operador');
  const [vehicle, setVehicle] = useState('');
  const [status, setStatus] = useState<MemberStatus>('ativo');
  const [errors, setErrors] = useState<{ name?: string; email?: string; save?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? '');
      setEmail(editing?.email ?? '');
      setPhone(editing?.phone ?? '');
      setRole(editing?.role ?? 'operador');
      setVehicle(editing?.vehicle ?? '');
      setStatus(editing?.status === 'inativo' ? 'inativo' : 'ativo');
      setErrors({});
    }
  }, [open, editing]);

  if (!open) return null;

  const submit = async () => {
    const e: typeof errors = {};
    if (name.trim().length < 2) e.name = 'Informe o nome completo.';
    if (!emailOk(email)) e.email = 'Informe um e-mail válido.';
    setErrors(e);
    if (Object.keys(e).length || saving) return;

    const base = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || undefined,
      role,
      status,
      vehicle: role === 'operador' ? vehicle.trim() || undefined : undefined,
      initials: initialsFrom(name),
    };

    setSaving(true);
    const err = editing ? await updateMember(editing.id, base) : await addMember({ ...base, lastActive: '—' });
    setSaving(false);
    if (err) { setErrors({ save: err }); return; }
    // Motorista: liga o login ao cadastro de motorista (nota e histórico dele).
    // Melhor esforço — se falhar, a Equipe mostra "Vincular" para tentar de novo.
    if (role === 'operador' && status === 'ativo') {
      await ensureDriverForMember({ name: base.name, email: base.email }).catch(() => null);
    }
    if (editing) { onClose('Usuário atualizado ✓'); return; }

    // Cadastrar não avisa ninguém: oferece mandar o convite pronto (WhatsApp, e-mail…),
    // com o e-mail exato e o botão certo — sem isso a pessoa não sabe que foi convidada.
    onClose(`${base.email} cadastrado ✓`);
    Alert.alert(
      'Avisar a pessoa?',
      `Envie para ${base.name.split(' ')[0]} o passo a passo para entrar no app.`,
      [
        { text: 'Agora não', style: 'cancel' },
        {
          text: 'Enviar convite',
          onPress: () => {
            Share.share({ message: inviteMessage(base.name, base.email, ROLE_CONFIG[role].name, user?.companyName) }).catch(() => {});
          },
        },
      ],
    );
  };

  // Não apaga: desativa o acesso (mantém o histórico de quem lançou cada registro).
  const del = async () => {
    if (!editing || saving) return;
    setSaving(true);
    const err = await removeMember(editing.id);
    setSaving(false);
    if (err) { setErrors({ save: err }); return; }
    onClose('Acesso desativado');
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={() => onClose()}>
      <Pressable style={styles.mask} onPress={() => onClose()} />
      <View style={[styles.sheet, { backgroundColor: c.surface, paddingBottom: insets.bottom + 22 }]}>
        <View style={[styles.grip, { backgroundColor: c.line }]} />
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: c.text }]}>{editing ? 'Editar usuário' : 'Novo usuário'}</Text>
          <Text style={[styles.sub, { color: c.muted }]}>
            {editing ? 'Altere os dados e o perfil de acesso' : 'Cadastre um login e defina a categoria de acesso'}
          </Text>

          <Field label="Nome completo" error={errors.name}>
            <Input value={name} onChangeText={setName} placeholder="Ex: João da Silva" error={!!errors.name} />
          </Field>
          <Field label="E-mail (login)" error={errors.email}>
            <Input value={email} onChangeText={setEmail} placeholder="joao@empresa.com" autoCapitalize="none" keyboardType="email-address" error={!!errors.email} editable={!editing} />
          </Field>

          <Text style={[styles.groupLabel, { color: c.muted }]}>Categoria de acesso</Text>
          <View style={styles.roleGrid}>
            {ROLE_ORDER.map((r) => {
              const on = r === role;
              return (
                <Pressable
                  key={r}
                  onPress={() => setRole(r)}
                  style={[
                    styles.roleOpt,
                    { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface2 },
                  ]}
                >
                  <Ionicons name={ROLE_META[r].icon as any} size={18} color={on ? c.primary : c.muted} />
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.text, flex: 1 }}>
                    {ROLE_CONFIG[r].name}
                  </Text>
                  {on ? <Ionicons name="checkmark-circle" size={18} color={c.primary} /> : null}
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.groupLabel, { color: c.muted }]}>Acesso</Text>
          <View style={styles.statusRow}>
            {(['ativo', 'inativo'] as MemberStatus[]).map((s) => {
              const on = s === status;
              return (
                <Pressable
                  key={s}
                  onPress={() => setStatus(s)}
                  style={[styles.statusOpt, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface2 }]}
                >
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.muted, textTransform: 'capitalize' }}>{s}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={{ fontSize: 11.5, color: c.muted, paddingHorizontal: 22, marginTop: 10, lineHeight: 17 }}>
            {editing
              ? 'A mudança vale na próxima vez que a pessoa abrir o app.'
              : 'A pessoa entra com esse e-mail pelo Google, ou toca em "Primeiro acesso? Criar minha senha" no login e cria a própria senha. Sem cadastro aqui, o app recusa o login.'}
          </Text>

          {errors.save ? (
            <Text style={{ fontSize: 12, color: c.bad, fontFamily: font.bodyBold, paddingHorizontal: 22, marginTop: 10 }}>{errors.save}</Text>
          ) : null}

          <Pressable style={[styles.submit, { backgroundColor: c.primary }, saving && { opacity: 0.6 }]} onPress={submit} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : (
              <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15 }}>
                {editing ? 'Salvar alterações' : 'Dar acesso'}
              </Text>
            )}
          </Pressable>

          {editing ? (
            <Pressable style={styles.delete} onPress={del} disabled={saving}>
              <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 14 }}>Desativar acesso</Text>
            </Pressable>
          ) : null}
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

const styles = StyleSheet.create({
  mask: { flex: 1, backgroundColor: 'rgba(6,14,30,.55)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '92%' },
  grip: { width: 40, height: 5, borderRadius: 6, alignSelf: 'center', marginVertical: 12 },
  title: { fontFamily: font.displayBold, fontSize: 18, marginHorizontal: 22 },
  sub: { fontSize: 12, marginHorizontal: 22, marginTop: 2, marginBottom: 14 },
  groupLabel: { fontSize: 11.5, fontFamily: font.bodyBold, marginHorizontal: 22, marginTop: 4, marginBottom: 8 },
  roleGrid: { paddingHorizontal: 22, gap: 8, marginBottom: 14 },
  roleOpt: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  statusRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 22, marginBottom: 8 },
  statusOpt: { flex: 1, borderWidth: 1.5, borderRadius: 12, paddingVertical: 11, alignItems: 'center' },
  submit: { marginHorizontal: 22, marginTop: 10, borderRadius: 15, paddingVertical: 15, alignItems: 'center' },
  delete: { marginTop: 12, alignItems: 'center', paddingVertical: 6 },
});
