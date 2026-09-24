import React, { createContext, useContext, useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

type NetValue = { online: boolean };
const NetCtx = createContext<NetValue>({ online: true });

/**
 * Detecção de rede. A sincronização da fila offline é feita pelo EntriesContext,
 * que envia os lançamentos pendentes ao Data Connect quando a conexão volta.
 */
export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((s) => {
      setOnline(!!s.isConnected && s.isInternetReachable !== false);
    });
    return () => unsub();
  }, []);

  return <NetCtx.Provider value={{ online }}>{children}</NetCtx.Provider>;
}

export function useNetwork() {
  return useContext(NetCtx);
}
