import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator,
  TextInput, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, CREATE_PASSWORD_MESSAGES, CREATE_COMPANY_MESSAGES } from '@/context/AuthContext';
import { passwordProblem, emailLooksValid } from '@/services/passwordRules';
import { font } from '@/theme/ThemeContext';

const C = {
  bg1: '#0A1A3C',
  primary: '#3355FF', primary2: '#5B78FF',
  card: 'rgba(255,255,255,0.06)', cardBorder: 'rgba(255,255,255,0.13)',
  input: 'rgba(255,255,255,0.08)', inputBorder: 'rgba(255,255,255,0.14)',
  text: '#F4EEE3', muted: '#CDC5B8', muted2: '#A69E92',
  danger: '#FF6B60', good: '#5dffa8',
};

/**
 * Cadastro self-service de um cliente novo (Caminho B):
 *  1) cria a própria senha (o app nunca vê a senha — fica no Firebase);
 *  2) confirma o e-mail;
 *  3) informa nome da empresa, CNPJ e o CÓDIGO DE ATIVAÇÃO (entregue na venda)
 *     e o app cria a empresa, tornando a pessoa administradora.
 */
export default function CriarEmpresa() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { createPassword, createCompany } = useAuth();

  const [step, setStep] = useState<'account' | 'company'>('account');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [showPw, setShowPw] = useState(false);

  const [name, setName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [code, setCode] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [accountCreated, setAccountCreated] = useState(false);

  const doCreateAccount = async () => {
    setError('');
    if (!emailLooksValid(email)) { setError('Informe um e-mail válido.'); return; }
    const problem = passwordProblem(pw, pw2);
    if (problem) { setError(problem); return; }
    setBusy(true);
    const r = await createPassword(email, pw);
    setBusy(false);
    if (r === 'sent') { setAccountCreated(true); return; }
    if (r === 'exists') {
      // Já tem conta: pula direto para abrir a empresa (basta a senha dela).
      setAccountCreated(true);
      setError('Esse e-mail já tem conta. Use a senha dela abaixo para criar a empresa.');
      return;
    }
    setError(CREATE_PASSWORD_MESSAGES[r]);
  };

  const doCreateCompany = async () => {
    setError('');
    if (!adminName.trim()) { setError('Informe o seu nome.'); return; }
    if (!name.trim()) { setError('Informe o nome da empresa.'); return; }
    if (!code.trim()) { setError('Informe o código de ativação.'); return; }
    setBusy(true);
    const r = await createCompany(email, pw, { name, cnpj, code, adminName });
    setBusy(false);
    if (r === 'ok') { router.replace('/(tabs)'); return; }
    setError(CREATE_COMPANY_MESSAGES[r]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg1 }}>
      <Image source={require('../assets/login-bg.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(6,14,32,0.50)', 'rgba(8,20,48,0.90)', 'rgba(10,26,60,0.99)']}
        locations={[0, 0.48, 1]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingTop: insets.top + 36, paddingBottom: insets.bottom + 24, paddingHorizontal: 24, alignItems: 'center' }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ width: '100%', maxWidth: 460 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <LinearGradient colors={[C.primary, C.primary2]} style={styles.logo}>
                <Text style={{ color: '#fff', fontFamily: font.displayBold, fontSize: 26, fontStyle: 'italic' }}>T</Text>
              </LinearGradient>
              <View>
                <Text style={{ fontFamily: font.displayBold, fontSize: 24, color: C.text }}>Trackwise</Text>
                <Text style={{ fontSize: 12.5, color: C.muted2 }}>Criar a conta da sua empresa</Text>
              </View>
            </View>

            {/* Passos */}
            <View style={styles.steps}>
              <StepDot n={1} label="Sua senha" active={step === 'account'} done={step === 'company'} />
              <View style={styles.stepLine} />
              <StepDot n={2} label="Sua empresa" active={step === 'company'} done={false} />
            </View>

            {step === 'account' ? (
              <>
                <Text style={styles.h1}>Crie o seu acesso</Text>
                <Text style={styles.lead}>Sua senha é só sua — nem nós temos acesso a ela. Depois você confirma o e-mail.</Text>

                <View style={styles.card}>
                  {accountCreated ? (
                    <View style={{ alignItems: 'center', paddingVertical: 6 }}>
                      <View style={styles.okBadge}><Ionicons name="mail-unread-outline" size={26} color={C.good} /></View>
                      <Text style={{ color: C.text, fontFamily: font.bodyBold, fontSize: 15, marginTop: 12, textAlign: 'center' }}>
                        Confirme o seu e-mail
                      </Text>
                      <Text style={{ color: C.muted, fontSize: 12.5, marginTop: 6, textAlign: 'center', lineHeight: 18 }}>
                        Enviamos um link para {email.trim()}. Abra o e-mail (veja também o spam), toque no link e volte aqui para criar sua empresa.
                      </Text>
                      {error ? <Text style={[styles.error, { textAlign: 'center' }]}>{error}</Text> : null}
                      <Pressable onPress={() => { setError(''); setStep('company'); }} style={{ marginTop: 16, alignSelf: 'stretch' }}>
                        <LinearGradient colors={[C.primary, C.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                          <Text style={styles.primaryTxt}>Já confirmei — continuar</Text>
                        </LinearGradient>
                      </Pressable>
                    </View>
                  ) : (
                    <>
                      <FieldLabel>E-mail</FieldLabel>
                      <InputRow icon="mail-outline">
                        <TextInput
                          value={email} onChangeText={setEmail}
                          placeholder="voce@suaempresa.com" placeholderTextColor={C.muted2}
                          autoCapitalize="none" keyboardType="email-address"
                          style={styles.input}
                        />
                      </InputRow>

                      <FieldLabel style={{ marginTop: 14 }}>Senha</FieldLabel>
                      <InputRow icon="lock-closed-outline">
                        <TextInput
                          value={pw} onChangeText={setPw}
                          placeholder="mínimo 8, com letra e número" placeholderTextColor={C.muted2}
                          secureTextEntry={!showPw} autoCapitalize="none"
                          style={styles.input}
                        />
                        <Pressable onPress={() => setShowPw((s) => !s)} hitSlop={10}>
                          <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.muted2} />
                        </Pressable>
                      </InputRow>

                      <FieldLabel style={{ marginTop: 14 }}>Repita a senha</FieldLabel>
                      <InputRow icon="lock-closed-outline">
                        <TextInput
                          value={pw2} onChangeText={setPw2}
                          placeholder="••••••••" placeholderTextColor={C.muted2}
                          secureTextEntry={!showPw} autoCapitalize="none"
                          style={styles.input}
                        />
                      </InputRow>

                      {error ? <Text style={styles.error}>{error}</Text> : null}

                      <Pressable onPress={doCreateAccount} disabled={busy} style={{ marginTop: 16 }}>
                        <LinearGradient colors={[C.primary, C.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryTxt}>Criar senha</Text>}
                        </LinearGradient>
                      </Pressable>

                      <Pressable onPress={() => { setError(''); setStep('company'); }} style={{ alignSelf: 'center', marginTop: 14 }} hitSlop={8}>
                        <Text style={styles.link}>Já tenho conta e e-mail confirmado</Text>
                      </Pressable>
                    </>
                  )}
                </View>
              </>
            ) : (
              <>
                <Text style={styles.h1}>Sua empresa</Text>
                <Text style={styles.lead}>Informe os dados da empresa e o código de ativação que você recebeu na contratação.</Text>

                <View style={styles.card}>
                  <FieldLabel>E-mail</FieldLabel>
                  <InputRow icon="mail-outline">
                    <TextInput
                      value={email} onChangeText={setEmail}
                      placeholder="voce@suaempresa.com" placeholderTextColor={C.muted2}
                      autoCapitalize="none" keyboardType="email-address"
                      style={styles.input}
                    />
                  </InputRow>

                  <FieldLabel style={{ marginTop: 14 }}>Senha</FieldLabel>
                  <InputRow icon="lock-closed-outline">
                    <TextInput
                      value={pw} onChangeText={setPw}
                      placeholder="a senha que você criou" placeholderTextColor={C.muted2}
                      secureTextEntry={!showPw} autoCapitalize="none"
                      style={styles.input}
                    />
                    <Pressable onPress={() => setShowPw((s) => !s)} hitSlop={10}>
                      <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.muted2} />
                    </Pressable>
                  </InputRow>

                  <FieldLabel style={{ marginTop: 14 }}>Seu nome</FieldLabel>
                  <InputRow icon="person-outline">
                    <TextInput
                      value={adminName} onChangeText={setAdminName}
                      placeholder="Como sua equipe vai te ver" placeholderTextColor={C.muted2}
                      autoCapitalize="words"
                      style={styles.input}
                    />
                  </InputRow>

                  <FieldLabel style={{ marginTop: 14 }}>Nome da empresa</FieldLabel>
                  <InputRow icon="business-outline">
                    <TextInput
                      value={name} onChangeText={setName}
                      placeholder="Ex.: Transportes Silva Ltda" placeholderTextColor={C.muted2}
                      style={styles.input}
                    />
                  </InputRow>

                  <FieldLabel style={{ marginTop: 14 }}>CNPJ (opcional)</FieldLabel>
                  <InputRow icon="document-text-outline">
                    <TextInput
                      value={cnpj} onChangeText={setCnpj}
                      placeholder="00.000.000/0000-00" placeholderTextColor={C.muted2}
                      keyboardType="numbers-and-punctuation"
                      style={styles.input}
                    />
                  </InputRow>

                  <FieldLabel style={{ marginTop: 14 }}>Código de ativação</FieldLabel>
                  <InputRow icon="key-outline">
                    <TextInput
                      value={code} onChangeText={(t) => setCode(t.toUpperCase())}
                      placeholder="TRK-XXXX-XXXX" placeholderTextColor={C.muted2}
                      autoCapitalize="characters" autoCorrect={false}
                      style={styles.input}
                    />
                  </InputRow>

                  {error ? <Text style={styles.error}>{error}</Text> : null}

                  <Pressable onPress={doCreateCompany} disabled={busy} style={{ marginTop: 16 }}>
                    <LinearGradient colors={[C.primary, C.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                      {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryTxt}>Criar empresa e entrar</Text>}
                    </LinearGradient>
                  </Pressable>

                  <Pressable onPress={() => { setError(''); setStep('account'); }} style={{ alignSelf: 'center', marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 6 }} hitSlop={8}>
                    <Ionicons name="arrow-back" size={15} color={C.muted} />
                    <Text style={[styles.link, { color: C.muted }]}>Voltar ao passo da senha</Text>
                  </Pressable>
                </View>
              </>
            )}

            <Pressable onPress={() => router.replace('/login')} style={{ alignSelf: 'center', marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 6 }} hitSlop={8}>
              <Ionicons name="arrow-back" size={16} color={C.muted} />
              <Text style={[styles.link, { color: C.muted }]}>Já tenho empresa — voltar ao login</Text>
            </Pressable>

            <Pressable onPress={() => router.push('/privacidade')} hitSlop={8} style={{ alignSelf: 'center', marginTop: 14 }} accessibilityRole="link">
              <Text style={[styles.hint, { textDecorationLine: 'underline' }]}>Política de Privacidade (LGPD)</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function StepDot({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  const on = active || done;
  return (
    <View style={{ alignItems: 'center', gap: 5 }}>
      <View style={[styles.dot, on && { backgroundColor: C.primary, borderColor: C.primary }]}>
        {done ? <Ionicons name="checkmark" size={14} color="#fff" /> : <Text style={{ color: on ? '#fff' : C.muted2, fontFamily: font.bodyBold, fontSize: 12 }}>{n}</Text>}
      </View>
      <Text style={{ color: on ? C.text : C.muted2, fontSize: 11, fontFamily: font.bodyBold }}>{label}</Text>
    </View>
  );
}

function FieldLabel({ children, style }: { children: React.ReactNode; style?: any }) {
  return <Text style={[{ color: C.muted, fontFamily: font.bodyBold, fontSize: 11.5, marginBottom: 7 }, style]}>{children}</Text>;
}
function InputRow({ icon, children }: { icon: any; children: React.ReactNode }) {
  return (
    <View style={styles.inputRow}>
      <Ionicons name={icon} size={19} color={C.muted2} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  steps: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 24 },
  stepLine: { width: 44, height: 2, backgroundColor: 'rgba(255,255,255,.14)', marginBottom: 18 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: C.inputBorder, backgroundColor: C.input, alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: font.displayBold, fontSize: 25, color: C.text, marginTop: 20, marginBottom: 6 },
  lead: { fontSize: 13.5, color: C.muted, lineHeight: 20, marginBottom: 18, maxWidth: '94%' },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.cardBorder, borderRadius: 20, padding: 18 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.input, borderWidth: 1, borderColor: C.inputBorder, borderRadius: 14, paddingHorizontal: 14 },
  input: { flex: 1, color: C.text, fontFamily: font.bodyBold, fontSize: 15, paddingVertical: Platform.OS === 'ios' ? 14 : 11 },
  error: { color: C.danger, fontFamily: font.bodyBold, fontSize: 12, marginTop: 10 },
  link: { color: C.primary2, fontFamily: font.bodyBold, fontSize: 12.5 },
  hint: { textAlign: 'center', fontSize: 12, color: C.muted2, lineHeight: 18 },
  primaryBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center', shadowColor: C.primary, shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  primaryTxt: { color: '#fff', fontFamily: font.bodyBold, fontSize: 15.5 },
  okBadge: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(93,255,168,.14)', alignItems: 'center', justifyContent: 'center' },
});
