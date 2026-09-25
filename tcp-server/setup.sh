#!/usr/bin/env bash
# Instala e sobe o servidor TCP do Trackwise numa VM Ubuntu (ex.: Oracle Always Free).
# Uso:  bash setup.sh [PORTA]   (porta padrão: 5023)
set -e
PORT="${1:-5023}"
AI_PORT="${2:-8080}"

echo ">> Instalando Node 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

echo ">> Instalando pm2 (mantém o servidor sempre ligado)..."
sudo npm i -g pm2

echo ">> Liberando as portas $PORT (rastreador) e $AI_PORT (IA) no firewall do sistema..."
sudo iptables -I INPUT 5 -p tcp --dport "$PORT" -j ACCEPT || true
sudo iptables -I INPUT 5 -p tcp --dport "$AI_PORT" -j ACCEPT || true
if ! command -v netfilter-persistent >/dev/null 2>&1; then
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y iptables-persistent || true
fi
sudo netfilter-persistent save || true

echo ">> Subindo o servidor na porta $PORT..."
cd "$(dirname "$0")"
PORT="$PORT" pm2 start server.js --name trackwise-tcp --update-env
pm2 save

echo
echo ">> Para o servidor voltar sozinho após reiniciar a VM, rode o comando que o pm2 imprimir:"
pm2 startup | tail -1
echo
echo ">> IP público desta VM (use no comando SERVER do rastreador):"
curl -s ifconfig.me || true
echo
echo ">> Pronto! Porta TCP (rastreador): $PORT | Porta HTTP (IA): $AI_PORT"
echo ">> IMPORTANTE: libere as MESMAS portas também no firewall da nuvem (Security List / regras de rede do provedor)."
echo ">> A IA (Gemini) já está engatilhada, mas DESLIGADA até você definir a chave."
echo "   Para ligar depois, siga o tcp-server/IA-GEMINI.md (chave grátis + como reiniciar)."
