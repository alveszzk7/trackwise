import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, font } from '@/theme/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { TruckIcon } from '@/components/TruckIcon';

export default function TabsLayout() {
  const { c } = useTheme();
  const { config, needsPrivacy } = useAuth();
  const insets = useSafeAreaInsets();
  const tabs = config?.tabs ?? [];

  // 'home' e 'motorista' compartilham a rota index.
  const showHome = tabs.includes('home') || tabs.includes('motorista');
  const has = (k: string) => tabs.includes(k as never);

  const hidden = { href: null as null };

  // LGPD: primeiro acesso (ou política nova) passa pela Política de Privacidade.
  if (needsPrivacy) return <Redirect href="/privacidade" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted2,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.line,
          // Reserva a área da barra de navegação do Android / home indicator do iOS
          height: (Platform.OS === 'ios' ? 56 : 60) + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontFamily: font.bodyBold, fontSize: 10.5, marginTop: 2 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          href: showHome ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="operacao"
        options={{
          title: 'Operação',
          href: has('operacao') ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="pulse" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="frota"
        options={{
          title: 'Frota',
          href: has('frota') ? undefined : null,
          tabBarIcon: ({ color, size }) => <TruckIcon size={size + 2} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="m2m"
        options={{
          title: 'M2M',
          href: has('m2m') ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="wifi" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="financeiro"
        options={{
          title: 'Caixa',
          href: has('financeiro') ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="ia"
        options={{
          title: 'IA',
          href: has('ia') ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="sparkles" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="usuarios"
        options={{
          title: 'Equipe',
          href: has('usuarios') ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          href: has('perfil') ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
