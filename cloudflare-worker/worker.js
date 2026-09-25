/**
 * Trackwise — Worker de ingestão (Cloudflare).
 *
 * Recebe o webhook da plataforma do rastreador (HE-214W) e grava a posição no
 * Data Connect, casando pelo IMEI (deviceId). Substitui a Cloud Function quando
 * o projeto não está no plano Blaze.
 *
 *   HE-214W ─4G→ plataforma ─webhook(POST)→ [este Worker] ─→ Data Connect ─→ mapa
 *
 * Segurança: confere a chave secreta (env.INGEST_TOKEN) antes de gravar. A
 * escrita usa a operação PUBLIC "IngestByDevice" com a API key do Firebase
 * (chave pública do app). Ver nota em dataconnect/connector/mutations.gql.
 */

// Config pública do projeto (mesma que o app usa — pode ficar no código).
const DC_URL =
  'https://firebasedataconnect.googleapis.com/v1/projects/trackwise-49814/locations/southamerica-east1/services/trackwise/connectors/default:executeMutation';
const FIREBASE_API_KEY = 'AIzaSyD15hdLBKAxlnfG4hV2K5NpUBcH9w3xC5E';

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });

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
 * payload real (via `wrangler tail`), fixamos aqui o formato exato.
 */
function parsePayload(body) {
  let b = body;
  if (typeof b === 'string') {
    try { b = JSON.parse(b); } catch { /* segue string */ }
  }
  if (b == null || typeof b !== 'object') return null;

  const imei = deepFind(b, ['imei', 'deviceid', 'device_id', 'terminalid', 'terminal', 'serial', 'uniqueid', 'sn']);
  const lat = num(deepFind(b, ['lat', 'latitude', 'gpslat', 'lattitude']));
  const lng = num(deepFind(b, ['lng', 'lon', 'long', 'longitude', 'gpslng', 'gpslon']));
  const speed = num(deepFind(b, ['speed', 'spd', 'velocity', 'gpsspeed']));
  const rawAt = deepFind(b, ['time', 'timestamp', 'datetime', 'gpstime', 'devicetime', 'fixtime', 'servertime']);

  if (imei == null || lat == null || lng == null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  if (lat === 0 && lng === 0) return null;

  let at = new Date().toISOString();
  if (rawAt != null) {
    const d = new Date(typeof rawAt === 'number' && rawAt < 1e12 ? rawAt * 1000 : rawAt);
    if (!Number.isNaN(d.getTime())) at = d.toISOString();
  }
  return { imei: String(imei), lat, lng, speed: speed ?? null, at };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'GET') {
      return new Response('Trackwise ingest online (Cloudflare). Configure o webhook como POST + ?token=', { status: 200 });
    }
    if (request.method !== 'POST') return json({ error: 'use POST' }, 405);

    // Chave secreta do webhook.
    const token = url.searchParams.get('token') || request.headers.get('x-ingest-token');
    if (!env.INGEST_TOKEN || token !== env.INGEST_TOKEN) {
      return json({ error: 'unauthorized' }, 401);
    }

    // Lê o corpo (JSON ou texto).
    const ct = request.headers.get('content-type') || '';
    let body;
    if (ct.includes('application/json')) {
      try { body = await request.json(); } catch { body = await request.text(); }
    } else {
      body = await request.text();
    }

    // SNIFFER: aparece no `wrangler tail` — é como descobrimos o formato real.
    console.log('ingest.raw', JSON.stringify({ ct, query: Object.fromEntries(url.searchParams), body }));

    const p = parsePayload(body);
    if (!p) return json({ ok: true, parsed: false, note: 'payload logado para ajuste do parser' });

    // Grava no Data Connect.
    let matched = null;
    try {
      const res = await fetch(DC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': FIREBASE_API_KEY },
        body: JSON.stringify({
          operationName: 'IngestByDevice',
          variables: { imei: p.imei, lat: p.lat, lng: p.lng, speedKmh: p.speed, at: p.at },
        }),
      });
      const out = await res.json().catch(() => ({}));
      matched = (out && out.data && out.data.vehicle_updateMany) ?? null;
      console.log('ingest.written', JSON.stringify({ imei: p.imei, matched, status: res.status }));
      if (matched === 0) console.log('ingest.no-vehicle', p.imei, '(cadastre este IMEI no app)');
    } catch (e) {
      console.log('ingest.error', e && e.message);
    }
    return json({ ok: true, parsed: true, matched });
  },
};
