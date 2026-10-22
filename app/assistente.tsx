import React from 'react';
import { useRouter } from 'expo-router';
import { AssistantChat } from '@/components/AssistantChat';

/** Assistente aberto como tela (ex.: a partir da home do motorista). */
export default function Assistente() {
  const router = useRouter();
  return <AssistantChat onClose={() => router.back()} />;
}
