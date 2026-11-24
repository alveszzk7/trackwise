# Trackwise — Gestao Inteligente de Frota

Aplicativo mobile (Android) para **gestao completa de frota de transporte**,
com modulos de **financeiro**, **telemetria M2M**, **avaliacao de motoristas**
e **assistente com IA generativa**. Desenvolvido como projeto de conclusao de
curso em Analise e Desenvolvimento de Sistemas.

| Item | Detalhe |
|------|---------|
| **Plataforma** | Android (APK / Play Store) |
| **Stack** | React Native 0.86 . Expo SDK 57 . TypeScript 6 |
| **Backend** | Firebase Data Connect (PostgreSQL gerenciado) |
| **IA** | Cloud Functions v2 + Gemini `gemini-3.8-flash` |
| **Autenticacao** | Firebase Auth (e-mail/senha + Google SSO) |
| **Regiao** | `southamerica-east1` (Sao Paulo) |

---

## Funcionalidades

### Controle Financeiro
- Fluxo de caixa mensal com receitas, despesas e saldo acumulado
- Contas a pagar e a receber com alerta de vencimento
- Projecao financeira por IA
- Exportacao de relatorio em PDF

### Gestao de Frota
- Cadastro de veiculos com status (ativo / manutencao / inativo)
- Mapa da frota em tempo real com GPS do celular do motorista
- Agenda de manutencao preventiva e corretiva
- Rentabilidade por veiculo (receita vs custos)

### Telemetria M2M
- Painel de conectividade: sinal, latencia, ultima posicao
- Alertas de telemetria (excesso de velocidade, sem sinal, geofence)
- KPIs: uptime, veiculos online, velocidade media

### Modulo do Motorista
- App dedicado para o perfil Operador/Motorista
- Iniciar viagem com mapa em tela cheia e navegacao assistida
- Controle de jornada com aviso de limite de 5h30
- Historico de viagens com distancia, frete e custos

### Avaliacao de Motoristas
- Nota composta em 4 pilares: consumo, pontualidade, cuidado, documentos
- Ranking dos motoristas com pontos fortes e a melhorar
- Minimo de 5 viagens para nota valida (evita distorcao estatistica)

### Assistente IA
- Chat com Gemini para duvidas sobre a frota
- Assistente de voz para uso em viagem (maos livres)
- Avaliacao automatica do motorista com recomendacoes

### Seguranca e Compliance
- **RBAC** com 4 perfis: Administrador, Gestor de Frota, Financeiro, Operador
- Regras de acesso no servidor (`@auth` + `@check` por cargo)
- Auditoria: toda operacao grava autor, acao e timestamp (mesma transacao)
- **LGPD**: Politica de Privacidade no app, aceite versionado, solicitacao de dados e exclusao de conta
- Onboarding self-service com codigo de ativacao (impede criacao livre de empresas)
- Login por convite com primeiro acesso para definir senha

### Infraestrutura
- **Offline-first**: operacoes ficam na fila local e sincronizam ao reconectar
- **OTA Updates**: atualizacoes automaticas via EAS Update (canal `preview`)
- **ErrorBoundary**: tela de recuperacao para erros inesperados
- **Modo demonstracao**: frota ficticia deterministica para testes sem afetar o banco

---

## Arquitetura

```
app/                          31 telas (expo-router, rotas tipadas)
  _layout.tsx                 Providers: Tema > Auth > Network > Users > Entries
  login.tsx                   Firebase Auth + selecao de perfil (RBAC)
  (tabs)/                     Abas com visibilidade por perfil
    index.tsx                 Dashboard adaptativo por perfil
    frota.tsx                 Lista de veiculos com filtros
    m2m.tsx                   Telemetria: mapa, KPIs, alertas
    financeiro.tsx            Fluxo de caixa, projecao IA, movimentacoes
    operacao.tsx              KPIs operacionais, ranking, manutencao
    perfil.tsx                Conta, preferencias, tema, logout

src/
  context/                    AuthContext, NetworkContext, UsersContext, EntriesContext
  services/                   Logica de negocio (14 modulos + 14 testes unitarios)
    db.ts                     Camada de acesso ao Firebase Data Connect
    ai.ts                     Integracao com Cloud Functions (Gemini)
    cash.ts                   Motor financeiro (fluxo de caixa, projecoes)
    driverScore.ts            Avaliacao de motoristas (4 pilares)
  components/                 UI reutilizavel (FleetMap, Charts, VoiceAssistant...)
  data/demo.ts                Gerador deterministico de dados de demonstracao
  hooks/                      Hooks customizados (GPS, alertas, OTA, timer de jornada)

dataconnect/
  schema/schema.gql           14 tabelas PostgreSQL (Company > FuelEntry)
  connector/mutations.gql     Mutations com @auth e @check
  connector/queries.gql       Queries com filtro por empresa do membro

functions/
  ai.js                       Cloud Functions v2 (assistente, voz, avaliacao)
```

