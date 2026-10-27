'use strict';
/**
 * Endpoints HTTP de IA (porta separada, padrão 8080, mesmo processo do TCP):
 *
 *   POST /ai/driver     avaliação em texto + dicas de coaching de um motorista,
 *                       a partir das métricas do app (a nota segue por regras;
 *                       a IA só descreve os números, não os inventa).
 *   POST /ai/assistant  assistente do dia a dia para o motorista (jornada,
 *                       descanso, checklist, economia de diesel, documentos).
 *
 * Provedor: Grok (xAI) ou Gemini (Google). Escolha com AI_PROVIDER; se não
 * definir, usa Grok quando XAI_API_KEY existir, senão Gemini.
 *
 * Segurança:
 *  - as chaves ficam AQUI no servidor (.env), nunca no app;
 *  - o app manda o ID token do Firebase do usuário logado; validamos pelo
 *    endpoint público do Firebase (accounts:lookup) antes de gastar a IA.
 */
const http = require('http');

const XAI_API_KEY = process.env.XAI_API_KEY || '';
const GROK_MODEL = process.env.GROK_MODEL || 'grok-4.20-0309-non-reasoning';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const PROVIDER = (process.env.AI_PROVIDER || (XAI_API_KEY ? 'grok' : 'gemini')).toLowerCase();
const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyD15hdLBKAxlnfG4hV2K5NpUBcH9w3xC5E';
// Opcional: só estes e-mails podem usar a IA (vazio = qualquer usuário logado).
const ALLOWED = (process.env.AI_ALLOWED_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

const log = (...a) => console.log(new Date().toISOString(), '[ai]', ...a);
const configured = () => (PROVIDER === 'grok' ? !!XAI_API_KEY : !!GEMINI_API_KEY);
const modelName = () => (PROVIDER === 'grok' ? GROK_MODEL : GEMINI_MODEL);

const DC_PROJECT = process.env.FIREBASE_PROJECT_ID || 'trackwise-49814';
const DC_CONNECTOR = `projects/${DC_PROJECT}/locations/southamerica-east1/services/trackwise/connectors/default`;

/** Valida o ID token do Firebase e devolve o e-mail — só se o e-mail estiver verificado. */
async function verifyIdToken(idToken) {
  if (typeof idToken !== 'string' || !idToken || idToken.length > 4096) return null;
  try {
    const r = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) },
    );
    if (!r.ok) return null;
    const data = await r.json();
    const user = data.users && data.users[0];
    if (!user || !user.email || user.emailVerified !== true || user.disabled) return null;
    return user.email.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Cargos ATIVOS do usuário, perguntando ao próprio Data Connect com o token dele
 * (mesma regra do app: ter login no Firebase não basta, precisa ser membro ativo).
 */
async function activeRoles(idToken) {
  try {
    const r = await fetch(
      `https://firebasedataconnect.googleapis.com/v1/${DC_CONNECTOR}:executeQuery?key=${FIREBASE_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Firebase-Auth-Token': idToken },
        body: JSON.stringify({ name: DC_CONNECTOR, operationName: 'MyMemberships', variables: {} }),
      },
    );
    if (!r.ok) return [];
    const data = await r.json();
    return ((data.data && data.data.members) || []).filter((m) => m.active).map((m) => m.role);
  } catch {
    return [];
  }
}

// Limite de uso por pessoa (janela deslizante em memória): protege a conta da IA
// contra abuso ou um app em loop. Ajuste por AI_RATE_LIMIT (pedidos / 10 min).
const RATE_LIMIT = Number(process.env.AI_RATE_LIMIT) || 30;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map();
function rateLimited(email) {
  const now = Date.now();
  const list = (hits.get(email) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_LIMIT) { hits.set(email, list); return true; }
  list.push(now);
  hits.set(email, list);
  return false;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) if (!v.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(k);
}, RATE_WINDOW_MS).unref();

/**
 * Chama o provedor escolhido. `messages` = [{ role: 'user'|'assistant', content }].
 * Com `json: true`, pede a resposta como objeto JSON.
 */
async function callLLM(system, messages, { json = false, maxTokens = 700 } = {}) {
  if (PROVIDER === 'grok') {
    // API do xAI é compatível com o formato de chat da OpenAI.
    const r = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${XAI_API_KEY}` },
      body: JSON.stringify({
        model: GROK_MODEL,
        temperature: 0.4,
        max_tokens: maxTokens,
        messages: [{ role: 'system', content: system }, ...messages],
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });
    if (!r.ok) throw new Error(`grok ${r.status}: ${await r.text()}`);
    const data = await r.json();
    return data.choices?.[0]?.message?.content || '';
  }

  // Gemini: chave no header (aceita o formato antigo AIza... e o novo AQ...).
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { temperature: 0.4, maxOutputTokens: maxTokens, ...(json ? { responseMimeType: 'application/json' } : {}) },
    }),
  });
  if (!r.ok) throw new Error(`gemini ${r.status}: ${await r.text()}`);
  const data = await r.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// ---- /ai/driver: avaliação do motorista -------------------------------------

