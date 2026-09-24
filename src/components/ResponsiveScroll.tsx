import React from 'react';
import { ScrollView, View, useWindowDimensions, ViewStyle, RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';

/**
 * ScrollView responsivo padrão do app.
 * - Em celulares: conteúdo ocupa a largura toda.
 * - Em tablets / telas largas: limita a ~720px e centraliza.
 * - Faixa de fundo no topo cobrindo a área da barra de status (Android edge-to-edge),
 *   para o conteúdo não "colidir" com o relógio/bateria ao rolar.
 */
export function ResponsiveScroll({
  children,
  topGap = 12,
  bottomGap = 28,
  maxWidth = 720,
  refreshControl,
}: {
  children: React.ReactNode;
  topGap?: number;
  bottomGap?: number;
  maxWidth?: number;
  /** Puxar-para-atualizar (opcional). */
  refreshControl?: React.ReactElement<RefreshControlProps>;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { c } = useTheme();
  const wide = width > maxWidth;

  const content: ViewStyle = {
    paddingTop: insets.top + topGap,
    paddingBottom: bottomGap,
    alignItems: wide ? 'center' : 'stretch',
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" refreshControl={refreshControl}>
        <View style={{ width: '100%', maxWidth }}>{children}</View>
      </ScrollView>
      {/* Faixa da barra de status (fica por cima do conteúdo que rola) */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: c.bg }} />
    </View>
  );
}

/** Colunas por largura: 1 no celular, 2 em telas médias/tablets. */
export function useColumns() {
  const { width } = useWindowDimensions();
  return width >= 900 ? 3 : width >= 600 ? 2 : 1;
}