### Banco de dados (14 tabelas)

`Company` . `License` . `Member` . `AuditLog` . `Vehicle` . `Driver` .
`FinanceEntry` . `TelemetryAlert` . `Payable` . `Trip` . `Document` .
`MaintenancePlan` . `MaintenanceOrder` . `FuelEntry`

---

## Como rodar

### Pre-requisitos

- **Node.js 18+**
- **Expo CLI**: `npm install -g expo-cli`
- **EAS CLI**: `npm install -g eas-cli`
- **Firebase CLI**: `npm install -g firebase-tools`
- Conta no [Expo](https://expo.dev) (para build e OTA)
- Projeto Firebase com Data Connect habilitado

### Instalacao

```bash
git clone https://github.com/seu-usuario/trackwise.git
cd trackwise
npm install
```

### Desenvolvimento local

```bash
npm start
```

Leia o QR Code com o **Expo Go** no celular, ou pressione `a` para abrir no
emulador Android.

### Testes

```bash
npm test
```

14 suites de testes unitarios cobrindo servicos de negocio (fluxo de caixa,
avaliacao de motoristas, manutencao, documentos, viagens, cidades, navegacao,
permissoes, senhas, CT-e, jornada).

---

## Gerar APK

O APK e gerado na nuvem pelo **EAS Build** (perfil `preview`):

```bash
eas build --platform android --profile preview
```

Ao final, o link do APK aparece no terminal. Para testar no PC, instale no
[BlueStacks](https://www.bluestacks.com/) ou outro emulador Android.

---

## Deploy

### 1. Firebase Data Connect (banco)

```bash
firebase dataconnect:sql:migrate
firebase deploy --only dataconnect --force
firebase dataconnect:sdk:generate
```

### 2. Cloud Functions (IA)

Requer plano **Blaze** (pay-as-you-go). Configure a chave do Gemini:

```bash
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions
```

### 3. OTA Update

Atualizacoes sao publicadas automaticamente a cada commit (hook `post-commit`).
Para publicar manualmente:

```bash
eas update --branch preview --message "descricao da mudanca"
```

### 4. Play Store

1. Gere o AAB de producao: `eas build --platform android --profile production`
2. Crie o app no [Google Play Console](https://play.google.com/console)
3. Envie o AAB na faixa de teste interno ou producao
4. Preencha a ficha (descricao, screenshots, classificacao, politica de privacidade)
5. Envie para revisao

---

## Tecnologias

| Categoria | Tecnologia |
|-----------|------------|
| Framework | React Native 0.86.3 + Expo SDK 57 |
| Linguagem | TypeScript 6.0 |
| Navegacao | expo-router (rotas tipadas) |
| Backend | Firebase Data Connect (PostgreSQL) |
| Auth | Firebase Authentication |
| IA | Cloud Functions v2 + Gemini 3.8 Flash |
| Mapas | react-native-maps + Google Maps SDK |
| GPS | expo-location (foreground tracking) |
| Audio | expo-audio (assistente de voz) |
| Graficos | SVG customizado (react-native-svg) |
| Testes | Jest (14 suites) |
| CI/CD | EAS Build + EAS Update (OTA) |
| Notificacoes | expo-notifications |

---

## Perfis de acesso (RBAC)

| Perfil | Acesso |
|--------|--------|
| **Administrador** | Todas as abas + gestao de usuarios + auditoria |
| **Gestor de Frota** | Frota, M2M, Operacao, motoristas |
| **Financeiro** | Caixa, projecoes, relatorios, contas |
| **Operador/Motorista** | Viagens, navegacao, jornada, hodometro |

---

## Numeros do projeto

- **121 arquivos** TypeScript/TSX
- **~7.700 linhas** de codigo fonte
- **92 commits** ao longo de ~9 semanas de desenvolvimento
- **42 dependencias** de producao + 6 de desenvolvimento
- **14 tabelas** no banco de dados PostgreSQL
- **31 telas** no app

---

## Licenca

Projeto academico — todos os direitos reservados.