function buildDriverPrompt(ev) {
  const s = (v, n = 120) => String(v == null ? '' : v).slice(0, n);
  ev = { ...ev, driver: s(ev.driver, 80), grade: s(ev.grade, 20) };
  const fatores = (Array.isArray(ev.factors) ? ev.factors.slice(0, 12) : [])
    .map((f) => ({ ...f, label: s(f && f.label, 60), detail: s(f && f.detail) }))
    .map((f) => `- ${f.label}: ${f.available ? `${Math.round(f.score)}/100 (${f.detail})` : 'sem dados (' + f.detail + ')'}`)
    .join('\n');
  const flagList = Array.isArray(ev.flags) ? ev.flags.slice(0, 10).map((f) => s(f)) : [];
  const flags = flagList.length ? flagList.map((f) => `- ${f}`).join('\n') : '- (nenhum destaque)';
  return `Motorista: ${ev.driver}
Nota geral: ${ev.score}/100 (${ev.grade})
Viagens: ${ev.trips} · Km: ${Math.round(ev.km || 0)}

Fatores:
${fatores}

Destaques:
${flags}

Responda SOMENTE com um JSON no formato {"resumo": "...", "dicas": ["...", "..."]}.`;
}

const DRIVER_SYSTEM = `Você é um analista de frota. Escreva em português do Brasil, de forma objetiva e profissional, para um GESTOR DE FROTA.
Baseie-se EXCLUSIVAMENTE nos números fornecidos — não invente dados nem números que não estão ali.
Quando um fator estiver "sem dados", não avalie esse ponto; no máximo diga que ainda falta a telemetria.
Devolva um "resumo" (2 a 3 frases) e 2 a 4 "dicas" curtas e acionáveis de coaching.`;

function parseJson(text) {
  const m = String(text).match(/\{[\s\S]*\}/);
  return JSON.parse(m ? m[0] : text);
}

// ---- /ai/assistant: ajuda do dia a dia para o motorista ----------------------

const ASSISTANT_SYSTEM = `Você é o assistente do Trackwise para motoristas de caminhão no Brasil.
Responda em português simples, curto e prático (no máximo 6 frases ou uma lista curta), como um colega experiente de estrada.
Ajude com: jornada e descanso do motorista (Lei 13.103/2015), checklist do veículo antes de sair, direção econômica e consumo de diesel,
documentos obrigatórios (CNH, CRLV, ANTT/RNTRC, MOPP, exame toxicológico), carga e descarga, segurança e o que fazer em pane ou acidente.
Regras:
- Você NÃO tem dados em tempo real (trânsito, clima, preço do diesel, bloqueios). Diga isso e oriente onde consultar, sem inventar.
- Em leis e prazos, dê a regra geral e recomende confirmar com a empresa ou o órgão responsável.
- Em emergência com risco à vida, mande ligar 193 (bombeiros), 192 (SAMU) ou 191 (PRF) antes de qualquer outra coisa.
- Nunca incentive descumprir descanso, excesso de velocidade ou dirigir cansado.`;

