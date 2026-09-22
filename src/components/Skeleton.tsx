import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle, DimensionValue } from 'react-native';
import { useTheme, radius as R } from '@/theme/ThemeContext';

/** Placeholder animado (shimmer suave) para estados de carregamento. */
export function Skeleton({ width = '100%', height = 14, radius = 8, style }: { width?: DimensionValue; height?: number; radius?: number; style?: ViewStyle }) {
  const { c } = useTheme();
  const op = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(op, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(op, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [op]);
  return <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: c.surface2, opacity: op }, style]} />;
}

/** Card-esqueleto com algumas linhas. */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  const { c } = useTheme();
  return (
    <Animated.View style={{ backgroundColor: c.surface, borderColor: c.line, borderWidth: 1, borderRadius: R.lg, padding: 14, gap: 10 }}>
      <Skeleton width="55%" height={16} />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '70%' : '100%'} height={11} />
      ))}
    </Animated.View>
  );
}

/** Linhas de lista em esqueleto (avatar + duas linhas). */
export function SkeletonList({ rows = 4 }: { rows?: number }) {
  const { c } = useTheme();
  return (
    <Animated.View style={{ backgroundColor: c.surface, borderColor: c.line, borderWidth: 1, borderRadius: R.lg }}>
      {Array.from({ length: rows }).map((_, i) => (
        <Animated.View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
          <Skeleton width={40} height={40} radius={12} />
          <Animated.View style={{ flex: 1, gap: 7 }}>
            <Skeleton width="60%" height={12} />
            <Skeleton width="40%" height={10} />
          </Animated.View>
          <Skeleton width={48} height={20} radius={20} />
        </Animated.View>
      ))}
    </Animated.View>
  );
}
