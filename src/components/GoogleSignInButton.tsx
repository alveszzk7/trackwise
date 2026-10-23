import React, { useState } from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useAuth, AUTH_MESSAGES } from '@/context/AuthContext';
import { googleAuth } from '@/services/firebaseConfig';
import { font } from '@/theme/ThemeContext';

/**
 * Login Google via biblioteca NATIVA (@react-native-google-signin).
 * Usa o fluxo nativo do Google (sem "custom URI scheme"), então não dá o
 * invalid_request do expo-auth-session. Módulo nativo -> só é carregado via
 * React.lazy quando isGoogleConfigured (build de dev/produção). Requer rebuild.
 */
GoogleSignin.configure({ webClientId: googleAuth.webClientId });

export default function GoogleSignInButton({ onDone, onError }: { onDone: () => void; onError: (m: string) => void }) {
  const { signInWithGoogleCredential } = useAuth();
  const [loading, setLoading] = useState(false);

  const press = async () => {
    setLoading(true);
    onError('');
    try {
      await GoogleSignin.hasPlayServices();
      await GoogleSignin.signOut().catch(() => {}); // força o seletor de conta
      const res: any = await GoogleSignin.signIn();
      const idToken: string | undefined = res?.data?.idToken ?? res?.idToken;
      if (!idToken) {
        setLoading(false);
        onError('Não foi possível obter o token do Google.');
        return;
      }
      const result = await signInWithGoogleCredential(idToken);
      setLoading(false);
      if (result === 'ok') onDone();
      else onError(result === 'invalid' ? 'Falha ao entrar com o Google.' : AUTH_MESSAGES[result]);
    } catch (e: any) {
      setLoading(false);
      const code = String(e?.code ?? '');
      // Cancelamento do usuário: silencioso.
      if (code.includes('CANCEL') || code === '-5' || code === '12501') return;
      onError('Não foi possível entrar com o Google.');
    }
  };

  return (
    <Pressable style={styles.btn} onPress={press} disabled={loading}>
      {loading ? <ActivityIndicator color="#fff" /> : (
        <>
          <Svg width={20} height={20} viewBox="0 0 24 24">
            <Path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2-1.9 3.3-4.7 3.3-7.9Z" />
            <Path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.8A11 11 0 0 0 12 23Z" />
            <Path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2a11 11 0 0 0 0 9.8l3.7-2.8Z" />
            <Path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.7l3.1-3.1A11 11 0 0 0 2 7.1l3.7 2.8C6.6 7.3 9.1 5.4 12 5.4Z" />
          </Svg>
          <Text style={styles.txt}>Continuar com Google</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11, backgroundColor: 'rgba(255,255,255,.10)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)', borderRadius: 14, paddingVertical: 14 },
  txt: { color: '#FFFFFF', fontFamily: font.bodyBold, fontSize: 14.5 },
});
