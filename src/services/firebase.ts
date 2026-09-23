import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, type Auth } from 'firebase/auth';
// getReactNativePersistence existe no build React Native do firebase/auth,
// mas não aparece nos tipos "web" — por isso o ts-ignore.
// @ts-ignore
import { getReactNativePersistence } from 'firebase/auth';
import { getDataConnect, type DataConnect } from 'firebase/data-connect';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig, dataConnectConfig, isFirebaseConfigured } from './firebaseConfig';

/**
 * Inicialização preguiçosa e segura do Firebase.
 * Só inicializa se a config Web foi preenchida (isFirebaseConfigured);
 * caso contrário, os getters retornam null e o app segue em modo demo.
 */
let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _dc: DataConnect | null = null;

if (isFirebaseConfigured) {
  try {
    _app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    try {
      _auth = initializeAuth(_app, { persistence: getReactNativePersistence(AsyncStorage) });
    } catch {
      // já inicializado (hot reload) — reaproveita a instância existente
      _auth = getAuth(_app);
    }
    _dc = getDataConnect(_app, dataConnectConfig);
  } catch (e) {
    // Qualquer falha na init mantém o app em modo demo (sem crash).
    console.warn('[firebase] init falhou, seguindo em modo demo:', e);
    _app = null;
    _auth = null;
    _dc = null;
  }
}

export const firebaseApp = _app;
export const firebaseAuth = _auth;
export const dataConnect = _dc;
export { isFirebaseConfigured };
