# Trackwise — Servidor TCP (rastreador HE-214W / protocolo GT06)

Recebe as posições que o rastreador **HE-214W** envia por TCP e grava no banco
do Trackwise. O aparelho fala o protocolo **GT06 / Hinova HE** (binário). O
decodificador foi validado contra os pacotes de exemplo da documentação oficial
da Hinova (`node gt06.test.js`).

```
HE-214W ─4G, TCP──▶ [este servidor] ─→ Data Connect ─→ mapa Trackwise
```

## Por que precisa de um servidor (e não Cloudflare/Firebase)

O aparelho abre uma **conexão TCP crua** e fica falando o protocolo binário. Isso
exige um processo **escutando uma porta 24h, com IP público**. Cloudflare Workers
e Firebase Functions só entendem HTTP — não servem aqui. Precisa de uma máquina
(VPS) ou de um PC com porta liberada no roteador.

## Rodar

Sem dependências externas (só Node ≥ 18):

```bash
cd tcp-server
node server.js          # porta padrão 5023; mude com PORT=5023
```

Teste do decodificador:
```bash
npm test
```

## Onde hospedar (escolha uma)

| Opção | Custo | Observação |
|---|---|---|
| **Seu próprio PC** + porta liberada no roteador (+ DDNS tipo No-IP) | grátis | ótimo para testar/demonstrar; o PC precisa ficar ligado e o IP de casa muda |
| **Oracle Cloud "Always Free"** | grátis (permanente) | VM real com IP público; o cadastro pede cartão só para validar identidade |
| **VPS paga** (Hetzner, Contabo, DigitalOcean) | ~R$ 20/mês | IP fixo, simples e confiável para produção |

Em qualquer VPS, deixe rodando sempre com **pm2**:
```bash
npm i -g pm2
pm2 start server.js --name trackwise-tcp
pm2 save && pm2 startup
```

⚠️ **Abra a porta TCP** escolhida no firewall do host (ex.: 5023) para entrada.

## Apontar o rastreador para o servidor

Pelo painel/SMS da Hinova, configure no aparelho (troque IP e PORTA pelos seus):

```
APN,hinova.br,arqia,arqia#
SERVER,0,SEU_IP_PUBLICO,5023,0#
TIMER,10,60#
```
- `APN,...` — chip Hinova Conecta (já é o padrão do HE-214W).
- `SERVER,0,IP,PORTA,0#` — manda o aparelho falar com a gente.
- `TIMER,10,60#` — envia a cada 10s andando / 60s parado (ajuste como quiser).

## Ligar ao caminhão certo

No app: **M2M → Rastrear pelo celular → "Rastreador de hardware (IMEI)"** →
digite o IMEI do aparelho e salve. É assim que a posição encontra o caminhão.

## Testar sem o aparelho

Com o servidor rodando, simule um login + posição (mesmo teste usado no
desenvolvimento):
```bash
node -e '
const net=require("net");const {crcItu}=require("./gt06");
const frame=h=>{const b=Buffer.from(h,"hex");const c=crcItu(b);return Buffer.concat([Buffer.from([0x78,0x78]),b,Buffer.from([(c>>8)&255,c&255,0x0d,0x0a])]);};
const s=net.connect(5023,"127.0.0.1",()=>{
  s.write(frame("0D01"+"0868508505549963"+"0001"));
  setTimeout(()=>s.write(Buffer.from("78781F12160A0A12072ACA027AC63404FE072300D80002D40A000000000000DBB8720D0A","hex")),150);
  setTimeout(()=>s.end(),500);
});'
```
No log do servidor deve aparecer `login IMEI ...` e `posição ...`.
`matched:0` = o IMEI ainda não foi cadastrado no app; `matched:1` = gravou.
