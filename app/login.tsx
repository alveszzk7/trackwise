import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator,
  TextInput, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useAuth, Role, ROLE_CONFIG } from '@/context/AuthContext';
import { googleAuth, isGoogleConfigured } from '@/services/firebaseConfig';
import { font } from '@/theme/ThemeContext';

WebBrowser.maybeCompleteAuthSession();

const C = {
  bg1: '#0A1A3C', bg2: '#12275C', bg3: '#1B3F8F',
  primary: '#3355FF', primary2: '#5B78FF',
  card: 'rgba(255,255,255,0.06)', cardBorder: 'rgba(255,255,255,0.13)',
  input: 'rgba(255,255,255,0.08)', inputBorder: 'rgba(255,255,255,0.14)',
  text: '#FFFFFF', muted: '#AEBFE8', muted2: '#8195C6',
  danger: '#FF6B60', good: '#5dffa8',
};

const ROLE_META: { role: Role; icon: any; color: string }[] = [
  { role: 'admin', icon: 'shield-checkmark', color: '#7C93FF' },
  { role: 'gestor', icon: 'bus', color: '#FFC24D' },
  { role: 'financeiro', icon: 'wallet', color: '#5dffa8' },
  { role: 'operador', icon: 'car-sport', color: '#9FB4E6' },
];

