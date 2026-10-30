import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font } from '@/theme/ThemeContext';
import { searchCities, type City } from '@/services/cities';

/**
 * Campo de cidade com a lista oficial do IBGE: sugere enquanto digita (sem
 * acento, aceita "curitiba pr"), mostra as últimas cidades usadas e, se houver,
 * um atalho "minha localização". O valor é sempre um rótulo válido
 * ("Curitiba, PR") ou vazio — nunca texto solto com erro de digitação.
 */
export function CityField({
  label, value, onChange, recent = [], here, error, placeholder = 'Digite a cidade', icon = 'location-outline',
}: {
  label: string;
  value: string;
  onChange: (label: string) => void;
  recent?: string[];
  here?: City | null;
  error?: string;
  placeholder?: string;
  icon?: any;
}) {
  const { c } = useTheme();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(!value);
  const results = useMemo(() => searchCities(q, 6, recent), [q, recent]);

  const choose = (lbl: string) => { onChange(lbl); setQ(''); setEditing(false); };

  if (!editing && value) {
    return (
      <View style={{ marginBottom: 12 }}>
        <Text style={[styles.label, { color: c.muted }]}>{label}</Text>
        <Pressable onPress={() => { setEditing(true); setQ(''); }} accessibilityRole="button" accessibilityLabel={`${label}: ${value}. Toque para trocar`}
          style={[styles.box, { backgroundColor: c.surface2, borderColor: c.primary }]}>
          <Ionicons name={icon} size={19} color={c.primary} />
          <Text style={{ flex: 1, color: c.text, fontFamily: font.bodyBold, fontSize: 15 }} numberOfLines={1}>{value}</Text>
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 12 }}>Trocar</Text>
        </Pressable>
      </View>
    );
  }

  const chips = [
    ...(here ? [{ lbl: here.label, mine: true }] : []),
    ...recent.filter((r) => r !== here?.label).slice(0, 4).map((lbl) => ({ lbl, mine: false })),
  ];

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[styles.label, { color: c.muted }]}>{label}</Text>
      <View style={[styles.box, { backgroundColor: c.surface2, borderColor: error ? c.bad : c.line }]}>
        <Ionicons name="search" size={18} color={c.muted2} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={placeholder}
          placeholderTextColor={c.muted2}
          autoCorrect={false}
          autoCapitalize="words"
          autoFocus={!!value}
          accessibilityLabel={label}
          style={{ flex: 1, color: c.text, fontFamily: font.bodyBold, fontSize: 15, paddingVertical: Platform.OS === 'ios' ? 12 : 9 }}
        />
        {value ? (
          <Pressable onPress={() => { setEditing(false); setQ(''); }} hitSlop={8} accessibilityLabel="Cancelar troca">
            <Ionicons name="close-circle" size={18} color={c.muted2} />
          </Pressable>
        ) : null}
      </View>

      {q.trim().length < 2 && chips.length > 0 ? (
        <View style={styles.chips}>
          {chips.map(({ lbl, mine }) => (
            <Pressable key={lbl} onPress={() => choose(lbl)} accessibilityRole="button" accessibilityLabel={mine ? `Minha localização: ${lbl}` : lbl}
              style={[styles.chip, { backgroundColor: mine ? c.primarySoft : c.surface2, borderColor: mine ? c.primary : c.line }]}>
              <Ionicons name={mine ? 'navigate' : 'time-outline'} size={12} color={mine ? c.primary : c.muted} />
              <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: mine ? c.primary : c.text }}>{lbl}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {results.length > 0 ? (
        <View style={[styles.list, { backgroundColor: c.surface, borderColor: c.line }]}>
          {results.map((r, i) => (
            <Pressable key={r.label} onPress={() => choose(r.label)} accessibilityRole="button"
              style={({ pressed }) => [styles.item, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, pressed && { backgroundColor: c.surface2 }]}>
              <Ionicons name="location-outline" size={16} color={c.muted} />
              <Text style={{ flex: 1, color: c.text, fontSize: 14 }}>{r.name}</Text>
              <Text style={{ color: c.muted, fontFamily: font.bodyBold, fontSize: 12 }}>{r.uf}</Text>
            </Pressable>
          ))}
        </View>
      ) : q.trim().length >= 2 ? (
        <Text style={{ color: c.muted, fontSize: 12, marginTop: 6 }}>Nenhuma cidade encontrada. Confira a escrita.</Text>
      ) : null}

      {error ? <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: font.bodyBold, fontSize: 11.5, marginBottom: 7 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 13, minHeight: 48 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 6 },
  list: { borderWidth: 1, borderRadius: 12, marginTop: 6, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13, paddingVertical: 12 },
});
