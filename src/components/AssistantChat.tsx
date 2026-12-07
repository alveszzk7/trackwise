import React, { useCallback, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useAudioRecorder, RecordingPresets,
  requestRecordingPermissionsAsync, setAudioModeAsync,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import * as FileSystem from 'expo-file-system/legacy';
import { useTheme, spacing } from '@/theme/ThemeContext';
import { ScreenHeader, Card, EmptyState } from '@/components/ui';
import { aiEnabled } from '@/services/aiConfig';
import { askAssistant, askVoiceAssistant, type ChatMessage } from '@/services/ai';
import { useAuth } from '@/context/AuthContext';
import { demoAssistantReply, DEMO_VOICE_REPLY } from '@/services/demoAssistant';

const SUGESTOES = [
  'Quanto tempo posso dirigir sem parar?',
  'Checklist rápido antes de sair',
  'Como economizar diesel na estrada?',
  'Quais documentos preciso levar?',
];

/**
 * Chat do assistente da estrada (IA). Usado na aba "IA" e na tela /assistente.
 * `onClose` mostra o botão de fechar; `top` entra acima das sugestões.
 */
const VOICE_MIME = Platform.OS === 'ios' ? 'audio/mp4' : 'audio/mp4';

export function AssistantChat({ onClose, top }: { onClose?: () => void; top?: React.ReactNode }) {
  const { c } = useTheme();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceState, setVoiceState] = useState<'idle' | 'recording' | 'processing' | 'speaking'>('idle');
  const scrollRef = useRef<ScrollView>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const { demoMode } = useAuth();

  const scrollDown = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);

  const send = async (content: string) => {
    const q = content.trim();
    if (!q || loading) return;
    const next: ChatMessage[] = [...messages, { role: 'user', content: q }];
    setMessages(next);
    setText('');
    setLoading(true);
    try {
      const reply = await askAssistant(next);
      setMessages([...next, { role: 'assistant', content: reply || 'Não consegui responder agora.' }]);
    } catch (e) {
      const why = e instanceof Error ? e.message : '';
      setMessages([...next, {
        role: 'assistant',
        content: demoMode ? demoAssistantReply(q) : why || 'Sem conexão com o assistente agora. Tente de novo em instantes.',
      }]);
    } finally {
      setLoading(false);
      scrollDown();
    }
  };

  const toggleVoice = useCallback(async () => {
    if (voiceState === 'speaking') { Speech.stop(); setVoiceState('idle'); return; }
    if (voiceState === 'recording') {
      setVoiceState('processing');
      let stage = 'gravar';
      try {
        await recorder.stop();
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
        const uri = recorder.uri;
        if (!uri) throw new Error('sem arquivo');
        const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
        await FileSystem.deleteAsync(uri, { idempotent: true });
        if (base64.length < 2000) throw new Error('áudio vazio');
        const voiceMsg: ChatMessage = { role: 'user', content: '🎤 (mensagem de voz)' };
        const next = [...messages, voiceMsg];
        setMessages(next);
        setLoading(true);
        stage = 'responder';
        let reply: string;
        try {
          reply = await askVoiceAssistant(base64, VOICE_MIME, messages);
        } catch (err) {
          if (!demoMode) throw err;
          reply = DEMO_VOICE_REPLY;
        }
        const full = [...next, { role: 'assistant' as const, content: reply || 'Não consegui responder agora.' }];
        setMessages(full);
        setLoading(false);
        scrollDown();
        setVoiceState('speaking');
        await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
        Speech.speak(reply, { language: 'pt-BR', rate: 1.05, onDone: () => setVoiceState('idle'), onError: () => setVoiceState('idle') });
      } catch (err) {
        const why = err instanceof Error ? err.message : '';
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: stage === 'gravar'
            ? 'Não consegui gravar o áudio. Segure o celular perto da boca, fale e toque de novo no microfone para enviar.'
            : why || 'O áudio foi gravado, mas o assistente não respondeu. Tente de novo.',
        }]);
        setLoading(false);
        setVoiceState('idle');
        scrollDown();
      }
      return;
    }
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setMessages((prev) => [...prev, { role: 'assistant', content: 'Sem permissão do microfone. Libere em Configurações → Apps → Trackwise → Permissões.' }]);
        return;
      }
      // expo-audio: precisa liberar a gravação no modo de áudio e PREPARAR o
      // gravador antes de record() — sem isso o Android não grava nada.
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true, interruptionMode: 'doNotMix' });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setVoiceState('recording');
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Não consegui ligar o microfone. Feche outros apps que usam o microfone e tente de novo.' }]);
      setVoiceState('idle');
    }
  }, [voiceState, messages, recorder, demoMode]);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
        <ScreenHeader
          eyebrow="INTELIGÊNCIA ARTIFICIAL" title="Assistente" subtitle="Dúvidas do dia a dia na estrada"
          right={
            messages.length > 0 ? (
              <Pressable onPress={() => setMessages([])} accessibilityRole="button" accessibilityLabel="Nova conversa" hitSlop={8}
                style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
                <Ionicons name="refresh" size={17} color={c.text} />
              </Pressable>
            ) : onClose ? (
              <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
                style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
                <Ionicons name="close" size={18} color={c.text} />
              </Pressable>
            ) : undefined
          }
        />

        {!aiEnabled ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState icon="chatbubbles-outline" title="Assistente ainda desligado"
              subtitle="Fica disponível quando o servidor de IA estiver no ar." />
          </Card>
        ) : messages.length === 0 ? (
          <View style={{ paddingHorizontal: spacing.lg, gap: 8 }}>
            {top}
            <Text style={{ fontSize: 12.5, color: c.muted, marginBottom: 4, lineHeight: 18 }}>
              Pergunte sobre jornada e descanso, checklist, economia de diesel, documentos ou o que fazer numa pane.
              Ele não tem trânsito nem preço do diesel em tempo real.
            </Text>
            {SUGESTOES.map((s) => (
              <Pressable key={s} onPress={() => send(s)} accessibilityRole="button"
                style={({ pressed }) => [styles.chip, { backgroundColor: c.surface, borderColor: c.line }, pressed && { opacity: 0.7 }]}>
                <Ionicons name="sparkles-outline" size={15} color={c.primary} />
                <Text style={{ flex: 1, fontSize: 13, color: c.text }}>{s}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={{ paddingHorizontal: spacing.lg, gap: 10 }}>
            {messages.map((m, i) => {
              const mine = m.role === 'user';
              return (
                <View key={i} style={[styles.bubble, mine
                  ? { alignSelf: 'flex-end', backgroundColor: c.primary }
                  : { alignSelf: 'flex-start', backgroundColor: c.surface, borderColor: c.line, borderWidth: 1 }]}>
                  <Text style={{ color: mine ? '#fff' : c.text, fontSize: 13.5, lineHeight: 19 }}>{m.content}</Text>
                </View>
              );
            })}
            {loading && <ActivityIndicator style={{ alignSelf: 'flex-start', marginLeft: 8 }} color={c.primary} />}
          </View>
        )}
      </ScrollView>

      {aiEnabled && (
        <View style={[styles.inputBar, { borderTopColor: c.line, backgroundColor: c.bg }]}>
          <Pressable
            onPress={toggleVoice}
            disabled={loading && voiceState === 'idle'}
            accessibilityRole="button"
            accessibilityLabel={voiceState === 'recording' ? 'Parar e enviar voz' : voiceState === 'speaking' ? 'Parar de falar' : 'Gravar mensagem de voz'}
            style={({ pressed }) => [
              styles.micBtn,
              {
                backgroundColor: voiceState === 'recording' ? '#E53935' : voiceState === 'speaking' ? '#1B5E20' : c.surface2,
                borderColor: voiceState !== 'idle' ? 'transparent' : c.line,
              },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Ionicons
              name={voiceState === 'recording' ? 'stop' : voiceState === 'speaking' ? 'volume-high' : 'mic'}
              size={20}
              color={voiceState !== 'idle' ? '#fff' : c.primary}
            />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={voiceState === 'recording' ? 'Gravando… toque 🎤 para enviar' : 'Escreva ou fale…'}
            placeholderTextColor={c.muted2}
            multiline
            accessibilityLabel="Mensagem para o assistente"
            style={[styles.input, { color: c.text, borderColor: c.line, backgroundColor: c.surface2 }]}
          />
          <Pressable onPress={() => send(text)} disabled={!text.trim() || loading} accessibilityRole="button" accessibilityLabel="Enviar"
            style={({ pressed }) => [styles.sendBtn, { backgroundColor: c.primary }, (!text.trim() || loading) && { opacity: 0.4 }, pressed && { opacity: 0.8 }]}>
            <Ionicons name="send" size={18} color="#fff" />
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 },
  bubble: { maxWidth: '85%', borderRadius: 16, paddingVertical: 10, paddingHorizontal: 13 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 12, borderTopWidth: 1 },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  sendBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  micBtn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
