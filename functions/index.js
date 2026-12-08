/**
 * Endpoint de ingestão de posições — o webhook da plataforma de rastreamento
 * (HE-214W) chama esta função a cada nova posição.
 *
 * FLUXO: HE-214W ─4G→ plataforma ─webhook(POST)→ [esta função] → banco → mapa.
 *
 * ESTRATÉGIA DE ESQUELETO ("sniffer"): enquanto não temos a documentação do
 * formato, a função REGISTRA no log tudo que a plataforma enviar (headers +
 * corpo) e tenta um parse genérico. Assim descobrimos o formato exato olhando
 * o primeiro sinal real — depois é só travar o parser em `parsePayload`.
 *
 * Escreve no Data Connect com privilégio de admin (executeGraphql), casando a
 * posição ao veículo pelo IMEI (campo `deviceId`).
 */
const { onRequest } = require('firebase-functions/v2/https');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getDataConnect } = require('firebase-admin/data-connect');

initializeApp();

// IA (avaliação do motorista e assistente) — antes rodava na VPS.
exports.ai = require('./ai').ai;

// Senha provisória de membro da equipe (admin/gestor), sem depender de e-mail.
exports.memberPassword = require('./members').memberPassword;

// Serviço/where do Data Connect (mesmo do app).
const DC = { location: 'southamerica-east1', serviceId: 'trackwise' };

// Chave secreta do webhook (definida em functions/.env, NÃO versionada).
const INGEST_TOKEN = process.env.INGEST_TOKEN || '';

// Mutation admin: atualiza a última posição do veículo cujo deviceId == IMEI.
// Roda com privilégio de admin, então não passa pelo @auth do connector.
const UPDATE = `
mutation Ingest($imei: String!, $lat: Float!, $lng: Float!, $speed: Float, $at: Timestamp!) {
  vehicle_updateMany(
    where: { deviceId: { eq: $imei } }
    data: { lastLat: $lat, lastLng: $lng, lastSpeedKmh: $speed, lastSeenAt: $at }
  )
}`;

/** Procura, sem diferenciar maiúsculas, o primeiro valor cuja chave bate. */
function deepFind(obj, names, depth = 0) {
  if (obj == null || depth > 6) return undefined;
  if (Array.isArray(obj)) {
    for (const it of obj) {
      const v = deepFind(it, names, depth + 1);
      if (v !== undefined) return v;
    }
    return undefined;
  }
  if (typeof obj === 'object') {
    for (const [k, val] of Object.entries(obj)) {
      if (names.includes(String(k).toLowerCase()) && val !== null && typeof val !== 'object') return val;
    }
    for (const val of Object.values(obj)) {
      const v = deepFind(val, names, depth + 1);
      if (v !== undefined) return v;
    }
  }
  return undefined;
}

const num = (v) => {
  const n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : Number(v);
  return Number.isFinite(n) ? n : undefined;
};

/**
 * Parser GENÉRICO — cobre os nomes de campo mais comuns. Depois de ver o
 * payload real nos logs, fixamos aqui o formato exato da plataforma.
 * Devolve { imei, lat, lng, speed?, at } ou null se não achar o essencial.
 */
function parsePayload(body) {
  let b = body;
  if (typeof b === 'string') {
    try { b = JSON.parse(b); } catch { /* segue como string */ }
  }
  if (b == null || typeof b !== 'object') return null;

  const imei = deepFind(b, ['imei', 'deviceid', 'device_id', 'terminalid', 'terminal', 'serial', 'uniqueid', 'sn']);
  const lat = num(deepFind(b, ['lat', 'latitude', 'gpslat', 'lattitude']));
  const lng = num(deepFind(b, ['lng', 'lon', 'long', 'longitude', 'gpslng', 'gpslon']));
  const speed = num(deepFind(b, ['speed', 'spd', 'velocity', 'gpsspeed']));
  const rawAt = deepFind(b, ['time', 'timestamp', 'datetime', 'gpstime', 'devicetime', 'fixtime', 'servertime']);

  if (imei == null || lat == null || lng == null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  if (lat === 0 && lng === 0) return null; // posição inválida típica de fix perdido

  let at = new Date().toISOString();
  if (rawAt != null) {
    const d = new Date(typeof rawAt === 'number' && rawAt < 1e12 ? rawAt * 1000 : rawAt);
    if (!Number.isNaN(d.getTime())) at = d.toISOString();
  }

  return { imei: String(imei), lat, lng, speed: speed ?? null, at };
}

exports.ingestPosition = onRequest({ region: 'southamerica-east1', cors: false }, async (req, res) => {
  // Health check para você testar a URL no navegador.
  if (req.method === 'GET') {
    res.status(200).send('Trackwise ingest online. Configure o webhook com POST + ?token=');
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'use POST' });
    return;
  }

  // Autenticação: token na query (?token=) ou no header x-ingest-token.
  const token = req.query.token || req.get('x-ingest-token');
  if (!INGEST_TOKEN || token !== INGEST_TOKEN) {
    logger.warn('ingest.unauthorized', { from: req.ip, hasToken: !!token });
    res.status(401).json({ error: 'unauthorized' });
    return;
  }

  // SNIFFER: registra tudo para descobrirmos o formato real da plataforma.
  logger.info('ingest.raw', {
    contentType: req.get('content-type') || null,
    query: req.query,
    body: req.body,
  });

  const parsed = parsePayload(req.body);
  if (!parsed) {
    // Responde 200 mesmo sem parsear: já capturamos o formato no log acima.
    res.status(200).json({ ok: true, parsed: false, note: 'payload registrado no log para ajuste do parser' });
    return;
  }

  try {
    const r = await getDataConnect(DC).executeGraphql(UPDATE, {
      variables: { imei: parsed.imei, lat: parsed.lat, lng: parsed.lng, speed: parsed.speed, at: parsed.at },
    });
    const matched = (r.data && r.data.vehicle_updateMany) || 0;
    logger.info('ingest.written', { imei: parsed.imei, matched, lat: parsed.lat, lng: parsed.lng });
    if (matched === 0) {
      // IMEI ainda não vinculado a nenhum veículo — avisa para você cadastrar.
      logger.warn('ingest.no-vehicle', { imei: parsed.imei });
    }
    res.status(200).json({ ok: true, parsed: true, matched });
  } catch (e) {
    // 200 de propósito: evita a plataforma reenviar em loop; o erro fica no log.
    logger.error('ingest.dberror', { message: e && e.message });
    res.status(200).json({ ok: true, parsed: true, written: false });
  }
});
