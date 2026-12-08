import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Sora_700Bold, Sora_800ExtraBold } from '@expo-google-fonts/sora';
import {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { UsersProvider } from '@/context/UsersContext';
import { NetworkProvider } from '@/context/NetworkContext';
import { EntriesProvider } from '@/context/EntriesContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { OfflineBanner } from '@/components/OfflineBanner';
import { PreviewBanner } from '@/components/PreviewBanner';
import { useOTAUpdates } from '@/hooks/useOTAUpdates';
import { usePush } from '@/hooks/usePush';
import { useDueRemindersBootstrap } from '@/hooks/useDueReminders';
import { useDocRemindersBootstrap } from '@/hooks/useDocReminders';
import { installGlobalErrorLogging } from '@/services/audit';
// Registra a tarefa de GPS em segundo plano logo na abertura (exigência do sistema).
import '@/services/backgroundTracking';

SplashScreen.preventAutoHideAsync().catch(() => {});
// Erros inesperados vão para o registro de atividades (o admin vê em Perfil → Atividades).
installGlobalErrorLogging();

function RootNavigator() {
  const { c, isDark } = useTheme();
  useOTAUpdates();
  usePush();
  // Reagenda os avisos de vencimento (contas e documentos) a cada abertura.
  useDueRemindersBootstrap();
  useDocRemindersBootstrap();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="login" />
        <Stack.Screen name="criar-empresa" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="veiculo/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="motorista/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="notificacoes" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="viagens" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="viagem" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="minhas-viagens" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="contas" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="rastrear" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="mapa" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="avaliacao" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="manutencao" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="documentos" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="rentabilidade" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="importar-cte" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="assistente" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="privacidade" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="atividades" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="licencas" options={{ animation: 'slide_from_right' }} />
      </Stack>
      <OfflineBanner />
      <PreviewBanner />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Sora_700Bold,
    Sora_800ExtraBold,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <ThemeProvider>
          <AuthProvider>
            <NetworkProvider>
              <UsersProvider>
                <EntriesProvider>
                  <RootNavigator />
                </EntriesProvider>
              </UsersProvider>
            </NetworkProvider>
          </AuthProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
