# Trackwise — Worker de ingestão (Cloudflare)

Recebe o webhook da plataforma do rastreador (HE-214W) e grava a posição no
banco (Data Connect). Roda **de graça** no plano free do Cloudflare Workers —
não precisa de cartão nem do plano Blaze do Firebase.

```
HE-214W ─4G→ plataforma ─webhook(POST)→ [Worker] ─→ Data Connect ─→ mapa Trackwise
```

## Passo a passo pra publicar

1. **Cria a conta** (grátis) em https://dash.cloudflare.com/sign-up

2. No terminal, dentro desta pasta:
   ```bash
   cd cloudflare-worker
   npx wrangler login          # abre o navegador pra você autorizar
   ```

3. **Define a chave secreta** do webhook. Gere uma nova (nunca commite a chave):
   ```bash
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```
   e cadastre no Worker:
   ```bash
   npx wrangler secret put INGEST_TOKEN
   ```
   Quando pedir o valor, cole:
   ```
   SEU_TOKEN
   ```

4. **Publica**:
   ```bash
   npx wrangler deploy
   ```
   No fim ele mostra a URL, algo como:
   `https://trackwise-ingest.SEU-USUARIO.workers.dev`

## URL do webhook (o que colar na plataforma do rastreador)

```
https://trackwise-ingest.SEU-USUARIO.workers.dev/?token=SEU_TOKEN
```
Método: **POST**. Cole essa URL no campo de webhook/integração do painel da
plataforma do HE-214W.

## Descobrir o formato real e testar

Deixa o log aberto num terminal e dispara uma posição pelo rastreador:
```bash
npx wrangler tail
```
Vai aparecer `ingest.raw` com o corpo exato que a plataforma manda — é com isso
que a gente finaliza o parser (se algum campo vier com nome diferente).

Teste manual (simula a plataforma):
```bash
curl -X POST "https://trackwise-ingest.SEU-USUARIO.workers.dev/?token=SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"imei":"SEU_IMEI","lat":-23.55,"lng":-46.63,"speed":42}'
```
Resposta com `"matched":1` = gravou no caminhão certo. `"matched":0` = o IMEI
ainda não foi cadastrado no app (aba M2M → Rastrear → vincular rastreador).
