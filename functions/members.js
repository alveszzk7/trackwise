/**
 * Senha provisória de membro da equipe.
 *
 * O app (cliente) não pode trocar a senha de OUTRA pessoa — só o servidor, com
 * o Admin SDK. Fluxo: admin/gestor toca em "Gerar senha provisória" na Equipe →
 * esta função confere quem pediu e devolve a senha UMA vez para ele repassar.
 *
 * Regras (mesmas da tela Equipe):
 *  - quem pede: membro ATIVO da empresa com cargo admin ou gestor, e-mail confirmado;
 *  - alvo: membro da MESMA empresa, diferente de quem pede;
 *  - gestor não mexe em administrador.
 * A senha nunca é gravada nem registrada em log; o registro de atividades guarda
 * só "senha provisória gerada para X".
 */
const { onRequest } = require('firebase-functions/v2/https');
const logger = require('firebase-functions/logger');
const { getAuth } = require('firebase-admin/auth');
const { getDataConnect } = require('firebase-admin/data-connect');
const { randomInt } = require('node:crypto');

const DC = { location: 'southamerica-east1', serviceId: 'trackwise' };
const MANAGERS = ['admin', 'gestor'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-fA-F-]{32,36}$/;
const UID_RE = /^[A-Za-z0-9_-]{1,128}$/;

const Q_PAIR = `query MemberPair($companyId: UUID!, $caller: String!, $target: String!) {
  caller: members(where: { companyId: { eq: $companyId }, email: { eq: $caller } }) { role active }
  target: members(where: { companyId: { eq: $companyId }, email: { eq: $target } }) { role active }
}`;
const mLog = (uid) => `mutation TempPwLog($companyId: UUID!, $email: String!, $target: String!) {
  auditLog_insert(data: { companyId: $companyId, actorEmail: $email, actorUid: ${JSON.stringify(uid)}, action: "member.temp_password", target: $target, source: "server" })
}`;

// Sem letras/números parecidos (0/O, 1/l/I) para ditar por telefone sem erro.
const LETTERS = 'abcdefghjkmnpqrstuvwxyz';
const UPPER = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const DIGITS = '23456789';

/** Senha provisória legível: "Tw" + 4 letras + 4 números, ex.: Twkmpr4827. */
function makeTempPassword() {
  let s = 'Tw';
  for (let i = 0; i < 4; i++) s += (i === 0 ? UPPER : LETTERS)[randomInt(i === 0 ? UPPER.length : LETTERS.length)];
  for (let i = 0; i < 4; i++) s += DIGITS[randomInt(DIGITS.length)];
  return s;
}

/** Decide se `caller` pode gerar senha para `target` (puro, testável). */
function canReset(callerRole, callerActive, targetRole) {
  if (!callerActive || !MANAGERS.includes(callerRole)) return 'Só administrador e gestor geram senha provisória.';
  if (!targetRole) return 'Essa pessoa não está na equipe desta empresa.';
  if (callerRole === 'gestor' && targetRole === 'admin') return 'Só o administrador gera senha para um administrador.';
  return null;
}

exports.memberPassword = onRequest(
  { region: 'southamerica-east1', maxInstances: 3, timeoutSeconds: 30, memory: '256MiB', cors: false },
  async (req, res) => {
    if (req.method !== 'POST') { res.status(405).json({ error: 'use POST' }); return; }
    const bearer = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    let user;
    try {
      user = await getAuth().verifyIdToken(bearer, true);
    } catch {
      res.status(401).json({ error: 'Não autenticado. Entre de novo no app.' });
      return;
    }
    if (!user.email || user.email_verified !== true) { res.status(401).json({ error: 'Confirme o seu e-mail.' }); return; }

    const body = req.body || {};
    const companyId = String(body.companyId || '');
    const target = String(body.email || '').trim().toLowerCase();
    const caller = user.email.toLowerCase();
    if (!UUID_RE.test(companyId) || !EMAIL_RE.test(target) || target.length > 254) {
      res.status(400).json({ error: 'Dados inválidos.' });
      return;
    }
    if (target === caller) { res.status(400).json({ error: 'Para trocar a sua própria senha, use "Esqueceu a senha?".' }); return; }

    try {
      const dc = getDataConnect(DC);
      const r = await dc.executeGraphql(Q_PAIR, { variables: { companyId, caller, target } });
      const c = (r.data && r.data.caller && r.data.caller[0]) || null;
      const t = (r.data && r.data.target && r.data.target[0]) || null;
      const denied = canReset(c && c.role, c && c.active, t && t.role);
      if (denied) { res.status(403).json({ error: denied }); return; }

      const password = makeTempPassword();
      const auth = getAuth();
      let created = false;
      try {
        const u = await auth.getUserByEmail(target);
        // E-mail fica confirmado: quem é da empresa entregou a senha pessoalmente.
        await auth.updateUser(u.uid, { password, emailVerified: true });
        await auth.revokeRefreshTokens(u.uid); // sai dos outros aparelhos
      } catch (e) {
        if (!e || e.code !== 'auth/user-not-found') throw e;
        await auth.createUser({ email: target, password, emailVerified: true });
        created = true;
      }

      try {
        const uid = UID_RE.test(user.uid) ? user.uid : 'desconhecido';
        await dc.executeGraphql(mLog(uid), { variables: { companyId, email: caller, target } });
      } catch (e) {
        logger.warn('member.log-failed', { message: e && e.message });
      }
      res.json({ password, created });
    } catch (e) {
      logger.error('member.temp_password', { message: e && e.message });
      res.status(500).json({ error: 'Não foi possível gerar a senha agora.' });
    }
  },
);

exports._test = { makeTempPassword, canReset };
