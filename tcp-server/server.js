'use strict';
/**
 * Servidor TCP de rastreamento do Trackwise (protocolo GT06 / Hinova HE).
 *
 * O HE-214W é apontado para cá com o comando:
 *   SERVER,0,<IP_DO_SERVIDOR>,<PORTA>,0#
 *
 * Fluxo por conexão:
 *   1. aparelho envia LOGIN (0x01) com o IMEI -> guardamos e respondemos o ack
 *   2. envia POSIÇÃO (0x12/0x22/0xA2) -> gravamos no banco (IngestByDevice)
 *   3. envia HEARTBEAT (0x13) -> respondemos o ack para manter a conexão viva
 *
 * A gravação no banco usa a MESMA operação pública já testada (IngestByDevice),
 * então não precisa de segredo de servidor — só a API key pública do Firebase.
 */
const net = require('net');
const { parse, buildResponse } = require('./gt06');
const { startAiServer } = require('./ai');

const PORT = Number(process.env.PORT) || 5023;
const AI_PORT = Number(process.env.AI_PORT) || 8080;
const DC_URL =
  'https://firebasedataconnect.googleapis.com/v1/projects/trackwise-49814/locations/southamerica-east1/services/trackwise/connectors/default:executeMutation';
const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyD15hdLBKAxlnfG4hV2K5NpUBcH9w3xC5E';

const log = (...a) => console.log(new Date().toISOString(), ...a);

/** Grava a posição no Data Connect casando pelo IMEI (deviceId). */
async function writePosition(imei, lat, lng, speedKmh, at) {
  try {
    const res = await fetch(DC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': FIREBASE_API_KEY },
      body: JSON.stringify({
        operationName: 'IngestByDevice',
        variables: { imei, lat, lng, speedKmh: speedKmh ?? null, at },
      }),
    });
    const out = await res.json().catch(() => ({}));
    const matched = out && out.data && out.data.vehicle_updateMany;
    if (matched === 0) log('IMEI sem veículo vinculado:', imei, '(cadastre no app)');
    return matched;
  } catch (e) {
    log('erro ao gravar no banco:', e && e.message);
    return null;
  }
}

const server = net.createServer((socket) => {
  const peer = `${socket.remoteAddress}:${socket.remotePort}`;
  let buffer = Buffer.alloc(0);
  socket.imei = null;
  log('conexão de', peer);

  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    const { messages, rest } = parse(buffer);
    buffer = rest;

    for (const m of messages) {
      if (m.type === 'login') {
        socket.imei = m.imei;
        socket.write(buildResponse(m.protocol, m.serial)); // ack obrigatório
        log('login IMEI', m.imei, 'de', peer);
      } else if (m.type === 'heartbeat') {
        socket.write(buildResponse(m.protocol, m.serial)); // mantém a conexão
      } else if (m.type === 'position') {
        // ignora fix inválido ou coordenada 0,0 (sem GPS ainda)
        if (!m.valid || (m.lat === 0 && m.lng === 0)) continue;
        if (!socket.imei) { log('posição sem login ainda, de', peer); continue; }
        log('posição', socket.imei, m.lat.toFixed(5), m.lng.toFixed(5), `${m.speed}km/h`);
        writePosition(socket.imei, m.lat, m.lng, m.speed, m.at);
      }
    }

    // trava de segurança: não deixa o buffer crescer sem limite se vier lixo
    if (buffer.length > 4096) buffer = Buffer.alloc(0);
  });

  socket.on('error', (e) => log('socket erro', peer, e && e.message));
  socket.on('close', () => log('fechou', peer, socket.imei ? `(IMEI ${socket.imei})` : ''));
});

server.listen(PORT, () => log(`Trackwise TCP (GT06) escutando na porta ${PORT}`));

// Endpoint HTTP de IA (avaliação por texto/Gemini) no mesmo processo.
startAiServer(AI_PORT);
