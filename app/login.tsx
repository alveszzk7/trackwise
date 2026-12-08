import React, { Suspense, lazy, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator,
  TextInput, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useAuth, AUTH_MESSAGES, CREATE_PASSWORD_MESSAGES } from '@/context/AuthContext';
import { passwordProblem, emailLooksValid } from '@/services/passwordRules';
import { isGoogleConfigured } from '@/services/firebaseConfig';
import { font } from '@/theme/ThemeContext';

// Carregado só quando isGoogleConfigured (evita puxar expo-web-browser em builds sem o módulo nativo).
const GoogleSignInButton = lazy(() => import('@/components/GoogleSignInButton'));

const C = {
  bg1: '#0A1A3C', bg2: '#12275C', bg3: '#1B3F8F',
  primary: '#3355FF', primary2: '#5B78FF',
  card: 'rgba(255,255,255,0.06)', cardBorder: 'rgba(255,255,255,0.13)',
  input: 'rgba(255,255,255,0.08)', inputBorder: 'rgba(255,255,255,0.14)',
  text: '#F4EEE3', muted: '#CDC5B8', muted2: '#A69E92',
  danger: '#FF6B60', good: '#5dffa8',
};

export default function Login() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signInWithPassword, requestPasswordReset, createPassword, notice, clearNotice } = useAuth();

  const [mode, setMode] = useState<'login' | 'forgot' | 'first'>('login');
  // Primeiro acesso (criar a própria senha)
  const [newEmail, setNewEmail] = useState('');
  const [newPw, setNewPw] = useState('');
  const [newPw2, setNewPw2] = useState('');
  const [newError, setNewError] = useState('');
  const [newSent, setNewSent] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newExists, setNewExists] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  const doCreate = async () => {
    setNewError('');
    setNewExists(false);
    setLinkSent(false);
    if (!emailLooksValid(newEmail)) { setNewError('Informe um e-mail válido.'); return; }
    const problem = passwordProblem(newPw, newPw2);
    if (problem) { setNewError(problem); return; }
    setCreating(true);
    const r = await createPassword(newEmail, newPw);
    setCreating(false);
    if (r === 'sent') { setNewSent(true); setNewPw(''); setNewPw2(''); }
    else if (r === 'exists') setNewExists(true);
    else setNewError(CREATE_PASSWORD_MESSAGES[r]);
  };

  // E-mail já tem conta (ex.: entrou com Google antes): manda o link para definir a senha.
  const sendSetPasswordLink = async () => {
    await requestPasswordReset(newEmail);
    setLinkSent(true);
  };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState<'pw' | 'google' | null>(null);
  const [error, setError] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const finish = () => { clearNotice(); router.replace('/(tabs)'); };

  const doLogin = async () => {
    setError('');
    if (!email.trim() || !password) { setError('Preencha e-mail e senha.'); return; }
    setLoading('pw');
    const result = await signInWithPassword(email, password);
    setLoading(null);
    if (result === 'ok') finish();
    else setError(AUTH_MESSAGES[result]);
  };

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

                {notice ? (
                  <View style={styles.notice}>
                    <Ionicons name="information-circle" size={18} color="#FFC24D" />
                    <Text style={styles.noticeTxt}>{notice}</Text>
                  </View>
                ) : null}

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

                {isGoogleConfigured ? (
                  <Suspense fallback={<View style={styles.googleBtn}><ActivityIndicator color="#fff" /></View>}>
                    <GoogleSignInButton onDone={finish} onError={setError} />
                  </Suspense>
                ) : null}

                <Pressable onPress={() => { setMode('first'); setNewSent(false); setNewError(''); setNewExists(false); setLinkSent(false); setNewEmail(email); }}
                  style={styles.firstBtn} accessibilityRole="button" accessibilityLabel="Criar conta">
                  <Ionicons name="person-add-outline" size={17} color={C.text} />
                  <Text style={styles.googleTxt}>Criar conta</Text>
                </Pressable>

                {/* Ativar empresa: só para quem comprou o Trackwise (tem código). Fica
                    separado e discreto para o convidado não entrar no caminho errado. */}
                <View style={styles.ownerBox}>
                  <Text style={styles.ownerTxt}>Comprou o Trackwise para a sua transportadora?</Text>
                  <Pressable onPress={() => router.push('/criar-empresa')} hitSlop={8} accessibilityRole="button"
                    accessibilityLabel="Ativar minha empresa com o código de ativação">
                    <Text style={styles.link}>Ativar minha empresa com o código ›</Text>
                  </Pressable>
                </View>
                <Pressable onPress={() => router.push('/privacidade')} hitSlop={8} style={{ alignSelf: 'center', marginTop: 12 }} accessibilityRole="link">
                  <Text style={[styles.inviteHint, { textDecorationLine: 'underline', marginTop: 0 }]}>Política de Privacidade (LGPD)</Text>
                </Pressable>
              </>
            ) : mode === 'first' ? (
              /* ===== Primeiro acesso: criar a própria senha ===== */
              <>
                <Text style={styles.h1}>Criar conta</Text>
                <Text style={styles.lead}>Use o e-mail que a sua empresa cadastrou na Equipe do Trackwise.</Text>

                <View style={styles.card}>
                  {newSent ? (
                    <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                      <View style={styles.okBadge}><Ionicons name="mail-unread-outline" size={26} color={C.good} /></View>
                      <Text style={{ color: C.text, fontFamily: font.bodyBold, fontSize: 15, marginTop: 12, textAlign: 'center' }}>
                        Conta criada! Falta confirmar o e-mail.
                      </Text>
                      <Text style={{ color: C.muted, fontSize: 12.5, marginTop: 6, textAlign: 'center', lineHeight: 18 }}>
                        Enviamos um link para {newEmail.trim()}. Abra o e-mail (veja também o spam), toque no link e volte aqui para entrar com a senha.
                      </Text>
                      <Pressable onPress={() => { setEmail(newEmail.trim()); setMode('login'); }} style={{ marginTop: 16, alignSelf: 'stretch' }}>
                        <LinearGradient colors={[C.primary, C.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                          <Text style={styles.primaryTxt}>Já confirmei, quero entrar</Text>
                        </LinearGradient>
                      </Pressable>
                    </View>
                  ) : (
                    <>
                      <FieldLabel>E-mail</FieldLabel>
                      <InputRow icon="mail-outline">
                        <TextInput
                          value={newEmail} onChangeText={setNewEmail}
                          placeholder="voce@empresa.com" placeholderTextColor={C.muted2}
                          autoCapitalize="none" keyboardType="email-address"
                          style={styles.input}
                        />
                      </InputRow>

                      <FieldLabel style={{ marginTop: 14 }}>Senha</FieldLabel>
                      <InputRow icon="lock-closed-outline">
                        <TextInput
                          value={newPw} onChangeText={setNewPw}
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
                          value={newPw2} onChangeText={setNewPw2}
                          placeholder="••••••••" placeholderTextColor={C.muted2}
                          secureTextEntry={!showPw} autoCapitalize="none"
                          style={styles.input}
                        />
                      </InputRow>

                      {newError ? <Text style={styles.error}>{newError}</Text> : null}

                      {newExists ? (
                        <View style={styles.notice}>
                          <Ionicons name="information-circle" size={18} color="#FFC24D" />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.noticeTxt}>
                              {linkSent
                                ? `Link enviado para ${newEmail.trim()}. Abra SÓ o e-mail mais recente (veja o spam): links antigos deixam de valer. Defina a senha e volte para entrar.`
                                : 'Esse e-mail já tem conta (talvez pelo Google). Entre com o Google, ou receba um link para definir uma senha.'}
                            </Text>
                            {!linkSent ? (
                              <Pressable onPress={sendSetPasswordLink} hitSlop={8} style={{ marginTop: 8 }} accessibilityRole="button">
                                <Text style={styles.link}>Enviar link para definir a senha ›</Text>
                              </Pressable>
                            ) : null}
                          </View>
                        </View>
                      ) : null}

                      <Pressable onPress={doCreate} disabled={creating} style={{ marginTop: 16 }}>
                        <LinearGradient colors={[C.primary, C.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                          {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryTxt}>Criar conta</Text>}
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
                      <Text style={{ color: C.muted, fontSize: 12, marginTop: 8, textAlign: 'center', lineHeight: 17 }}>
                        Abra só o e-mail MAIS RECENTE: cada novo pedido invalida os links anteriores. O link vale por 1 hora e funciona uma vez. Olhe também o spam.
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

            <Text style={styles.foot}>Trackwise · Gestão de frota & M2M</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function GoogleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2-1.9 3.3-4.7 3.3-7.9Z" />
      <Path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.8A11 11 0 0 0 12 23Z" />
      <Path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2a11 11 0 0 0 0 9.8l3.7-2.8Z" />
      <Path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.7l3.1-3.1A11 11 0 0 0 2 7.1l3.7 2.8C6.6 7.3 9.1 5.4 12 5.4Z" />
    </Svg>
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
  firstBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: C.cardBorder, borderRadius: 14, paddingVertical: 14, marginTop: 12 },
  inviteHint: { marginTop: 18, textAlign: 'center', fontSize: 12, color: C.muted2, lineHeight: 18 },
  ownerBox: { marginTop: 22, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,.10)', alignItems: 'center', gap: 6 },
  ownerTxt: { fontSize: 12, color: C.muted, textAlign: 'center' },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, backgroundColor: 'rgba(255,194,77,.12)', borderWidth: 1, borderColor: 'rgba(255,194,77,.35)', borderRadius: 14, padding: 12, marginBottom: 14 },
  noticeTxt: { flex: 1, color: '#FFE2A6', fontSize: 12.5, lineHeight: 18, fontFamily: font.bodyBold },
  okBadge: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(93,255,168,.14)', alignItems: 'center', justifyContent: 'center' },
  foot: { marginTop: 26, textAlign: 'center', fontSize: 11, color: C.muted2, lineHeight: 17 },
});
