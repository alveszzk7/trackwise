# Trackwise — Gestão de Frota & M2M

App mobile (Android + iOS) para gestão financeira de frota de transporte, com módulo
**M2M** (telemetria e conectividade em tempo real). Construído em **React Native + Expo
+ TypeScript** com **expo-router**, arquitetura **offline-first** e camada de API REST
pronta para plugar.

> Este é o projeto real. O protótipo navegável (HTML) usado para validar o visual está
> publicado como Artifact e serve de referência de UX.

---

## Como rodar

Pré-requisitos: **Node 18+** e o app **Expo Go** no celular (ou um emulador Android/iOS).

```bash
npm install
npm start
```

Leia o QR Code com o Expo Go (Android) ou a câmera (iOS). Também dá para rodar direto:

```bash
npm run android   # emulador/dispositivo Android
npm run ios       # simulador iOS (macOS)
npm run web       # navegador
```

### Login de demonstração
A tela de login oferece **Continuar com Google (SSO)** — hoje simulado — e **4 perfis
de acesso (RBAC)**. Cada perfil abre um app diferente:

| Perfil | Vê | Home |
|--------|----|------|
| 👑 **Administrador** | Tudo (financeiro + frota + M2M) | Dashboard completo |
| 🚛 **Gestor de Frota** | Frota, M2M, KPIs operacionais | Dashboard de frota |
| 💰 **Financeiro** | Caixa, projeções, relatórios | Dashboard financeiro |
| 📍 **Operador / Motorista** | Viagens e hodômetro (offline) | Tela do motorista |

---

## Arquitetura

```
app/                        Rotas (expo-router)
  _layout.tsx               Providers (tema, auth), fontes, Stack raiz
  index.tsx                 Porta de entrada → login ou app
  login.tsx                 Google SSO + seleção de perfil (RBAC)
  (tabs)/
    _layout.tsx             Abas com visibilidade por perfil
    index.tsx               Início — dashboard por perfil + visão do motorista
    frota.tsx               Lista de veículos com filtros
    m2m.tsx                 Telemetria: mapa, KPIs, alertas, sinal por veículo
    financeiro.tsx          Projeção (IA), despesas por categoria, movimentações
    perfil.tsx              Conta, RBAC, preferências, tema, logout
  veiculo/[id].tsx          Detalhe do veículo (telemetria, custos, manutenção)

src/
  theme/
    colors.ts               Paleta (claro/escuro): navy + indigo + âmbar
    ThemeContext.tsx        Provedor de tema, spacing, radius, fontes
  context/
    AuthContext.tsx         Sessão + RBAC (perfis, seções e abas por perfil)
  data/mock.ts              Dados de exemplo (troque pela API)
  services/
    api.ts                  Camada REST (BASE_URL + endpoints)
    offlineQueue.ts         Fila offline-first (AsyncStorage) + sync()
  components/
    ui.tsx                  Card, KpiCard, SectionHeader, StatusPill, Hero
    Charts.tsx              Fluxo de caixa, rosca de despesas, sinal M2M (SVG)
    EntrySheet.tsx          Formulários de lançamento com validação
```

### Decisões de design
- **Paleta:** navy `#0B1E3F` + indigo `#3355FF` + âmbar `#FFB020`, com verde/vermelho
  semânticos. Temas claro e escuro completos (`ThemeContext`).
- **Tipografia:** *Sora* (títulos) + *Plus Jakarta Sans* (interface), via
  `@expo-google-fonts`.
- **Offline-first:** toda escrita (lançamento, viagem, hodômetro, veículo) passa por
  `offlineQueue`. Sem rede, salva local e sincroniza ao reconectar via `sync()`.

---

## Como este projeto atende aos requisitos

**Funcionais**
- ✅ Autenticação Google SSO (estrutura pronta — ver TODO abaixo)
- ✅ RBAC: Administrador, Gestor de Frota, Financeiro, Operador/Motorista
- ✅ Fluxo de caixa: lançamento de receitas e despesas com validação
- ✅ Controle de frota e quilometragem (hodômetro início/fim, custo por km)
- ✅ Motor de projeções (KPI de projeção; espaço para o algoritmo real)
- ✅ Dashboards interativos com KPIs e gráficos
- ✅ **M2M**: telemetria, mapa, conectividade, alertas em tempo real

**Não funcionais**
- ✅ Interface clara e minimalista, com sistema de estilos consolidado (tokens de tema)
- ✅ Camada de API REST (troque `BASE_URL` e as funções em `src/services/api.ts`)
- ✅ Arquitetura Offline-First
- ✅ Validação de dados (ex.: km final > inicial, valores > 0)
- ✅ Design responsivo (safe-area, layouts flex) para smartphones e tablets
- ✅ Feedback visual (spinner no login, estados de erro nos formulários)

---

## Próximos passos (TODO)

1. **Google OAuth real:** implementar em `AuthContext.signInWithGoogle` usando
   `expo-auth-session` + Google. Guardar o token com `expo-secure-store`.
2. **Backend REST + banco:** apontar `BASE_URL` e trocar os mocks de `api.ts` por
   `request<T>()`. (PostgreSQL/MySQL/SQL Server, conforme o documento.)
3. **Detecção de rede:** adicionar `@react-native-community/netinfo` e chamar
   `offlineQueue.sync()` quando a conexão voltar.
4. **Push / alertas M2M:** `expo-notifications` para alertas de telemetria.
5. **Mapa real:** substituir o SVG por `react-native-maps` com posição ao vivo.
6. **Assets:** adicionar `assets/icon.png` e splash e referenciar no `app.json`.
```
