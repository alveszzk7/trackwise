/**
 * Endereço do servidor de IA: a Cloud Function `ai` do Firebase
 * (functions/ai.js), na mesma região do banco. Não depende mais da VPS.
 *
 * A chave do Gemini fica no Secret Manager do Firebase (GEMINI_API_KEY) — nunca
 * no app. O app só manda o ID token do usuário; a função confere login, cargo
 * e limite de uso antes de chamar o Gemini.
 *
 * Deixe vazio para desligar a IA no app (os botões somem e fica só a nota por regras).
 */
export const AI_BASE_URL: string = 'https://southamerica-east1-trackwise-49814.cloudfunctions.net/ai';

export const aiEnabled: boolean = AI_BASE_URL.trim().length > 0;
