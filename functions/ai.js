'use strict';
/**
 * IA do Trackwise nas Cloud Functions (substitui o tcp-server/ai.js da VPS).
 *
 *   POST /ai/driver     avaliação em texto + dicas de coaching de um motorista
 *                       (a nota continua por regras; a IA só descreve os números)
 *   POST /ai/assistant  assistente do dia a dia para o motorista
 *
 * Corpo igual ao da versão anterior: { idToken, evaluation } / { idToken, messages }.
 *
 * Segurança:
 *  - chave do Gemini no Secret Manager (GEMINI_API_KEY), nunca no app nem no git;
 *  - login verificado com o Admin SDK (e-mail confirmado, conta ativa, token não revogado);
 *  - cargo vem do banco: precisa ser membro ATIVO (avaliação: só admin e gestor);
 *  - limite de pedidos por pessoa contado no próprio banco (vale para todas as
 *    instâncias) e cada uso fica no Registro de atividades;
 *  - no máximo 3 instâncias simultâneas (teto de custo).
 */
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const { getAuth } = require('firebase-admin/auth');
const { getDataConnect } = require('firebase-admin/data-connect');

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');
const GROK_API_KEY = defineSecret('GROK_API_KEY');
// Modelos estáveis. Trocar sem mexer no código: adicione em functions/.env e publique.
const GEMINI_MODEL = defineString('GEMINI_MODEL', { default: 'gemini-3.8-flash' });
const GROK_MODEL = defineString('GROK_MODEL', { default: 'grok-4.3' });

const DC = { location: 'southamerica-east1', serviceId: 'trackwise' };
const RATE_LIMIT = 30; // pedidos por pessoa
const RATE_WINDOW_MS = 10 * 60 * 1000; // a cada 10 minutos
const MAX_BODY = 64 * 1024;
const MAX_VOICE_BODY = 1024 * 1024; // 1 MB para áudio

// Quem usa cada rota (espelha a matriz do app: avaliação = admin e gestor).
const ROUTE_ROLES = {
  '/ai/driver': ['admin', 'gestor'],
  '/ai/assistant': ['admin', 'gestor', 'financeiro', 'operador'],
  '/ai/voice': ['admin', 'gestor', 'financeiro', 'operador'],
};

// ---- textos para a IA ---------------------------------------------------------

const DRIVER_SYSTEM = `Você é um analista de frota. Escreva em português do Brasil, de forma objetiva e profissional, para um GESTOR DE FROTA.
Refira-se à pessoa como "o motorista" (o nome não é enviado).
Baseie-se EXCLUSIVAMENTE nos números fornecidos — não invente dados nem números que não estão ali.
Quando um fator estiver "sem dados", não avalie esse ponto; no máximo diga que ainda falta a telemetria.
Devolva um "resumo" (2 a 3 frases) e 2 a 4 "dicas" curtas e acionáveis de coaching.`;

const ASSISTANT_SYSTEM = `Você é o assistente do Trackwise para motoristas de caminhão no Brasil.
Responda em português simples, curto e prático (no máximo 6 frases ou uma lista curta), como um colega experiente de estrada.
Ajude com: jornada e descanso do motorista (Lei 13.103/2015), checklist do veículo antes de sair, direção econômica e consumo de diesel,
documentos obrigatórios (CNH, CRLV, ANTT/RNTRC, MOPP, exame toxicológico), carga e descarga, segurança e o que fazer em pane ou acidente.
Regras:
- Você NÃO tem dados em tempo real (trânsito, clima, preço do diesel, bloqueios). Diga isso e oriente onde consultar, sem inventar.
- Em leis e prazos, dê a regra geral e recomende confirmar com a empresa ou o órgão responsável.
- Em emergência com risco à vida, mande ligar 193 (bombeiros), 192 (SAMU) ou 191 (PRF) antes de qualquer outra coisa.
- Nunca incentive descumprir descanso, excesso de velocidade ou dirigir cansado.`;

function buildDriverPrompt(ev) {
  const s = (v, n = 120) => String(v == null ? '' : v).slice(0, n);
  const fatores = (Array.isArray(ev.factors) ? ev.factors.slice(0, 12) : [])
    .map((f) => `- ${s(f && f.label, 60)}: ${f && f.available ? `${Math.round(Number(f.score) || 0)}/100 (${s(f.detail)})` : `sem dados (${s(f && f.detail)})`}`)
    .join('\n');
  const flagList = Array.isArray(ev.flags) ? ev.flags.slice(0, 10).map((f) => s(f)) : [];
  // Sem o nome do motorista (LGPD art. 6º, III — minimização): a IA só precisa dos números.
  return `Motorista avaliado (nome omitido)
Nota geral: ${Math.round(Number(ev.score) || 0)}/100 (${s(ev.grade, 20)})${ev.provisional ? ' — nota em formação (menos de 5 viagens)' : ''}
Viagens: ${Number(ev.trips) || 0} · Km: ${Math.round(Number(ev.km) || 0)}

Fatores:
${fatores || '- (sem fatores)'}

Destaques:
${flagList.length ? flagList.map((f) => `- ${f}`).join('\n') : '- (nenhum destaque)'}

Responda SOMENTE com um JSON no formato {"resumo": "...", "dicas": ["...", "..."]}.`;
}

