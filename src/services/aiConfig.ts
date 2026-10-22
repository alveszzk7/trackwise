/**
 * Endereço público do servidor de IA (o VPS que roda o tcp-server/ai.js).
 *
 * Enquanto estiver vazio, a avaliação por IA fica DESLIGADA no app (o botão
 * nem aparece) e só a nota por regras é mostrada.
 *
 * Quando o VPS estiver de pé, preencha aqui, por exemplo:
 *   export const AI_BASE_URL = 'http://SEU_IP_PUBLICO:8080';
 * e publique por OTA (eas update). Nada mais precisa mudar.
 */
// TEMPORÁRIO: túnel Cloudflare para o servidor rodando no PC (muda a cada reinício).
// Trocar pelo IP/domínio da VPS quando ela estiver no ar.
export const AI_BASE_URL: string = 'https://practitioners-downloaded-earth-duties.trycloudflare.com';

export const aiEnabled: boolean = AI_BASE_URL.trim().length > 0;
