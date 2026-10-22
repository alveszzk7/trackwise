# Ligar a IA (Grok ou Gemini)

A camada de IA **já está pronta no servidor** (`ai.js`, sobe junto com o servidor
TCP na porta `8080`) e atende duas coisas:
- **Avaliação de motoristas** em texto (só descreve os números; a nota é por regras);
- **Assistente da estrada** para o motorista (jornada, checklist, diesel, documentos).

Fica **desligada** até você colocar UMA chave no `.env`. Com a chave do Grok, usa
Grok; com a do Gemini, usa Gemini. **Nunca** coloque a chave no app nem no git.

## 1. Pegar a chave
**Grok (xAI):** https://console.x.ai → API Keys → Create. A chave começa com `xai-`.
O xAI cobra por uso — defina um limite de gasto no console.

**Gemini (Google, tem nível grátis):** https://aistudio.google.com/apikey → Create API key.

## 2. Ligar no servidor (na VM)
O jeito mais simples com pm2 é um arquivo de ambiente. Na pasta `tcp-server`:

```bash
cat > .env <<'EOF'
PORT=5023
AI_PORT=8080
# Use UMA das duas:
XAI_API_KEY=COLE_A_CHAVE_DO_GROK_AQUI
# GEMINI_API_KEY=COLE_A_CHAVE_DO_GEMINI_AQUI
# opcional: modelo do Grok (padrão grok-4.20-0309-non-reasoning) — confira em console.x.ai
# GROK_MODEL=grok-4.20-0309-non-reasoning
# opcional: restringe quem pode usar a IA (senão, qualquer usuário logado)
# AI_ALLOWED_EMAILS=intelegenciac@gmail.com
EOF

pm2 delete trackwise-tcp 2>/dev/null || true
pm2 start server.js --name trackwise-tcp --update-env --node-args="--env-file=.env"
pm2 save
```
> `--env-file` funciona no Node 20+. O `.env` **não** vai para o git (está no
> `.gitignore`). Confirme no log: `pm2 logs trackwise-tcp` deve mostrar
> `IA (grok · grok-4.20-0309-non-reasoning) escutando na porta 8080` **sem** o aviso "SEM chave ainda".

## 3. Abrir a porta 8080 na nuvem
Libere a porta **8080/TCP** também no firewall do provedor (Security List /
regras de rede), como você fez com a 5023.

## 4. Apontar o app para o servidor de IA
No app, edite `src/services/aiConfig.ts` e preencha a URL pública do servidor:
```ts
export const AI_BASE_URL = 'http://SEU_IP_PUBLICO:8080';
```
Publique por OTA (`eas update`) ou o próprio commit já dispara. Pronto: na tela
**Frota → Avaliação de motoristas**, cada motorista ganha o botão
**“Avaliar com IA”**, visível só para Administrador e Gestor de Frota.

## Teste rápido (sem o app)
```bash
curl -s http://SEU_IP:8080/ai/driver -X POST -H "Content-Type: application/json" \
  -d '{"idToken":"...","evaluation":{"driver":"João","score":82,"grade":"bom","trips":12,"km":8400,"factors":[],"flags":[]}}'
```
Sem um `idToken` válido do Firebase devolve `401` (esperado — é a proteção).

## Segurança
- A **chave do Gemini** fica só no servidor (`.env`), nunca no app.
- O app manda o **ID token do Firebase** do usuário logado; o servidor valida
  pelo endpoint oficial do Firebase antes de gastar a IA.
- Dá pra restringir por e-mail com `AI_ALLOWED_EMAILS`.
