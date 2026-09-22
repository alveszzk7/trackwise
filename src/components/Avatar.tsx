import React from 'react';
import { View, Text, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { font } from '@/theme/ThemeContext';

/** Avatar: mostra a foto se houver, senão as iniciais num gradiente. */
export function Avatar({
  uri,
  initials,
  size = 44,
  radius,
  fontSize,
  colors = ['#2740A8', '#4F6BFF'],
}: {
  uri?: string | null;
  initials: string;
  size?: number;
  radius?: number;
  fontSize?: number;
  colors?: [string, string];
}) {
  const r = radius ?? Math.round(size * 0.32);
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: r, backgroundColor: '#0002' }} />;
  }
  return (
    <LinearGradient colors={colors} style={{ width: size, height: size, borderRadius: r, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: fontSize ?? Math.round(size * 0.34) }}>{initials}</Text>
    </LinearGradient>
  );
}
