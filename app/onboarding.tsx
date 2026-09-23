import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { TruckIcon } from '@/components/TruckIcon';
import { useOnboarding } from '@/hooks/useOnboarding';

type Slide = {
  icon: keyof typeof Ionicons.glyphMap | 'truck';
  tint: 'primary' | 'good' | 'amber';
  title: string;
  desc: string;
};

const SLIDES: Slide[] = [
  {
    icon: 'truck',
    tint: 'primary',
    title: 'Sua frota em tempo real',
    desc: 'Acompanhe veículos, quilometragem, eficiência e manutenções em um só lugar — com dados que se atualizam ao vivo.',
  },
  {
    icon: 'pulse',
    tint: 'good',
    title: 'Telemetria M2M',
    desc: 'Conectividade, localização e alertas de cada veículo direto do módulo M2M. Excesso de velocidade e consumo sob controle.',
  },
  {
    icon: 'wallet',
    tint: 'amber',
    title: 'Financeiro offline-first',
    desc: 'Lance receitas e despesas mesmo sem internet. Tudo sincroniza sozinho quando a conexão volta, e vira relatório em PDF.',
  },
  {
    icon: 'shield-checkmark',
    tint: 'primary',
    title: 'Cada perfil vê o que precisa',
    desc: 'Administrador, Gestor de Frota, Financeiro e Motorista: o acesso se adapta ao seu papel para uma experiência focada.',
  },
];

export default function Onboarding() {
  const { c } = useTheme();
  const router = useRouter();
  const { complete } = useOnboarding();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);

  const last = index === SLIDES.length - 1;

  const finish = async () => {
    await complete();
    router.replace('/login');
  };

  const next = () => {
    if (last) return finish();
    const to = index + 1;
    scrollRef.current?.scrollTo({ x: to * width, animated: true });
    setIndex(to);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index) setIndex(i);
  };

  const tintOf = (t: Slide['tint']) => (t === 'good' ? c.good : t === 'amber' ? c.amber : c.primary);
  const softOf = (t: Slide['tint']) => (t === 'good' ? c.goodSoft : t === 'amber' ? c.amberSoft : c.primarySoft);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom']}>
      {/* Topo: marca + pular */}
      <View style={styles.top}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TruckIcon size={22} color={c.primary} />
          <Text style={{ fontFamily: font.displayBold, fontSize: 16, color: c.text }}>Trackwise</Text>
        </View>
        {!last ? (
          <Pressable onPress={finish} hitSlop={10} accessibilityRole="button" accessibilityLabel="Pular introdução">
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.muted }}>Pular</Text>
          </Pressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      {/* Slides */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {SLIDES.map((s, i) => (
          <View
            key={i}
            style={{ width, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center' }}
            accessible
            accessibilityLabel={`Passo ${i + 1} de ${SLIDES.length}. ${s.title}. ${s.desc}`}
          >
            <View style={[styles.iconWrap, { backgroundColor: softOf(s.tint) }]}>
              {s.icon === 'truck' ? (
                <TruckIcon size={64} color={tintOf(s.tint)} strokeWidth={2} />
              ) : (
                <Ionicons name={s.icon} size={64} color={tintOf(s.tint)} />
              )}
            </View>
            <Text style={[styles.title, { color: c.text }]}>{s.title}</Text>
            <Text style={[styles.desc, { color: c.muted }]}>{s.desc}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Indicadores + ação */}
      <View style={styles.bottom}>
        <View style={styles.dots} accessibilityRole="text" accessibilityLabel={`Passo ${index + 1} de ${SLIDES.length}`}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === index ? 22 : 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: i === index ? c.primary : c.line,
              }}
            />
          ))}
        </View>

        <Pressable
          onPress={next}
          accessibilityRole="button"
          accessibilityLabel={last ? 'Começar a usar o Trackwise' : 'Próximo'}
          style={({ pressed }) => [styles.cta, { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={styles.ctaText}>{last ? 'Começar' : 'Próximo'}</Text>
          <Ionicons name={last ? 'checkmark' : 'arrow-forward'} size={18} color="#fff" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  iconWrap: {
    width: 140,
    height: 140,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  title: { fontFamily: font.displayBold, fontSize: 26, textAlign: 'center', letterSpacing: -0.5 },
  desc: { fontFamily: font.body, fontSize: 15, textAlign: 'center', lineHeight: 23, marginTop: 12, maxWidth: 320 },
  bottom: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.xl },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 54,
    borderRadius: radius.lg,
  },
  ctaText: { fontFamily: font.bodyBold, fontSize: 16, color: '#fff' },
});
