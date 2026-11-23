/**
 * Política de Privacidade (LGPD — Lei 13.709/2018).
 *
 * AO MUDAR O TEXTO de forma relevante, suba PRIVACY_VERSION: todo mundo verá a
 * política de novo no próximo acesso e precisará aceitar a nova versão.
 *
 * Dados do controlador: preencha com os dados da empresa cliente que contrata o
 * app (é ela a controladora dos dados dos funcionários e motoristas).
 */
export const PRIVACY_VERSION = '2026-11-23.2';
export const PRIVACY_UPDATED_AT = '23 de novembro de 2026';

export const CONTROLLER = {
  name: 'Elevon Tech',
  /** CNPJ da empresa controladora. Vazio = não mostra. */
  cnpj: '69.597.109/0001-54',
  /** Canal do Encarregado de Dados (DPO) — LGPD art. 41. */
  dpoName: 'Kaue Alves',
  dpoEmail: 'kauealves584@gmail.com',
};

export type PolicySection = { title: string; body: string[] };

export const PRIVACY_SECTIONS: PolicySection[] = [
  {
    title: '1. Quem somos',
    body: [
      `O Trackwise é um aplicativo de gestão de frota e controle financeiro usado pela empresa ${CONTROLLER.name}${CONTROLLER.cnpj ? ` (CNPJ ${CONTROLLER.cnpj})` : ''}, que é a controladora dos dados tratados aqui, nos termos da Lei Geral de Proteção de Dados (Lei 13.709/2018 — LGPD).`,
      'Esta política explica quais dados pessoais o app trata, para quê, com quem compartilha, por quanto tempo guarda e como você exerce os seus direitos.',
    ],
  },
  {
    title: '2. Dados que tratamos',
    body: [
      '• Cadastro e acesso: nome, e-mail, perfil de acesso (administrador, gestor, financeiro ou motorista), foto de perfil (opcional, fica só no seu aparelho) e registros de entrada e saída do app.',
      '• Localização: posição do veículo (latitude, longitude, velocidade, data e hora), enviada pelo rastreador instalado no caminhão ou pelo celular do motorista quando o modo motorista ou uma viagem está ativa.',
      '• Histórico de viagens: cidades de saída e chegada, datas, km e caminhão de cada viagem — o motorista vê o próprio histórico.',
      '• Jornada: horários de direção e de pausa do motorista, para os avisos de descanso.',
      '• Operação: viagens, abastecimentos, hodômetro, manutenção, documentos de veículos e motoristas (CNH, CRLV, ANTT etc. — número e validade) e alertas de telemetria.',
      '• Financeiro: lançamentos de receita e despesa, contas a pagar e a receber. As fotos de comprovantes que você anexar ficam só no seu aparelho.',
      '• Desempenho do motorista: nota calculada por regras a partir das viagens e da telemetria.',
      '• Registro de atividades: quem fez cada ação no app (ex.: lançou uma despesa, cadastrou um veículo), quando, de qual versão do app, e erros técnicos do aplicativo.',
      '• Áudio do assistente de voz: quando o motorista usa o assistente por voz durante a viagem, o áudio gravado é enviado ao servidor do Trackwise no Firebase e processado pelo Google (Gemini) para transcrição e resposta. O áudio não é guardado pelo Trackwise e não é usado para treinar modelos.',
      'Não tratamos dados pessoais sensíveis (saúde, biometria, religião, etc.) nem dados de crianças e adolescentes.',
    ],
  },
  {
    title: '3. Para que usamos e com que base legal',
    body: [
      '• Gestão da frota, rastreamento e segurança da carga e do motorista — execução do contrato de trabalho/prestação de serviço e legítimo interesse da empresa (LGPD art. 7º, V e IX).',
      '• Controle de jornada e descanso do motorista — cumprimento de obrigação legal (Lei 13.103/2015 e CLT; LGPD art. 7º, II).',
      '• Controle financeiro e documentos fiscais e de trânsito — obrigação legal e execução de contrato (art. 7º, II e V).',
      '• Registro de acessos e atividades — obrigação legal de guarda de registros de acesso a aplicações (Marco Civil da Internet, Lei 12.965/2014, art. 15), segurança e prevenção a fraudes (art. 7º, II e IX).',
      '• Assistente de IA (texto e voz) e avaliação do motorista por IA — legítimo interesse, para orientação e treinamento. O áudio do assistente de voz é processado em tempo real, não é guardado pelo Trackwise e não é usado para treinar modelos. A nota do motorista é sempre calculada por regras; a IA só escreve o resumo. Nenhuma decisão de trabalho é tomada só pela IA (art. 20).',
      'Não vendemos dados pessoais e não usamos os seus dados para publicidade.',
    ],
  },
  {
    title: '4. Com quem compartilhamos',
    body: [
      '• Google Firebase (Google Cloud, servidores em São Paulo — southamerica-east1): login, banco de dados e notificações.',
      '• Expo (EAS): entrega das atualizações do aplicativo; recebe só dados técnicos do aparelho (versão do app e do sistema, endereço IP) para baixar a atualização.',
      '• Google Maps: exibição do mapa da frota e do mapa da viagem (trânsito ao vivo).',
      '• Serviço de rotas (OSRM / OpenStreetMap, servidores na Europa): quando o motorista inicia uma viagem, recebe só as coordenadas de saída e de chegada para calcular o caminho pela estrada — sem nome, e-mail ou placa. A transferência internacional segue as garantias do art. 33 da LGPD.',
      '• Geolocalização do celular (Google/Apple): transforma o GPS no nome da cidade de saída e a cidade escolhida em coordenadas.',
      '• Google (Gemini): só quando alguém usa o assistente de IA ou a avaliação por IA. Recebe o texto da pergunta ou apenas os números da avaliação — sem nome, e-mail, placa ou documentos do motorista. O pedido passa pelo servidor do Trackwise no Firebase (São Paulo) e pode ser processado pelo Google fora do Brasil, com as garantias do art. 33 da LGPD. Usamos o serviço pago, em que o Google não usa esses dados para treinar modelos.',
      '• Fornecedor do rastreador (ex.: Hinova): posição do veículo, quando a empresa contrata esse serviço.',
      '• Autoridades públicas, quando houver ordem judicial ou obrigação legal.',
      'Dentro da empresa, cada pessoa só vê o que o seu perfil permite (ex.: o motorista não vê o caixa; o financeiro não vê o mapa da frota). As permissões são checadas no servidor.',
    ],
  },
  {
    title: '5. Por quanto tempo guardamos',
    body: [
      '• Registros de acesso e atividades: no mínimo 6 meses (Marco Civil, art. 15) e até 5 anos, para segurança e auditoria.',
      '• Dados financeiros e fiscais: pelo prazo exigido pela legislação fiscal (em geral 5 anos).',
      '• Dados de jornada: pelo prazo da legislação trabalhista (até 5 anos).',
      '• Localização: enquanto durar a relação com a empresa, salvo pedido de exclusão quando a lei permitir.',
      'Quando o acesso de uma pessoa é desativado, o login deixa de funcionar na hora. Os registros que ela criou ficam guardados pelos prazos acima, porque a lei e a auditoria exigem.',
    ],
  },
  {
    title: '6. Como protegemos',
    body: [
      '• Login com e-mail confirmado, só para quem foi convidado pelo administrador; senhas guardadas pelo Google Firebase (o app nunca vê nem guarda a sua senha).',
      '• Sessão que expira por inatividade (7 horas para administrador, gestor e financeiro; 24 horas para o motorista).',
      '• Comunicação criptografada (HTTPS/TLS) e dados de cada empresa separados no servidor.',
      '• Chaves de serviços (IA, mapas) guardadas no servidor, nunca dentro do aplicativo.',
      '• Registro de atividades que não pode ser alterado nem apagado pelo app.',
      'Se acontecer um incidente de segurança que possa causar risco ou dano relevante, avisaremos as pessoas afetadas e a ANPD (art. 48).',
    ],
  },
  {
    title: '7. Seus direitos (LGPD art. 18)',
    body: [
      'Você pode, a qualquer momento e de graça: confirmar se tratamos seus dados e acessá-los; corrigir dados incompletos ou errados; pedir anonimização, bloqueio ou eliminação de dados desnecessários; pedir a portabilidade; saber com quem compartilhamos; revogar consentimentos; e se opor a um tratamento que descumpra a lei.',
      'Use os botões "Pedir cópia dos meus dados" ou "Pedir exclusão da minha conta" no fim desta página, ou escreva para o encarregado de dados. Respondemos em até 15 dias.',
      'Alguns dados não podem ser apagados enquanto a lei obrigar a guardá-los (ex.: registros fiscais e de jornada). Nesse caso explicamos o motivo e apagamos assim que o prazo terminar.',
      'Você também pode reclamar na Autoridade Nacional de Proteção de Dados (ANPD) — www.gov.br/anpd.',
    ],
  },
  {
    title: '8. Encarregado de dados (DPO)',
    body: [
      `${CONTROLLER.dpoName} — ${CONTROLLER.dpoEmail}`,
    ],
  },
  {
    title: '9. Mudanças nesta política',
    body: [
      'Quando esta política mudar de forma relevante, o app mostra a nova versão no próximo acesso e pede que você a leia de novo.',
      `Versão ${PRIVACY_VERSION} — atualizada em ${PRIVACY_UPDATED_AT}.`,
    ],
  },
];
