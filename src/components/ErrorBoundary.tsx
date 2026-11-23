import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Global error logging já captura via ErrorUtils
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <View style={styles.root}>
        <View style={styles.card}>
          <View style={styles.icon}>
            <Ionicons name="warning-outline" size={36} color="#F04438" />
          </View>
          <Text style={styles.title}>Algo deu errado</Text>
          <Text style={styles.sub}>Um erro inesperado aconteceu. Toque abaixo para voltar ao app.</Text>
          <Pressable
            onPress={() => this.setState({ hasError: false })}
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.75 }]}
          >
            <Ionicons name="refresh" size={18} color="#fff" />
            <Text style={styles.btnTxt}>Tentar novamente</Text>
          </Pressable>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B1E3F', alignItems: 'center', justifyContent: 'center', padding: 32 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 28, alignItems: 'center', maxWidth: 340, width: '100%' },
  icon: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#FDECEB', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontWeight: '700', color: '#0B1E3F', marginBottom: 8 },
  sub: { fontSize: 13, color: '#6a7793', textAlign: 'center', lineHeight: 19, marginBottom: 20 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#3355FF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
