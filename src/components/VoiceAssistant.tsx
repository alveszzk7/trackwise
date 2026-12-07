import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, Animated, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useAudioRecorder, RecordingPresets,
  requestRecordingPermissionsAsync, setAudioModeAsync,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import * as FileSystem from 'expo-file-system/legacy';
import { useTheme, font } from '@/theme/ThemeContext';
import { aiEnabled } from '@/services/aiConfig';
import { askVoiceAssistant, type ChatMessage } from '@/services/ai';

type VoiceState = 'idle' | 'recording' | 'processing' | 'speaking';

const MAX_DURATION_MS = 30_000;
const MIME = Platform.OS === 'ios' ? 'audio/mp4' : 'audio/mp4';

export function VoiceAssistant({ bottom = 210 }: { bottom?: number }) {
  const { c } = useTheme();
  const [state, setState] = useState<VoiceState>('idle');
  const [lastReply, setLastReply] = useState('');
  const [error, setError] = useState('');
  const history = useRef<ChatMessage[]>([]);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const pulse = useRef(new Animated.Value(1)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (state === 'recording') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.25, duration: 600, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }
    pulse.setValue(1);
  }, [state, pulse]);

  const cleanup = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (recorder.isRecording) {
      try { await recorder.stop(); } catch { /* already stopped */ }
    }
  }, [recorder]);

  useEffect(() => () => { cleanup(); Speech.stop(); }, [cleanup]);

  const startRecording = useCallback(async () => {
    setError('');
    setLastReply('');
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) { setError('Permita o microfone nas configuracoes.'); return; }

      // expo-audio: liberar a gravação e preparar o gravador antes de record().
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true, interruptionMode: 'doNotMix' });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setState('recording');

      timer.current = setTimeout(() => stopAndSend(), MAX_DURATION_MS);
    } catch {
      setError('Nao foi possivel gravar.');
      setState('idle');
    }
  }, [recorder]);

  const stopAndSend = useCallback(async () => {
    if (state !== 'recording' && !recorder.isRecording) return;
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }

    setState('processing');
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      const uri = recorder.uri;
      if (!uri) throw new Error('sem arquivo');

      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      await FileSystem.deleteAsync(uri, { idempotent: true });

      const reply = await askVoiceAssistant(base64, MIME, history.current);
      if (!reply) throw new Error('sem resposta');

      history.current = [
        ...history.current.slice(-8),
        { role: 'user', content: '(mensagem de voz)' },
        { role: 'assistant', content: reply },
      ];
      setLastReply(reply);
      setState('speaking');

      await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });

      Speech.speak(reply, {
        language: 'pt-BR',
        rate: 1.05,
        onDone: () => setState('idle'),
        onError: () => setState('idle'),
      });
    } catch (e) {
      setError(e instanceof Error && e.message && e.message !== 'sem arquivo' ? e.message : 'Nao consegui responder. Tente de novo.');
      setState('idle');
    }
  }, [state, recorder]);

  const handlePress = useCallback(() => {
    if (state === 'recording') {
      stopAndSend();
    } else if (state === 'speaking') {
      Speech.stop();
      setState('idle');
    } else if (state === 'idle') {
      startRecording();
    }
  }, [state, startRecording, stopAndSend]);

  const clearHistory = useCallback(() => {
    history.current = [];
    setLastReply('');
    setError('');
  }, []);

  if (!aiEnabled) return null;

  const icon: keyof typeof Ionicons.glyphMap =
    state === 'recording' ? 'stop' :
    state === 'processing' ? 'hourglass' :
    state === 'speaking' ? 'volume-high' : 'mic';

  const bg =
    state === 'recording' ? '#E53935' :
    state === 'processing' ? c.surface :
    state === 'speaking' ? '#1B5E20' : c.primary;

  return (
    <View style={[styles.wrap, { bottom }]} pointerEvents="box-none">
      {(lastReply || error) && state !== 'recording' ? (
        <View style={[styles.bubble, { backgroundColor: c.surface, borderColor: c.line }]}>
          <Text style={{ color: error ? c.bad : c.text, fontSize: 12.5, lineHeight: 17 }} numberOfLines={4}>
            {error || lastReply}
          </Text>
          {history.current.length > 0 ? (
            <Pressable onPress={clearHistory} hitSlop={6} style={styles.clearBtn}>
              <Text style={{ color: c.muted, fontSize: 10.5 }}>Limpar</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <Pressable
          onPress={handlePress}
          disabled={state === 'processing'}
          accessibilityRole="button"
          accessibilityLabel={
            state === 'recording' ? 'Parar gravacao e enviar' :
            state === 'speaking' ? 'Parar de falar' :
            state === 'processing' ? 'Processando' : 'Falar com o assistente'
          }
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: bg },
            state === 'processing' && { opacity: 0.6 },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Ionicons name={icon} size={26} color="#fff" />
        </Pressable>
      </Animated.View>

      {state === 'recording' ? (
        <Text style={[styles.hint, { color: c.muted }]}>Gravando... toque para enviar</Text>
      ) : state === 'idle' && !lastReply && !error ? (
        <Text style={[styles.hint, { color: c.muted }]}>Assistente</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 14,
    alignItems: 'flex-end',
    gap: 8,
    maxWidth: 240,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  bubble: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    maxWidth: 220,
  },
  clearBtn: {
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  hint: {
    fontSize: 10,
    fontFamily: font.bodyBold,
    textAlign: 'right',
  },
});
