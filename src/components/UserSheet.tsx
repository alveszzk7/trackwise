import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TextInputProps, Pressable, StyleSheet, ScrollView, Platform, ActivityIndicator, Alert, Share, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, radius } from '@/theme/ThemeContext';
import { Role, ROLE_CONFIG, useAuth } from '@/context/AuthContext';
import { useUsers } from '@/context/UsersContext';
import { TeamMember, MemberStatus, ROLE_ORDER, ROLE_META, initialsFrom } from '@/data/users';
import { ensureDriverForMember } from '@/services/driverLink';
import { createMemberLogin, generateTempPassword } from '@/services/memberLogin';
import { passwordProblem } from '@/services/passwordRules';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';

const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/** Convite pronto para mandar por WhatsApp/e-mail. NUNCA leva a senha: o admin passa pessoalmente. */
export function inviteMessage(name: string, email: string, roleName: string, company?: string, withPassword = false): string {
  const steps = withPassword
    ? [
        '1. Abra o e-mail que o Trackwise te mandou e toque no link de confirmação (veja o spam).',
        '2. Abra o app Trackwise',
        `3. Entre com este e-mail: ${email}`,
        '4. Use a senha que eu te passei (você pode trocar em "Esqueceu a senha?").',
      ]
    : [
        '1. Abra o app Trackwise',
        '2. Toque em "Criar conta"',
        `3. Use este e-mail: ${email}`,
        '4. Crie sua senha, confirme o e-mail pelo link que chegar e volte ao app para entrar.',
      ];
  return [
    `Olá, ${name.split(' ')[0]}! Você foi cadastrado(a) no Trackwise${company ? ` da ${company}` : ''} como ${roleName}.`,
    '',
    'Para entrar:',
    ...steps,
    '',
    'Se usar Google com esse mesmo e-mail, pode só tocar em "Continuar com Google".',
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
  const kb = useKeyboardHeight();
  const { height: winH } = useWindowDimensions();
  const { addMember, updateMember, removeMember, deleteMember } = useUsers();
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('operador');
  const [vehicle, setVehicle] = useState('');
  const [status, setStatus] = useState<MemberStatus>('ativo');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; save?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? '');
      setEmail(editing?.email ?? '');
      setPhone(editing?.phone ?? '');
      setRole(editing?.role ?? 'operador');
      setVehicle(editing?.vehicle ?? '');
      setStatus(editing?.status === 'inativo' ? 'inativo' : 'ativo');
      setPassword('');
      setErrors({});
    }
  }, [open, editing]);

  if (!open) return null;

  const submit = async () => {
    const e: typeof errors = {};
    if (name.trim().length < 2) e.name = 'Informe o nome completo.';
    if (!emailOk(email)) e.email = 'Informe um e-mail válido.';
    if (!editing && password) {
      const problem = passwordProblem(password);
      if (problem) e.password = problem;
    }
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

    // Senha inicial definida pelo admin: cria o login (o acesso continua vindo da Equipe).
    let loginNote = '';
    let withPassword = false;
    if (password) {
      setSaving(true);
      const r = await createMemberLogin(base.email, password);
      setSaving(false);
      if (r === 'created') {
        withPassword = true;
        loginNote = ' Login criado: a pessoa confirma o e-mail pelo link e entra com a senha que você definiu.';
      } else if (r === 'exists') {
        loginNote = ' Esse e-mail já tinha conta: a pessoa entra com a senha dela ou pelo Google (ou usa "Esqueceu a senha?").';
      } else {
        loginNote = ' Não foi possível criar a senha agora: a pessoa pode tocar em "Criar conta" no login.';
      }
    }

    // Cadastrar não avisa ninguém: oferece mandar o convite pronto (WhatsApp, e-mail…),
    // com o e-mail exato e o botão certo — sem isso a pessoa não sabe que foi convidada.
    onClose(`${base.email} cadastrado ✓`);
    Alert.alert(
      'Avisar a pessoa?',
      `Envie para ${base.name.split(' ')[0]} o passo a passo para entrar no app.${loginNote}${withPassword ? ' A senha não vai na mensagem: passe pessoalmente.' : ''}`,
      [
        { text: 'Agora não', style: 'cancel' },
        {
          text: 'Enviar convite',
          onPress: () => {
            Share.share({ message: inviteMessage(base.name, base.email, ROLE_CONFIG[role].name, user?.companyName, withPassword) }).catch(() => {});
          },
        },
      ],
    );
  };

  // Senha provisória: gerada no servidor e mostrada UMA vez para repassar à pessoa.
  const tempPassword = async () => {
    if (!editing || saving || !user?.companyId) return;
    setSaving(true);
    const r = await generateTempPassword(editing.email, user.companyId);
    setSaving(false);
    if (!r.ok) { setErrors({ save: r.error }); return; }
    const first = editing.name.split(' ')[0];
    Alert.alert(
      'Senha provisória',
      `${r.password}\n\nPasse para ${first} pessoalmente ou por mensagem. ${first} entra com ${editing.email} e essa senha${r.created ? ' (a conta de login foi criada agora)' : ''}. Depois pode trocar em "Esqueceu a senha?".\n\nAnote: ela não aparece de novo.`,
      [
        { text: 'Fechar', style: 'cancel' },
        { text: 'Enviar para a pessoa', onPress: () => {
          Share.share({ message: `Trackwise: entre com o e-mail ${editing.email} e a senha provisória ${r.password}` }).catch(() => {});
        } },
      ],
    );
  };

  // Excluir de vez (pede confirmação). O histórico de lançamentos continua.
  const hardDelete = () => {
    if (!editing || saving) return;
    Alert.alert(
      'Excluir usuário?',
      `${editing.name} (${editing.email}) perde o acesso e sai da lista da equipe. Os lançamentos que essa pessoa fez continuam no histórico. Não dá para desfazer (só cadastrando de novo).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: async () => {
          setSaving(true);
          const err = await deleteMember(editing.id);
          setSaving(false);
          if (err) { setErrors({ save: err }); return; }
          onClose('Usuário excluído');
        } },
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
      <View style={[styles.sheet, { backgroundColor: c.surface, bottom: kb, paddingBottom: kb ? 12 : insets.bottom + 22, maxHeight: winH - kb - insets.top - 24 }]}>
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

          {!editing ? (
            <Field label="Senha inicial (opcional)" error={errors.password}>
              <View>
                <Input value={password} onChangeText={setPassword} placeholder="mínimo 8, com letra e número"
                  secureTextEntry={!showPw} autoCapitalize="none" autoCorrect={false} error={!!errors.password} />
                <Pressable onPress={() => setShowPw((v) => !v)} hitSlop={10} style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' }}
                  accessibilityRole="button" accessibilityLabel={showPw ? 'Esconder senha' : 'Mostrar senha'}>
                  <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={19} color={c.muted2} />
                </Pressable>
              </View>
              <Text style={{ fontSize: 11, color: c.muted, marginTop: 6, lineHeight: 16 }}>
                Preencha para a pessoa já entrar com essa senha (ela só confirma o e-mail). Em branco, ela cria a própria em "Criar conta".
              </Text>
            </Field>
          ) : null}

          <Text style={[styles.groupLabel, { color: c.muted }]}>Categoria de acesso</Text>
          <View style={styles.roleGrid}>
            {ROLE_ORDER.filter((r) => user?.role === 'admin' || r !== 'admin').map((r) => {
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
              : 'A pessoa entra com esse e-mail pelo Google, com a senha inicial acima, ou toca em "Criar conta" no login. Sem cadastro aqui, o app recusa o login.'}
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
            <>
              <Pressable style={styles.delete} onPress={tempPassword} disabled={saving} accessibilityRole="button">
                <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 14 }}>Gerar senha provisória</Text>
              </Pressable>
              <Pressable style={styles.delete} onPress={del} disabled={saving} accessibilityRole="button">
                <Text style={{ color: c.muted, fontFamily: font.bodyBold, fontSize: 14 }}>Desativar acesso</Text>
              </Pressable>
              <Pressable style={styles.delete} onPress={hardDelete} disabled={saving} accessibilityRole="button">
                <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 14 }}>Excluir usuário</Text>
              </Pressable>
            </>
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
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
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
