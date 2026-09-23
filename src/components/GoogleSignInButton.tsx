import React, { useEffect, useState } from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '@/context/AuthContext';
import { googleAuth } from '@/services/firebaseConfig';
import { font } from '@/theme/ThemeContext';

/**
 * Login Google real (expo-auth-session -> credencial Firebase).
 *
 * IMPORTANTE: este arquivo importa expo-web-browser, cujo módulo NATIVO é exigido
 * já no import. Por isso ele é carregado via React.lazy no login, somente quando
 * `isGoogleConfigured` é true — assim binários antigos (sem o módulo nativo) nunca
 * o carregam. Requer um build que inclua expo-web-browser.
 */
export default function GoogleSignInButton({ onDone, onError }: { onDone: () => void; onError: (m: string) => void }) {
  const { signInWithGoogleCredential } = useAuth();
  const [loading, setLoading] = useState(false);
  // Fluxo de CÓDIGO (useAuthRequest) — compatível com o client Android
  // (o fluxo id_token implícito só funciona em client Web -> dava invalid_request).
  const [, response, promptAsync] = Google.useAuthRequest({
    androidClientId: googleAuth.androidClientId || undefined,
    iosClientId: googleAuth.iosClientId || undefined,
    webClientId: googleAuth.webClientId || undefined,
  });

  useEffect(() => { WebBrowser.maybeCompleteAuthSession(); }, []);

  useEffect(() => {
    if (response?.type !== 'success') return;
    const idToken = response.authentication?.idToken ?? (response.params as any)?.id_token;
    if (!idToken) { setLoading(false); onError('Não foi possível obter o token do Google.'); return; }
    signInWithGoogleCredential(idToken).then((ok) => {
      setLoading(false);
      if (ok) onDone();
      else onError('Falha ao entrar com o Google.');
    });
  }, [response]); // eslint-disable-line react-hooks/exhaustive-deps

  const press = async () => {
    setLoading(true);
    onError('');
    const res = await promptAsync();
    if (res?.type !== 'success') setLoading(false);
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