/** Mantém só as últimas mensagens e limita o tamanho (controla custo e abuso). */
function sanitizeMessages(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
}

// ---- servidor -----------------------------------------------------------------

function send(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  });
  res.end(JSON.stringify(obj));
}

function readJson(req) {
  return new Promise((resolve) => {
    let b = '';
    req.on('data', (c) => { b += c; if (b.length > 64 * 1024) { req.destroy(); resolve(null); } });
    req.on('error', () => resolve(null));
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch { resolve(null); } });
  });
}

async function authorize(body, allowedRoles) {
  const idToken = body && body.idToken;
  const email = await verifyIdToken(idToken);
  if (!email) return { error: [401, 'não autenticado'] };
  if (ALLOWED.length && !ALLOWED.includes(email)) return { error: [403, 'sem permissão'] };
  const roles = await activeRoles(idToken);
  if (!roles.some((r) => allowedRoles.includes(r))) return { error: [403, 'sem permissão'] };
  if (rateLimited(email)) return { error: [429, 'muitos pedidos — tente em alguns minutos'] };
  return { email };
}

// Quem usa cada rota (espelha a matriz do app: avaliação = admin e gestor).
const ROUTE_ROLES = {
  '/ai/driver': ['admin', 'gestor'],
  '/ai/assistant': ['admin', 'gestor', 'financeiro', 'operador'],
};

function startAiServer(port) {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') return send(res, 204, {});
    if (req.method === 'GET') return send(res, 200, { ok: true, ai: configured(), provider: PROVIDER, model: modelName() });
    if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
    if (!configured()) return send(res, 503, { error: `IA não configurada (defina ${PROVIDER === 'grok' ? 'XAI_API_KEY' : 'GEMINI_API_KEY'})` });

    const route = Object.keys(ROUTE_ROLES).find((p) => req.url === p || req.url.startsWith(p + '?'));
    if (!route) return send(res, 404, { error: 'not found' });

    const body = await readJson(req);
    if (!body) return send(res, 400, { error: 'JSON inválido' });
    const auth = await authorize(body, ROUTE_ROLES[route]);
    if (auth.error) return send(res, auth.error[0], { error: auth.error[1] });

    try {
      if (route === '/ai/driver') {
        if (!body.evaluation || typeof body.evaluation !== 'object') return send(res, 400, { error: 'envie { idToken, evaluation }' });
        const text = await callLLM(DRIVER_SYSTEM, [{ role: 'user', content: buildDriverPrompt(body.evaluation) }], { json: true });
        const parsed = parseJson(text);
        log('avaliação gerada para', body.evaluation.driver, 'por', auth.email);
        return send(res, 200, {
          resumo: String(parsed.resumo || ''),
          dicas: Array.isArray(parsed.dicas) ? parsed.dicas.map(String) : [],
        });
      }

      if (route === '/ai/assistant') {
        const messages = sanitizeMessages(body.messages);
        if (!messages.length || messages[messages.length - 1].role !== 'user') {
          return send(res, 400, { error: 'envie { idToken, messages: [{ role: "user", content }] }' });
        }
        const reply = await callLLM(ASSISTANT_SYSTEM, messages, { maxTokens: 500 });
        log('assistente respondeu', auth.email);
        return send(res, 200, { reply: String(reply).trim() });
      }

      return send(res, 404, { error: 'not found' });
    } catch (e) {
      log(`erro ${PROVIDER}:`, e && e.message);
      return send(res, 502, { error: 'falha ao gerar resposta' });
    }
  });
  server.listen(port, () => log(`IA (${PROVIDER} · ${modelName()}) escutando na porta ${port}${configured() ? '' : ' — SEM chave ainda'}`));
  return server;
}

module.exports = { startAiServer, buildDriverPrompt, sanitizeMessages, verifyIdToken };