/** Só as últimas 10 mensagens, até 1.500 caracteres cada (custo e abuso). */
function sanitizeMessages(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
}

function parseJson(text) {
  const m = String(text).match(/\{[\s\S]*\}/);
  return JSON.parse(m ? m[0] : text);
}

// ---- Gemini ---------------------------------------------------------------------

async function callGemini(system, messages, { json = false, maxTokens = 2048 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL.value()}:generateContent`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY.value() },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: maxTokens, ...(json ? { responseMimeType: 'application/json' } : {}) },
      }),
    });
    if (!r.ok) throw new Error(`gemini ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const data = await r.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    return parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiVoice(system, audioBase64, mimeType, textHistory) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30_000);
  try {
    const contents = [];
    for (const m of textHistory) {
      contents.push({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] });
    }
    contents.push({
      role: 'user',
      parts: [
        { inlineData: { mimeType, data: audioBase64 } },
        { text: 'Responda a mensagem de voz acima.' },
      ],
    });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL.value()}:generateContent`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY.value() },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { maxOutputTokens: 1500 },
      }),
    });
    if (!r.ok) throw new Error(`gemini ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const data = await r.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    return parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
  } finally {
    clearTimeout(timer);
  }
}

// ---- Grok (API compatível com OpenAI) ------------------------------------------

async function callGrok(system, messages, { json = false, maxTokens = 2048 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const r = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROK_API_KEY.value()}` },
      body: JSON.stringify({
        model: GROK_MODEL.value(),
        messages: [{ role: 'system', content: system }, ...messages],
        max_tokens: maxTokens,
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });
    if (!r.ok) throw new Error(`grok ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const data = await r.json();
    return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
  } finally {
    clearTimeout(timer);
  }
}

// Seleciona o provider. Grok não suporta áudio inline, então voz sempre usa Gemini.
async function callAI(system, messages, opts = {}) {
  if (opts.provider === 'grok' && GROK_API_KEY.value()) {
    return callGrok(system, messages, opts);
  }
  return callGemini(system, messages, opts);
}

// ---- autorização e limite (no banco) -------------------------------------------

const Q_ROLES = `query AiRoles($email: String!) {
  members(where: { email: { eq: $email }, active: { eq: true } }) { role company { id } }
}`;
const Q_RECENT = `query AiRecent($email: String!, $since: Timestamp!, $limit: Int!) {
  auditLogs(where: { actorEmail: { eq: $email }, action: { in: ["ai.driver", "ai.assistant", "ai.voice"] }, at: { ge: $since } }, limit: $limit) { id }
}`;
// actorUid tem @default(auth.uid) no schema; no modo admin não há auth, e o
// Data Connect não aceita esse campo por variável — então o uid entra como
// literal, só depois de validado (formato de uid do Firebase: letras, números, - e _).
const UID_RE = /^[A-Za-z0-9_-]{1,128}$/;
const mLog = (uid) => `mutation AiLog($companyId: UUID!, $email: String!, $action: String!, $target: String) {
  auditLog_insert(data: { companyId: $companyId, actorEmail: $email, actorUid: ${JSON.stringify(uid)}, action: $action, target: $target, source: "server" })
}`;

async function authorize(idToken, route) {
  if (typeof idToken !== 'string' || !idToken || idToken.length > 4096) return { error: [401, 'não autenticado'] };
  let user;
  try {
    user = await getAuth().verifyIdToken(idToken, true); // true = recusa token revogado
  } catch {
    return { error: [401, 'não autenticado'] };
  }
  if (!user.email || user.email_verified !== true) return { error: [401, 'confirme o e-mail'] };
  const email = user.email.toLowerCase();

  const dc = getDataConnect(DC);
  const roles = await dc.executeGraphql(Q_ROLES, { variables: { email } });
  const members = (roles.data && roles.data.members) || [];
  const member = members.find((m) => ROUTE_ROLES[route].includes(m.role));
  if (!member) return { error: [403, 'sem permissão'] };

  const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
  const recent = await dc.executeGraphql(Q_RECENT, { variables: { email, since, limit: RATE_LIMIT } });
  if (((recent.data && recent.data.auditLogs) || []).length >= RATE_LIMIT) return { error: [429, 'muitos pedidos — tente em alguns minutos'] };

  return { email, uid: user.uid, companyId: member.company.id, dc };
}

