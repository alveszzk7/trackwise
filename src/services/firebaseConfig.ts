/**
 * Configuração do Firebase (app Web). ESTES VALORES NÃO SÃO SEGREDO —
 * eles são embarcados no cliente. Copie do console:
 *   Configurações do projeto (⚙️) → Seus apps → app Web → SDK setup and configuration.
 *
 * Enquanto os placeholders (COLE_...) não forem preenchidos, o app continua
 * em modo demonstração (sem Firebase). Ver src/services/firebase.ts.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyC4-YwruuJpUIlZOrGKpOsrD83GPlfc6n8',
  authDomain: 'trackwise-49814.firebaseapp.com',
  projectId: 'trackwise-49814',
  storageBucket: 'trackwise-49814.firebasestorage.app',
  messagingSenderId: '800593609542',
  appId: '1:800593609542:web:e49fd027a6bf3cd9915b47',
};

/**
 * Data Connect — aponta para o serviço/connector do console.
 * service e location vêm da URL do console; o connector é o nome que você deu
 * ao connector (confira em Data Connect → Connectors).
 */
export const dataConnectConfig = {
  connector: 'default', // ajuste para o nome do seu connector
  service: 'trackwise',
  location: 'southamerica-east1',
};

/** true quando a config Web já foi preenchida (libera o Firebase de verdade). */
export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith('COLE');

/**
 * OAuth do Google para o LOGIN REAL. Para obter o Web client ID:
 *   Console → Authentication → Sign-in method → habilite "Google".
 * Isso cria automaticamente um "Web client" no Google Cloud — copie o ID dele
 * (algo como 8005...-xxxx.apps.googleusercontent.com) e cole abaixo.
 * iOS/Android só são necessários em build de dev (não no Expo Go).
 * Enquanto ficar o placeholder, o botão "Continuar com Google" usa o modo demo.
 */
export const googleAuth = {
  webClientId: '800593609542-6b1si8g63vu660m02qt50hksssjkrmgh.apps.googleusercontent.com',
  iosClientId: '',
  // Client Android (vinculado ao package app.trackwise.fleet + SHA-1 da keystore EAS).
  androidClientId: '800593609542-o1jlbc8h1seftfhklicka0s9et20u2ha.apps.googleusercontent.com',
};
// Só habilita o login real quando o client do Android também estiver configurado
// (evita botão que falha no APK). O Web client sozinho não basta no Android.
export const isGoogleConfigured =
  !googleAuth.webClientId.startsWith('COLE') && googleAuth.androidClientId.length > 0;
