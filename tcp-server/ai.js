'use strict';
/**
 * Endpoint HTTP de IA — gera a AVALIAÇÃO EM TEXTO e as dicas de coaching do
 * motorista a partir das métricas que o app calcula (a nota continua sendo
 * conta; a IA só descreve os números, não os inventa).
 *
 * Roda no mesmo processo do servidor TCP (porta separada, padrão 8080).
 *
 * Segurança:
 *  - a chave do Gemini fica AQUI no servidor (env GEMINI_API_KEY), nunca no app;
 *  - o app manda o ID token do Firebase do usuário logado; validamos pelo
 *    endpoint público do Firebase (accounts:lookup). Sem segredo no aplicativo.
 */
const http = require('http');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyD15hdLBKAxlnfG4hV2K5NpUBcH9w3xC5E';
// Opcional: só estes e-mails podem gerar IA (deixe vazio para qualquer usuário logado).
const ALLOWED = (process.env.AI_ALLOWED_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

const log = (...a) => console.log(new Date().toISOString(), '[ai]', ...a);

/** Valida o ID token do Firebase e devolve o e-mail (ou null). */
async function verifyIdToken(idToken) {
  if (!idToken) return null;
  try {
    const r = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) },
    );
    if (!r.ok) return null;
    const data = await r.json();
    const user = data.users && data.users[0];
    return user ? (user.email || '').toLowerCase() : null;
  } catch {
    return null;
  }
}

function buildPrompt(ev) {
  const fatores = (ev.factors || [])
    .map((f) => `- ${f.label}: ${f.available ? `${Math.round(f.score)}/100 (${f.detail})` : 'sem dados (' + f.detail + ')'}`)
    .join('\n');
  const flags = (ev.flags || []).length ? ev.flags.map((f) => `- ${f}`).join('\n') : '- (nenhum destaque)';
  return `Motorista: ${ev.driver}
Nota geral: ${ev.score}/100 (${ev.grade})
Viagens: ${ev.trips} · Km: ${Math.round(ev.km || 0)}

Fatores:
${fatores}

Destaques:
${flags}`;
}

const SYSTEM = `Você é um analista de frota. Escreva em português do Brasil, de forma objetiva e profissional, para um GESTOR DE FROTA.
Baseie-se EXCLUSIVAMENTE nos números fornecidos — não invente dados nem números que não estão ali.
Quando um fator estiver "sem dados", não avalie esse ponto; no máximo diga que ainda falta a telemetria.
Devolva um "resumo" (2 a 3 frases) e 2 a 4 "dicas" curtas e acionáveis de coaching.`;

async function callGemini(prompt) {
  // Chave no header (x-goog-api-key): jeito recomendado e compatível com o
  // formato antigo (AIza...) e o novo (AQ...).
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object',
        properties: {
          resumo: { type: 'string' },
          dicas: { type: 'array', items: { type: 'string' } },
        },
        required: ['resumo', 'dicas'],
      },
    },
  };
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`gemini ${r.status}: ${await r.text()}`);
  const data = await r.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  const parsed = JSON.parse(text);
  return { resumo: String(parsed.resumo || ''), dicas: Array.isArray(parsed.dicas) ? parsed.dicas.map(String) : [] };
}

function send(res, status, obj) {
  const payload = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  });
  res.end(payload);
}

function readJson(req) {
  return new Promise((resolve) => {
    let b = '';
    req.on('data', (c) => { b += c; if (b.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch { resolve(null); } });
  });
}

function startAiServer(port) {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') return send(res, 204, {});
    if (req.method === 'GET') return send(res, 200, { ok: true, ai: !!GEMINI_API_KEY, model: GEMINI_MODEL });
    if (req.method !== 'POST' || !req.url.startsWith('/ai/driver')) return send(res, 404, { error: 'not found' });

    if (!GEMINI_API_KEY) return send(res, 503, { error: 'IA não configurada (defina GEMINI_API_KEY)' });

    const body = await readJson(req);
    if (!body || !body.evaluation) return send(res, 400, { error: 'envie { idToken, evaluation }' });

    const email = await verifyIdToken(body.idToken);
    if (!email) return send(res, 401, { error: 'não autenticado' });
    if (ALLOWED.length && !ALLOWED.includes(email)) return send(res, 403, { error: 'sem permissão' });

    try {
      const out = await callGemini(buildPrompt(body.evaluation));
      log('gerado para', body.evaluation.driver, 'por', email);
      send(res, 200, out);
    } catch (e) {
      log('erro gemini:', e && e.message);
      send(res, 502, { error: 'falha ao gerar avaliação' });
    }
  });
  server.listen(port, () => log(`IA (Gemini ${GEMINI_MODEL}) escutando na porta ${port}${GEMINI_API_KEY ? '' : ' — SEM chave ainda'}`));
  return server;
}

module.exports = { startAiServer, buildPrompt, verifyIdToken };
