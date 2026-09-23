# Trackwise — continuar em outro computador

Guia rápido para retomar o desenvolvimento em outra máquina.

## 1. Pré-requisitos no outro PC
- **Node.js LTS** (https://nodejs.org) — confirme com `node -v` e `npm -v`.
- (Opcional) **Git** se for usar GitHub.
- App **Expo Go** no celular para testar.

## 2. Levar o código
Escolha **um** caminho:

### A) GitHub (recomendado)
No PC atual (com o repositório já iniciado):
```bash
# instale o GitHub CLI (uma vez): https://cli.github.com  ou  winget install GitHub.cli
gh auth login
gh repo create trackwise --private --source . --remote origin --push
```
No outro PC:
```bash
gh auth login
git clone https://github.com/<seu-usuario>/trackwise.git
cd trackwise
npm install
npx expo start --tunnel
```

### B) Cópia manual (sem GitHub)
- Copie a pasta **inteira** `Trackwise` (pode zipar) para um pen drive ou nuvem (Google Drive/OneDrive).
- **NÃO** precisa copiar `node_modules` (é recriada). Copie o resto.
- No outro PC:
```bash
cd Trackwise
npm install
npx expo start --tunnel
```

## 3. Conta Expo (para build/atualizações)
No outro PC, faça login com a mesma conta:
```bash
npx expo login        # usuário: kauualves
```
Aí funcionam:
```bash
npx eas-cli update --branch preview --environment preview -m "minha mudanca"   # atualização OTA
npx eas-cli build -p android --profile preview                                  # novo APK
```

## 4. Comandos úteis
```bash
npx expo start --tunnel     # rodar/testar (Expo Go)
npx tsc --noEmit            # checar TypeScript
npx expo-doctor             # saúde do projeto
```

## 🔁 Publicação automática no EAS (a cada commit)
O projeto tem um hook que dispara `eas update` (canal `preview`) automaticamente
após cada commit, em segundo plano. Para ativar em outra máquina, rode **uma vez**:
```bash
git config core.hooksPath .githooks
```
Requisitos: estar logado (`npx expo login`) e ter o Node no PATH. O log de cada
publicação fica em `scripts/eas-last.log`. Para desligar: `git config --unset core.hooksPath`.

## ⚠️ Atenção — dados sensíveis
- `src/data/finance.ts` contém **números financeiros reais** da empresa. Se usar GitHub, mantenha o repositório **privado**.
- `src/services/credentials.ts` tem o **hash** de senha do admin (não é texto puro, mas troque em produção).
- Em produção, esses dados devem vir do **backend** (ainda não implementado).

## 5. Onde parei (contexto)
- App: **Expo SDK 57 + TypeScript**, distribuído por **EAS** (conta `kauualves`), último APK **v1.0.3**.
- Feito: RBAC, Financeiro (dados reais da planilha), Operação, Frota em tempo real, Desempenho de motoristas, Notificações, Foto de perfil, **Exportar PDF**, **Offline (NetInfo)**, **Motor de projeção**.
- Próximos passos sugeridos: relatório PDF na Operação, acessibilidade + onboarding, e **Firebase** (login Google real + push + banco) para produção.
- A conversa/este chat e os protótipos (paletas, protótipo HTML) ficam na sua conta em **claude.ai** (Code → Artifacts).
