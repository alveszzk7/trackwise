# Trackwise — Firebase (Auth + Data Connect)

Projeto: **trackwise-49814** · Data Connect em **southamerica-east1**, serviço **trackwise**.
Abordagem: **Firebase JS SDK** (funciona no Expo Go/túnel). Push FCM nativo fica para uma fase futura com build de dev.

## Já preparado no código
- `firebase` (JS SDK 12) instalado.
- `src/services/firebase.ts` — inicialização segura (Auth com persistência AsyncStorage + Data Connect). Fica **inativo** enquanto a config não for preenchida (app segue em modo demo).
- `src/services/firebaseConfig.ts` — onde você cola a config (placeholders `COLE_...`).
- `dataconnect/schema/schema.gql` + `dataconnect/connector/*.gql` — modelagem inicial (Vehicle, Driver, FinanceEntry, TelemetryAlert) e queries/mutations de exemplo.

## O que você precisa fazer

### 1. Config Web (libera Auth + Data Connect no cliente) — NÃO é segredo
No console: **⚙️ Configurações do projeto → Seus apps**. Se não houver um app **Web**, clique em **</> (Web)** e registre um. Copie o objeto de config e me mande (ou cole em `src/services/firebaseConfig.ts`):
```
apiKey, messagingSenderId, appId   (o resto já está preenchido)
```

### 2. Data Connect (schema + SDK tipado) — precisa do Firebase CLI
```bash
npx firebase-tools login
npx firebase-tools init dataconnect        # escolha o serviço EXISTENTE "trackwise"
# reconcilie o schema gerado com dataconnect/schema/schema.gql (ou substitua)
npx firebase-tools deploy --only dataconnect
npx firebase-tools dataconnect:sdk:generate
```
Confirme o **nome do connector** (Data Connect → Connectors) e ajuste `connector` em `src/services/firebaseConfig.ts` se não for `default`.

### 3. Login Google real (fase 2, quando ligarmos o Auth)
Precisarei dos **OAuth Client IDs** (Web + Android) do Google Cloud (APIs & Services → Credentials). Aí eu troco o `signInWithGoogle` do `AuthContext` (hoje simulado) por `expo-auth-session` + credencial do Firebase.

## Ordem sugerida
1. Você me manda a **config Web** (item 1) → eu ligo o Firebase e valido a conexão.
2. Rodamos o **Data Connect** (item 2) → eu gero o SDK e ligo as telas (Financeiro/Frota) ao banco, mantendo o offline-first.
3. **Login Google real** (item 3).
