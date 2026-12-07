/**
 * Respostas de EXEMPLO do assistente, usadas só no modo demonstração quando o
 * servidor de IA não responde (ex.: Cloud Functions ainda não publicadas).
 * Servem para mostrar como a conversa fica; não substituem a IA de verdade.
 */
const ANSWERS: { match: RegExp; text: string }[] = [
  {
    match: /dirigir|parar|descanso|jornada|horas/i,
    text: 'Pela Lei 13.103/2015: no máximo 5h30 dirigindo direto, com 30 min de descanso (pode dividir). Jornada de 8h, com até 2h extras (ou 4h se houver acordo). Entre uma jornada e outra, 11h de descanso. Confirme a escala com a empresa.',
  },
  {
    match: /checklist|antes de sair|vistoria/i,
    text: 'Checklist rápido: 1) pneus e estepe (calibragem e cortes); 2) óleo e água; 3) luzes e setas; 4) freios e ar; 5) amarração da carga; 6) extintor, triângulo e documentos (CNH, CRLV, ANTT). Anote o hodômetro no app antes de sair.',
  },
  {
    match: /diesel|economi|consumo/i,
    text: 'Para gastar menos diesel: mantenha o giro na faixa verde, use a banguela só onde é permitido (nunca em descida), evite frear e acelerar forte, calibre os pneus toda semana e não deixe o motor ligado parado. 80 a 85 km/h costuma ser o ponto mais econômico.',
  },
  {
    match: /document/i,
    text: 'Leve sempre: CNH (categoria certa e exame toxicológico em dia), CRLV do cavalo e da carreta, RNTRC/ANTT, nota fiscal e CT-e/MDF-e da carga e, se for carga perigosa, o MOPP. No Trackwise você cadastra os vencimentos em Frota → Documentos.',
  },
  {
    match: /pane|acidente|quebr|socorro/i,
    text: 'Em pane: ligue o pisca-alerta, coloque o triângulo a 30 m (ou mais em curva/serra) e saia do caminhão para um lugar seguro. Se houver feridos, ligue 192 (SAMU) ou 193 (Bombeiros); em rodovia federal, 191 (PRF). Depois avise a empresa.',
  },
];

const FALLBACK =
  'Esta é uma resposta de demonstração: a IA de verdade responde quando o servidor estiver publicado. Pergunte sobre jornada e descanso, checklist, economia de diesel, documentos ou o que fazer numa pane.';

export function demoAssistantReply(question: string): string {
  const hit = ANSWERS.find((a) => a.match.test(question));
  return `${hit ? hit.text : FALLBACK}\n\n(resposta de demonstração)`;
}

export const DEMO_VOICE_REPLY = `${ANSWERS[0].text}\n\n(resposta de demonstração — o áudio foi gravado; a transcrição real precisa do servidor de IA)`;
