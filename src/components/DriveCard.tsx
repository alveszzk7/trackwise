import React from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { useDrivingTimer } from '@/hooks/useDrivingTimer';
import {
  continuousMs, remainingMs, todayMs, restDoneMs, driveStatus,
  DRIVE_LIMIT_MS, REST_REQUIRED_MS, MIN_PAUSE_MS,
} from '@/services/driveLog';

/**
 * Cartão de jornada do motorista: conta a direção contínua, avisa antes do
 * limite de 5h30 (Lei 13.103) e agenda notificações que tocam mesmo com o app
 * fechado.
 */
export function DriveCard() {
  const { c } = useTheme();
  const { state, now, loaded, notifyOk, start, pause, end, fmt } = useDrivingTimer();
  if (!loaded) return null;

  const driving = state.mode === 'driving';
  const paused = state.mode === 'paused';
  const cont = continuousMs(state, now);
  const left = remainingMs(state, now);
  const status = driveStatus(state, now);
  const pct = Math.min(1, cont / DRIVE_LIMIT_MS);
  const rest = restDoneMs(state, now);
  const pauseFor = paused && state.pauseStart ? now - state.pauseStart : 0;

  const tone = status === 'limite' || status === 'urgente' ? c.bad : status === 'atencao' ? '#C9860C' : c.good;
  const toneSoft = status === 'limite' || status === 'urgente' ? c.badSoft : status === 'atencao' ? c.amberSoft : c.goodSoft;

  const confirmEnd = () =>
    Alert.alert('Encerrar jornada', 'Os avisos de parada serão cancelados. Encerrar agora?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Encerrar', style: 'destructive', onPress: () => { end(); } },
    ]);

  return (
    <View style={{ paddingHorizontal: spacing.lg, marginTop: 12 }}>
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: driving && status !== 'ok' ? tone : c.line }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="speedometer-outline" size={17} color={c.muted} />
          <Text style={{ flex: 1, fontFamily: font.bodyBold, fontSize: 12, letterSpacing: 0.6, color: c.muted }}>JORNADA · DIREÇÃO CONTÍNUA</Text>
          <View style={[styles.chip, { backgroundColor: driving ? toneSoft : paused ? c.amberSoft : c.surface2 }]}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 10.5, color: driving ? tone : paused ? '#C9860C' : c.muted }}>
              {driving ? 'DIRIGINDO' : paused ? 'EM PAUSA' : 'PARADO'}
            </Text>
          </View>
        </View>

        {status === 'limite' && (
          <View style={[styles.alert, { backgroundColor: c.bad }]} accessibilityRole="alert">
            <Ionicons name="hand-left" size={20} color="#fff" />
            <Text style={styles.alertTxt}>PARE AGORA. Você passou de 5h30 dirigindo sem parar. Descanse pelo menos 30 minutos.</Text>
          </View>
        )}

        {state.mode === 'off' ? (
          <Text style={{ color: c.text, fontSize: 13.5, lineHeight: 20, marginTop: 12 }}>
            Ao sair com o caminhão, toque em <Text style={{ fontFamily: font.bodyBold }}>Comecei a dirigir</Text>. O app avisa quando faltarem
            30 e 15 minutos para o limite de 5h30 e na hora de parar, mesmo com o celular bloqueado.
          </Text>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 12, gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11.5, color: c.muted }}>Dirigindo sem parar</Text>
                <Text style={{ fontFamily: font.displayBold, fontSize: 30, color: driving ? tone : c.text }}>{fmt(cont)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 11.5, color: c.muted }}>{left > 0 ? 'Faltam para parar' : 'Passou do limite'}</Text>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 17, color: left > 0 ? c.text : c.bad }}>{fmt(Math.abs(left))}</Text>
              </View>
            </View>
            <View style={[styles.track, { backgroundColor: c.surface2 }]}>
              <View style={{ width: `${Math.max(3, pct * 100)}%`, height: '100%', borderRadius: 4, backgroundColor: tone }} />
            </View>

            {paused && (
              <Text style={{ color: c.muted, fontSize: 12.5, marginTop: 10, lineHeight: 18 }}>
                Em pausa há {fmt(pauseFor)}.
                {pauseFor < MIN_PAUSE_MS
                  ? ` Pausas a partir de 15 min contam como descanso.`
                  : ` Descanso feito: ${fmt(Math.min(rest, REST_REQUIRED_MS))} de 30 min${rest >= REST_REQUIRED_MS ? ' — pode voltar, o contador zera.' : '.'}`}
              </Text>
            )}
          </>
        )}

        <Text style={{ color: c.muted, fontSize: 11.5, marginTop: 10 }}>Dirigido hoje: {fmt(todayMs(state, now))}</Text>

        {notifyOk === false && (
          <Text style={{ color: c.bad, fontSize: 12, fontFamily: font.bodyBold, marginTop: 8 }}>
            Notificações desativadas: os avisos não vão tocar. Ative nas configurações do celular.
          </Text>
        )}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          {driving ? (
            <Pressable onPress={() => pause()} accessibilityRole="button" accessibilityLabel="Fazer pausa"
              style={({ pressed }) => [styles.btn, { backgroundColor: '#C9860C' }, pressed && { opacity: 0.85 }]}>
              <Ionicons name="pause" size={18} color="#fff" />
              <Text style={styles.btnTxt}>Pausa</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => start()} accessibilityRole="button" accessibilityLabel={paused ? 'Voltar a dirigir' : 'Comecei a dirigir'}
              style={({ pressed }) => [styles.btn, { backgroundColor: c.good }, pressed && { opacity: 0.85 }]}>
              <Ionicons name="play" size={18} color="#fff" />
              <Text style={styles.btnTxt}>{paused ? 'Voltar a dirigir' : 'Comecei a dirigir'}</Text>
            </Pressable>
          )}
          {state.mode !== 'off' && (
            <Pressable onPress={confirmEnd} accessibilityRole="button" accessibilityLabel="Encerrar jornada"
              style={({ pressed }) => [styles.btnGhost, { borderColor: c.line }, pressed && { opacity: 0.7 }]}>
              <Text style={{ color: c.text, fontFamily: font.bodyBold, fontSize: 13 }}>Encerrar</Text>
            </Pressable>
          )}
        </View>

        <Text style={{ color: c.muted2, fontSize: 10.5, marginTop: 10, lineHeight: 15 }}>
          Regra: Lei 13.103/2015 — no máximo 5h30 ao volante sem parar e 30 min de descanso (pode ser fracionado). Confirme as regras da sua empresa.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1.5, borderRadius: radius.lg, padding: 16 },
  chip: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, padding: 12, marginTop: 12 },
  alertTxt: { flex: 1, color: '#fff', fontFamily: font.bodyBold, fontSize: 13, lineHeight: 18 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 10 },
  btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14 },
  btnTxt: { color: '#fff', fontFamily: font.bodyBold, fontSize: 15 },
  btnGhost: { paddingHorizontal: 18, height: 50, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
