# Subir o servidor com crédito de estudante (sem cartão)

Como é projeto acadêmico, dá pra rodar o servidor TCP numa VPS de verdade de
graça. A opção **sem cartão nenhum** é a **Azure for Students** ($100 de crédito).
A DigitalOcean (via GitHub Student Pack) também serve, mas às vezes pede um
cartão só de validação.

O código e o instalador são os mesmos de sempre — muda só onde a VM nasce.

---

## Opção A — Azure for Students (sem cartão) ⭐

### 1. Pegar o crédito
1. Acesse https://azure.microsoft.com/free/students
2. Entre com sua conta de **estudante** (email da faculdade). Ganha **$100**,
   **sem pedir cartão**.

### 2. Criar a VM
1. No portal https://portal.azure.com → **Create a resource → Virtual Machine**.
2. Preencha:
   - **Image:** Ubuntu Server 22.04 LTS
   - **Size:** B1s (o mais barato; o crédito cobre com folga)
   - **Authentication type:** SSH public key (ou Password, se preferir)
   - **Inbound ports:** marque **SSH (22)**
3. **Review + create**. Ao terminar, anote o **Public IP address**.

### 3. Abrir a porta do rastreador (5023)
Na VM → **Networking** → **Add inbound port rule**:
- Destination port ranges: `5023`
- Protocol: **TCP**
- Source: **Any** → **Add**

Siga para a seção **Instalar e testar** abaixo.

---

## Opção B — DigitalOcean (GitHub Student Pack)

1. Ative o pack em https://education.github.com/pack (precisa comprovar que é
   estudante — pode levar de minutos a alguns dias).
2. Ache a oferta da **DigitalOcean** ($200 de crédito) e crie a conta com o código.
3. **Create → Droplets**: Ubuntu 24.04, plano **Basic** mais barato, escolha uma
   região (ex.: NYC), adicione sua chave SSH. Anote o **IP público**.
4. Na DigitalOcean os droplets já nascem com as portas abertas (sem firewall na
   nuvem por padrão) — não precisa liberar nada além do que o `setup.sh` faz.

---

## Instalar e testar (vale para A e B)

No seu PC, na pasta do projeto, envie a pasta do servidor para a VM:
```bash
scp -i SUA_CHAVE -r tcp-server usuario@SEU_IP:~/
```
> Azure: o `usuario` é o que você definiu ao criar a VM. DigitalOcean: é `root`.

Entre na VM e rode o instalador:
```bash
ssh -i SUA_CHAVE usuario@SEU_IP
cd tcp-server
bash setup.sh 5023
```
O script instala Node + pm2, sobe o servidor 24h e mostra o IP público no fim.
Rode também o comando que o `pm2 startup` imprimir (pra voltar sozinho se a VM
reiniciar).

## Apontar o rastreador
Pelo painel/SMS da Hinova, no HE-214W (troque o IP):
```
APN,hinova.br,arqia,arqia#
SERVER,0,SEU_IP_PUBLICO,5023,0#
TIMER,10,60#
```

## Vincular o IMEI e ver funcionando
1. No app: **M2M → Rastrear → "Rastreador de hardware (IMEI)"** → digite o IMEI → Salvar.
2. Na VM, acompanhe: `pm2 logs trackwise-tcp` — deve aparecer `login IMEI ...` e
   `posição ...`, e o pino anda no mapa do app.
