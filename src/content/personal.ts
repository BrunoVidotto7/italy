export interface PersonalConfig {
  readonly travellers: readonly string[];
  readonly namesLine: string;
  readonly question: string;
  readonly questionHighlight: string;
  readonly simLabel: string;
  readonly naoLabel: string;
  readonly simHint: string;
  readonly dodgeQuips: readonly string[];
  readonly stampLabel: string;
  readonly senderName: string;
  readonly totalDays: number;
  readonly boardingPass: {
    readonly route: string;
    readonly tagline: string;
    readonly title: string;
    readonly rows: readonly { label: string; value: string }[];
    readonly footer: string;
  };
  readonly replayLabel: string;
}

export const PERSONAL_CONFIG: PersonalConfig = {
  travellers: ['Regina', 'Carmen', 'Brenda', 'Mario'],
  namesLine: 'Regina, Carmen, Brenda e Mario…',
  question: 'vocês topam conhecer a Itália com a gente?',
  questionHighlight: 'Itália',
  simLabel: 'Sim!!!',
  naoLabel: 'não…',
  simHint: '↑ toca aqui, vai!',
  dodgeQuips: [
    'Ei, volta aqui!',
    'Tem carbonara, hein…',
    'A Nonna vai ficar triste',
    'Não vale fugir!',
    'Pensa no gelato…',
    'Esse botão tá quebrado',
  ],
  stampLabel: 'APROVADO!',
  senderName: 'Bruno',
  totalDays: 10,
  boardingPass: {
    route: 'GRU → FCO',
    tagline: '10 dias de Itália!',
    title: 'Cartão de embarque da família',
    rows: [
      { label: 'Quem vai', value: 'Regina, Carmen, Brenda e Mario' },
      { label: 'Ida', value: '18 de fevereiro' },
      { label: 'Roma + Vaticano', value: '19 a 25 de fevereiro' },
      { label: 'Veneza', value: '26 a 28 de fevereiro' },
      { label: 'Volta', value: '1º de março, em casa' },
    ],
    footer: 'Arrumem as malas!',
  },
  replayLabel: 'Ver o álbum de novo',
};
