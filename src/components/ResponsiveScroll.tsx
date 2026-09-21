import React from 'react';
import { ScrollView, View, useWindowDimensions, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * ScrollView responsivo padrão do app.
 * - Em celulares: conteúdo ocupa a largura toda.
 * - Em tablets / telas largas: limita a ~720px e centraliza,
 *   evitando cards esticados e mantendo boa leitura.
 * Já aplica o padding de safe-area no topo.
 */
export function ResponsiveScroll({
  children,
  topGap = 12,
  bottomGap = 28,
  maxWidth = 720,
}: {
  children: React.ReactNode;
  topGap?: number;
  bottomGap?: number;
  maxWidth?: number;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width > maxWidth;

  const content: ViewStyle = {
    paddingTop: insets.top + topGap,
    paddingBottom: bottomGap,
    alignItems: wide ? 'center' : 'stretch',
  };

  return (
    <ScrollView contentContainerStyle={content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={{ width: '100%', maxWidth }}>{children}</View>
    </ScrollView>
  );
}

/** Colunas por largura: 1 no celular, 2 em telas médias/tablets. */
export function useColumns() {
  const { width } = useWindowDimensions();
  return width >= 900 ? 3 : width >= 600 ? 2 : 1;
}
