export interface ItineraryPhase {
  readonly id: 'fase-1' | 'fase-2';
  readonly roman: 'I' | 'II';
  readonly label: string;
  readonly title: string;
  readonly duration: string;
  readonly detail: string;
}

export interface PersonalConfig {
  readonly recipientName: string;
  readonly recipientNickname: string;
  readonly senderName: string;
  readonly startDate: string;
  readonly totalDays: number;
  readonly phases: readonly ItineraryPhase[];
  readonly revealEyebrow: string;
  readonly revealParagraphs: readonly string[];
  readonly inviteQuestion: string;
  readonly dodgeFootnotes: readonly string[];
  readonly closingQuote: string;
  readonly approvalStampLabel: string;
  readonly projectTitle: string;
  readonly approvalStatus: string;
}

export const PERSONAL_CONFIG: PersonalConfig = {
  recipientName: 'Isabela',
  recipientNickname: 'Zamel',
  senderName: 'Bruno Vidotto',
  startDate: 'Março 2027',
  totalDays: 90,
  phases: [
    {
      id: 'fase-1',
      roman: 'I',
      label: 'Roma & Veneza & Napoli · 15 dias',
      title: 'Roma & Veneza & Napoli',
      duration: '15 dias',
      detail:
        'Quinze dias inaugurais entre as arcadas de travertino em Roma, os palácios suspensos sobre a laguna de Veneza e a energia vulcânica de Nápoles.',
    },
    {
      id: 'fase-2',
      roman: 'II',
      label: 'Palermo, Sicília · até completar 3 meses',
      title: 'Palermo, Sicília',
      duration: 'até completar 3 meses',
      detail:
        'Morada tranquila no sul da Sicília — cafés de manhã sem despertador, mercados de pedra clara e o ritmo inteiro de noventa dias na Itália.',
    },
  ],
  revealEyebrow: 'NOTA PESSOAL · MARÇO 2027',
  revealParagraphs: [
    'Durante sete pranchas, fingimos que este caderno era apenas um estudo sobre proporção, arcos milenares e cidades desenhadas contra o tempo.',
    'Mas toda planta baixa existe para ser habitada. Em Março de 2027, não vamos apenas fotografar fachadas: começamos com 15 dias entre Roma, Veneza e Napoli e seguimos para Palermo, na Sicília, para morar lá até completar 3 meses inteiros.',
    'Noventa dias para você tocar cada pedra que sempre estudou — sem pressa de volta, sem roteiro de turista.',
  ],
  inviteQuestion: 'Você aceita viver esse sonho comigo na Itália?',
  dodgeFootnotes: [
    'Erro de cálculo estrutural. Tente novamente.',
    'Essa opção não passou na revisão da planta baixa.',
    'Palermo já está marcada no memorial descritivo.',
    'O óculo do Panteão atravessa dois milênios sem ceder; este convite também.',
    'Recusa indeferida pela comissão de obras de Março 2027.',
    'Nem a geometria de Da Vinci consegue fechar esse ângulo.',
    'Só há uma alternativa estruturalmente aprovada.',
  ],
  closingQuote:
    'Você passou a vida desenhando espaços. Agora é a nossa vez de habitar o seu maior sonho — da primeira pedra em Roma ao último pôr do sol em Palermo.',
  approvalStampLabel: 'PROJETO APROVADO',
  projectTitle: 'ITALIA · 90 GIORNI',
  approvalStatus: 'Aprovado por unanimidade',
};
