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
