# Subir o servidor no Oracle Cloud "Always Free"

Guia direto pra colocar o servidor TCP do Trackwise numa VM grátis e permanente.

## 1. Criar a conta e a VM
1. Crie a conta em https://www.oracle.com/cloud/free/ (o cartão é só validação —
   escolha o tipo de conta **Always Free**; não cobra).
2. No painel: **Compute → Instances → Create Instance**.
3. **Image**: troque para **Canonical Ubuntu 22.04**.
4. **Shape**: deixe **VM.Standard.E2.1.Micro** (marcado como *Always Free*).
5. Em **Networking**, deixe criar uma VCN nova e **atribuir IP público**.
6. Baixe a **chave SSH privada** (botão "Save private key") — você vai usar pra entrar.
7. **Create**. Anote o **Public IP address** da instância.

## 2. Liberar a porta na rede (VCN)
1. Abra a instância → clique na **Subnet** → **Security List** (Default Security List).
2. **Add Ingress Rules**:
   - Source CIDR: `0.0.0.0/0`
   - IP Protocol: **TCP**
   - Destination Port Range: `5023`
3. Salve.

## 3. Enviar o código e instalar

**Jeito mais fácil — copiar do seu PC** (o repo é privado, então isso evita token).
No seu PC, na pasta do projeto, com a chave que você baixou:
```bash
scp -i CAMINHO_DA_CHAVE.key -r tcp-server ubuntu@SEU_IP_PUBLICO:~/
```
Depois entre na VM e rode o instalador:
```bash
ssh -i CAMINHO_DA_CHAVE.key ubuntu@SEU_IP_PUBLICO
cd tcp-server
bash setup.sh 5023
```

> Alternativa (git): `git clone` também funciona, mas como o repositório é
> privado o GitHub vai pedir usuário + um **token** (Settings → Developer
> settings → Personal access tokens).

O script instala tudo, sobe o servidor e imprime o **IP público** no final. Rode
também o comando que o `pm2 startup` mostrar (pra voltar sozinho se a VM reiniciar).

## 4. Apontar o rastreador
Pelo painel/SMS da Hinova, configure no HE-214W (troque o IP):
```
APN,hinova.br,arqia,arqia#
SERVER,0,SEU_IP_PUBLICO,5023,0#
TIMER,10,60#
```

## 5. Vincular o IMEI e testar
1. No app: **M2M → Rastrear → "Rastreador de hardware (IMEI)"** → digite o IMEI → Salvar.
2. Veja o servidor recebendo:
   ```bash
   pm2 logs trackwise-tcp
   ```
   Deve aparecer `login IMEI ...` e `posição ...`. Quando o IMEI estiver vinculado,
   o log mostra a gravação e o pino anda no mapa do app.

## Comandos úteis
```bash
pm2 status            # ver se está rodando
pm2 restart trackwise-tcp
pm2 logs trackwise-tcp --lines 100
```