export default function Login() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signInWithGoogle, signInWithGoogleCredential, signInAs, signInWithPassword, requestPasswordReset } = useAuth();

  // Fluxo OAuth do Google (só é usado de fato quando isGoogleConfigured).
  const [, googleResponse, googlePrompt] = Google.useIdTokenAuthRequest({
    clientId: googleAuth.webClientId || undefined,
    iosClientId: googleAuth.iosClientId || undefined,
    androidClientId: googleAuth.androidClientId || undefined,
  });

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState<'pw' | 'google' | null>(null);
  const [error, setError] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  const finish = () => router.replace('/(tabs)');

  const doLogin = async () => {
    setError('');
    if (!email.trim() || !password) { setError('Preencha e-mail e senha.'); return; }
    setLoading('pw');
    const ok = await signInWithPassword(email, password);
    setLoading(null);
    if (ok) finish();
    else setError('E-mail ou senha inválidos.');
  };

  const onGoogle = async () => {
    if (!isGoogleConfigured) {
      // Modo demo (sem OAuth real configurado).
      setLoading('google');
      setTimeout(async () => { await signInWithGoogle(); finish(); }, 800);
      return;
    }
    setLoading('google');
    setError('');
    const res = await googlePrompt();
    if (res?.type !== 'success') setLoading(null); // cancelado/erro: o effect trata o sucesso
  };

  // Troca o id_token do Google por sessão do Firebase quando o login volta com sucesso.
  useEffect(() => {
    if (googleResponse?.type !== 'success') return;
    const idToken = googleResponse.params?.id_token;
    if (!idToken) { setLoading(null); setError('Não foi possível obter o token do Google.'); return; }
    signInWithGoogleCredential(idToken).then((ok) => {
      setLoading(null);
      if (ok) finish();
      else setError('Falha ao entrar com o Google.');
    });
  }, [googleResponse]); // eslint-disable-line react-hooks/exhaustive-deps

  const onRole = async (role: Role) => { await signInAs(role); finish(); };

  const doReset = async () => {
    if (!resetEmail.trim()) return;
    await requestPasswordReset(resetEmail);
    setResetSent(true);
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
          contentContainerStyle={{ paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24, paddingHorizontal: 24, alignItems: 'center' }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ width: '100%', maxWidth: 460 }}>
            {/* Marca */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <LinearGradient colors={[C.primary, C.primary2]} style={styles.logo}>
                <Text style={{ color: '#fff', fontFamily: font.displayBold, fontSize: 26, fontStyle: 'italic' }}>T</Text>
              </LinearGradient>
              <View>
                <Text style={{ fontFamily: font.displayBold, fontSize: 24, color: C.text }}>Trackwise</Text>
                <Text style={{ fontSize: 12.5, color: C.muted2 }}>Gestão de frota & M2M</Text>
              </View>
            </View>

            {mode === 'login' ? (
              <>
                <Text style={styles.h1}>Bem-vindo de volta</Text>
                <Text style={styles.lead}>Entre para acompanhar sua operação em tempo real.</Text>

                <View style={styles.card}>
                  <FieldLabel>E-mail</FieldLabel>
                  <InputRow icon="mail-outline">
                    <TextInput
                      value={email} onChangeText={setEmail}
                      placeholder="voce@empresa.com" placeholderTextColor={C.muted2}
                      autoCapitalize="none" keyboardType="email-address"
                      style={styles.input}
                    />
                  </InputRow>

                  <FieldLabel style={{ marginTop: 14 }}>Senha</FieldLabel>
                  <InputRow icon="lock-closed-outline">
                    <TextInput
                      value={password} onChangeText={setPassword}
                      placeholder="••••••••" placeholderTextColor={C.muted2}
                      secureTextEntry={!showPw}
                      style={styles.input}
                    />
                    <Pressable onPress={() => setShowPw((s) => !s)} hitSlop={10}>
                      <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.muted2} />
                    </Pressable>
                  </InputRow>

                  {error ? <Text style={styles.error}>{error}</Text> : null}

                  <Pressable onPress={() => { setMode('forgot'); setResetSent(false); setResetEmail(email); }} style={{ alignSelf: 'flex-end', marginTop: 10 }} hitSlop={8}>
                    <Text style={styles.link}>Esqueceu a senha?</Text>
                  </Pressable>

                  <Pressable onPress={doLogin} disabled={loading !== null} style={{ marginTop: 14 }}>
                    <LinearGradient colors={[C.primary, C.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                      {loading === 'pw' ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryTxt}>Entrar</Text>}
                    </LinearGradient>
                  </Pressable>
                </View>

                <View style={styles.orRow}>
                  <View style={styles.orLine} /><Text style={styles.orTxt}>ou</Text><View style={styles.orLine} />
                </View>

                <Pressable style={styles.googleBtn} onPress={onGoogle} disabled={loading !== null}>
                  {loading === 'google' ? <ActivityIndicator color="#fff" /> : (
                    <>
                      <Svg width={20} height={20} viewBox="0 0 24 24">
                        <Path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2-1.9 3.3-4.7 3.3-7.9Z" />
                        <Path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.8A11 11 0 0 0 12 23Z" />
                        <Path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2a11 11 0 0 0 0 9.8l3.7-2.8Z" />
                        <Path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.7l3.1-3.1A11 11 0 0 0 2 7.1l3.7 2.8C6.6 7.3 9.1 5.4 12 5.4Z" />
                      </Svg>
                      <Text style={styles.googleTxt}>Continuar com Google</Text>
                    </>
                  )}
                </Pressable>

                {/* Demonstração */}
                <Pressable onPress={() => setDemoOpen((o) => !o)} style={styles.demoToggle} hitSlop={8}>
                  <Ionicons name="flask-outline" size={15} color={C.muted2} />
                  <Text style={styles.demoToggleTxt}>Acesso de demonstração</Text>
                  <Ionicons name={demoOpen ? 'chevron-up' : 'chevron-down'} size={15} color={C.muted2} />
                </Pressable>
                {demoOpen && (
                  <View style={styles.demoRow}>
                    {ROLE_META.map((m) => (
                      <Pressable key={m.role} style={styles.demoChip} onPress={() => onRole(m.role)}>
                        <Ionicons name={m.icon} size={16} color={m.color} />
                        <Text style={styles.demoChipTxt} numberOfLines={1}>{ROLE_CONFIG[m.role].name}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </>
            ) : (
              /* ===== Recuperar senha ===== */
              <>
                <Text style={styles.h1}>Recuperar senha</Text>
                <Text style={styles.lead}>Informe seu e-mail e enviaremos um link para redefinir a senha.</Text>

                <View style={styles.card}>
                  {resetSent ? (
                    <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                      <View style={styles.okBadge}><Ionicons name="checkmark" size={26} color={C.good} /></View>
                      <Text style={{ color: C.text, fontFamily: font.bodyBold, fontSize: 15, marginTop: 12, textAlign: 'center' }}>
                        Link enviado!
                      </Text>
                      <Text style={{ color: C.muted, fontSize: 12.5, marginTop: 6, textAlign: 'center', lineHeight: 18 }}>
                        Se {resetEmail.trim()} estiver cadastrado, você receberá as instruções para redefinir a senha.
                      </Text>
                    </View>
                  ) : (
                    <>
                      <FieldLabel>E-mail</FieldLabel>
                      <InputRow icon="mail-outline">
                        <TextInput
                          value={resetEmail} onChangeText={setResetEmail}
                          placeholder="voce@empresa.com" placeholderTextColor={C.muted2}
                          autoCapitalize="none" keyboardType="email-address"
                          style={styles.input}
                        />
                      </InputRow>
                      <Pressable onPress={doReset} style={{ marginTop: 16 }}>
                        <LinearGradient colors={[C.primary, C.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                          <Text style={styles.primaryTxt}>Enviar link de recuperação</Text>
                        </LinearGradient>
                      </Pressable>
                    </>
                  )}
                </View>

                <Pressable onPress={() => setMode('login')} style={{ alignSelf: 'center', marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 6 }} hitSlop={8}>
                  <Ionicons name="arrow-back" size={16} color={C.muted} />
                  <Text style={[styles.link, { color: C.muted }]}>Voltar ao login</Text>
                </Pressable>
              </>
            )}

            <Text style={styles.foot}>Ambiente de demonstração · seus dados ficam no dispositivo (offline-first).</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  h1: { fontFamily: font.displayBold, fontSize: 27, color: C.text, marginTop: 34, marginBottom: 6 },
  lead: { fontSize: 13.5, color: C.muted, lineHeight: 20, marginBottom: 22, maxWidth: '92%' },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.cardBorder, borderRadius: 20, padding: 18 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.input, borderWidth: 1, borderColor: C.inputBorder, borderRadius: 14, paddingHorizontal: 14 },
  input: { flex: 1, color: C.text, fontFamily: font.bodyBold, fontSize: 15, paddingVertical: Platform.OS === 'ios' ? 14 : 11 },
  error: { color: C.danger, fontFamily: font.bodyBold, fontSize: 12, marginTop: 10 },
  link: { color: C.primary2, fontFamily: font.bodyBold, fontSize: 12.5 },
  primaryBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center', shadowColor: C.primary, shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  primaryTxt: { color: '#fff', fontFamily: font.bodyBold, fontSize: 15.5 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 18 },
  orLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,.12)' },
  orTxt: { color: C.muted2, fontSize: 12, fontFamily: font.bodyBold },
  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11, backgroundColor: 'rgba(255,255,255,.10)', borderWidth: 1, borderColor: C.cardBorder, borderRadius: 14, paddingVertical: 14 },
  googleTxt: { color: C.text, fontFamily: font.bodyBold, fontSize: 14.5 },
  demoToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 22 },
  demoToggleTxt: { color: C.muted2, fontFamily: font.bodyBold, fontSize: 12.5 },
  demoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  demoChip: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: C.card, borderWidth: 1, borderColor: C.cardBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, width: '48%' },
  demoChipTxt: { color: C.text, fontFamily: font.bodyBold, fontSize: 12, flex: 1 },
  okBadge: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(93,255,168,.14)', alignItems: 'center', justifyContent: 'center' },
  foot: { marginTop: 26, textAlign: 'center', fontSize: 11, color: C.muted2, lineHeight: 17 },
});
