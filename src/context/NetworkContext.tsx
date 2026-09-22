import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { sync } from '@/services/offlineQueue';

type NetValue = { online: boolean };
const NetCtx = createContext<NetValue>({ online: true });

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [online, setOnline] = useState(true);
  const prev = useRef(true);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((s) => {
      const on = !!s.isConnected && s.isInternetReachable !== false;
      setOnline(on);
      if (!prev.current && on) {
        // reconectou: tenta sincronizar a fila offline
        void sync();
      }
      prev.current = on;
    });
    return () => unsub();
  }, []);

  return <NetCtx.Provider value={{ online }}>{children}</NetCtx.Provider>;
}

export function useNetwork() {
  return useContext(NetCtx);
}