async function logUse(auth, action, target) {
  try {
    const uid = UID_RE.test(auth.uid) ? auth.uid : 'desconhecido';
    await auth.dc.executeGraphql(mLog(uid), { variables: { companyId: auth.companyId, email: auth.email, action, target: String(target || '').slice(0, 200) } });
  } catch (e) {
    logger.warn('ai.log-failed', { message: e && e.message });
  }
}

// ---- função HTTP ----------------------------------------------------------------

exports.ai = onRequest(
  { region: 'southamerica-east1', secrets: [GEMINI_API_KEY, GROK_API_KEY], maxInstances: 3, timeoutSeconds: 60, memory: '256MiB', cors: false },
  async (req, res) => {
    if (req.method === 'GET') { res.status(200).json({ ok: true, gemini: GEMINI_MODEL.value(), grok: GROK_MODEL.value() }); return; }
    if (req.method !== 'POST') { res.status(405).json({ error: 'use POST' }); return; }

    const route = Object.keys(ROUTE_ROLES).find((p) => req.path === p);
    if (!route) { res.status(404).json({ error: 'not found' }); return; }
    const maxBody = route === '/ai/voice' ? MAX_VOICE_BODY : MAX_BODY;
    if (Number(req.get('content-length') || 0) > maxBody) { res.status(413).json({ error: 'pedido grande demais' }); return; }

    const body = req.body && typeof req.body === 'object' ? req.body : null;
    if (!body) { res.status(400).json({ error: 'JSON inválido' }); return; }

    let auth;
    try {
      auth = await authorize(body.idToken, route);
    } catch (e) {
      logger.error('ai.auth-error', { message: e && e.message });
      res.status(503).json({ error: 'tente de novo' });
      return;
    }
    if (auth.error) { res.status(auth.error[0]).json({ error: auth.error[1] }); return; }

    const provider = body.provider === 'grok' ? 'grok' : 'gemini';

    try {
      if (route === '/ai/driver') {
        if (!body.evaluation || typeof body.evaluation !== 'object') { res.status(400).json({ error: 'envie { idToken, evaluation }' }); return; }
        const parsed = parseJson(await callAI(DRIVER_SYSTEM, [{ role: 'user', content: buildDriverPrompt(body.evaluation) }], { json: true, provider }));
        await logUse(auth, 'ai.driver', body.evaluation.driver);
        res.status(200).json({
          resumo: String(parsed.resumo || ''),
          dicas: Array.isArray(parsed.dicas) ? parsed.dicas.slice(0, 6).map(String) : [],
          provider,
        });
        return;
      }

      if (route === '/ai/voice') {
        if (typeof body.audio !== 'string' || !body.audio) { res.status(400).json({ error: 'envie { idToken, audio, mimeType }' }); return; }
        const mime = typeof body.mimeType === 'string' ? body.mimeType : 'audio/mp4';
        const ALLOWED_MIME = ['audio/mp4', 'audio/m4a', 'audio/aac', 'audio/wav', 'audio/webm', 'audio/mpeg', 'audio/ogg'];
        if (!ALLOWED_MIME.includes(mime)) { res.status(400).json({ error: 'formato de audio nao suportado' }); return; }
        const history = sanitizeMessages(body.history || []);
        // Voz sempre usa Gemini (Grok não suporta áudio inline)
        const reply = await callGeminiVoice(ASSISTANT_SYSTEM, body.audio, mime, history);
        await logUse(auth, 'ai.voice', '(audio)');
        res.status(200).json({ reply, provider: 'gemini' });
        return;
      }

      const messages = sanitizeMessages(body.messages);
      if (!messages.length || messages[messages.length - 1].role !== 'user') {
        res.status(400).json({ error: 'envie { idToken, messages: [{ role: "user", content }] }' });
        return;
      }
      const reply = await callAI(ASSISTANT_SYSTEM, messages, { maxTokens: 1500, provider });
      await logUse(auth, 'ai.assistant', messages[messages.length - 1].content.slice(0, 80));
      res.status(200).json({ reply, provider });
    } catch (e) {
      logger.error('ai.gemini-error', { message: e && e.message, route });
      res.status(502).json({ error: 'falha ao gerar resposta' });
    }
  },
);

// Exportados para os testes (node --test).
exports._test = { buildDriverPrompt, sanitizeMessages, parseJson, ROUTE_ROLES, mLog, UID_RE, Q_ROLES, Q_RECENT, callGeminiVoice, callGrok, callAI };
