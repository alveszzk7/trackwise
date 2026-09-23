import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useTheme } from '@/theme/ThemeContext';

/** Porta de entrada: onboarding (1ª vez) → login → app, conforme sessão salva. */
export default function Index() {
  const { user, ready } = useAuth();
  const { onboarded, ready: onbReady } = useOnboarding();
  const { c } = useTheme();

  if (!ready || !onbReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg }}>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  if (!onboarded) return <Redirect href="/onboarding" />;
  return <Redirect href={user ? '/(tabs)' : '/login'} />;
}
