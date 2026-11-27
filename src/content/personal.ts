export interface ItineraryPhase {
  readonly id: 'fase-1' | 'fase-2';
  readonly roman: 'I' | 'II';
  readonly label: string;
  readonly title: string;
  readonly duration: string;
  readonly detail: string;
}

export interface PersonalConfig {
  readonly travellers: readonly string[];
  readonly greeting: string;
  readonly senderName: string;
  readonly dateRange: string;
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
  travellers: ['Regina', 'Carmen', 'Brenda', 'Mario'],
  greeting: 'Regina, Carmen, Brenda e Mario,',
  senderName: 'Bruno',
  dateRange: '18 de fevereiro a 1º de março de 2027',
  totalDays: 12,
  phases: [
    {
      id: 'fase-1',
      roman: 'I',
      label: 'Roma & Vaticano · 8 dias (18–25 fev)',
      title: 'Roma & Vaticano',
      duration: '8 dias',
      detail:
        'Oito dias entre o Coliseu, as basílicas, a Capela Sistina e a subida da cúpula — Roma inteira a pé, com gelato de recompensa.',
    },
    {
      id: 'fase-2',
      roman: 'II',
      label: 'Veneza · 4 dias (26 fev–1º mar)',
      title: 'Veneza',
      duration: '4 dias',
      detail:
        'Quatro dias na laguna: San Marco dourado, gôndolas nos canais e cicchetti nos bacari para fechar a viagem.',
    },
  ],
  revealEyebrow: 'NOTA DE FAMÍLIA · FEVEREIRO 2027',
  revealParagraphs: [
    'Durante cinco tavole, fingimos que este álbum era só um caderno bonito sobre igrejas, praças e massas.',
    'Mas todo álbum existe para ser vivido: em fevereiro de 2027 a família embarca junta na primeira viagem à Europa — a fé de Roma e do Vaticano, os canais de Veneza e uma mesa farta no fim de cada dia.',
    'Doze dias para guardar na memória o que nenhuma foto alcança: vocês quatro lá, com a gente.',
  ],
  inviteQuestion: 'Vocês topam conhecer a Itália com a gente?',
  dodgeFootnotes: [
    'Resposta negada pela nonna.',
    'Sem "não" antes do tiramisù.',
    'A Guarda Suíça já está avisada.',
    'A gôndola já está paga — e não devolvem.',
    'Nem a cúpula de Michelangelo curva essa resposta.',
    'Os 551 degraus foram treino para essa decisão.',
    'Opção bloqueada pela comissão de viagem da família.',
  ],
  closingQuote:
    'A primeira vez na Europa só acontece uma vez — e a gente quer que seja com vocês, de Roma a Veneza, da Praça São Pedro ao gelato.',
  approvalStampLabel: 'VIAGGIO APPROVATO',
  projectTitle: 'ITALIA IN FAMIGLIA · 12 GIORNI',
  approvalStatus: 'Aprovado por unanimidade familiar',
};
