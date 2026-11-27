export interface Prayer {
  readonly id: string;
  readonly original: string;
  readonly language: 'la' | 'it';
  readonly pt: string;
  readonly source: string;
}

export const PRAYERS: readonly Prayer[] = [
  {
    id: 'pater',
    original: 'Pater noster, qui es in caelis',
    language: 'la',
    pt: 'Pai nosso, que estais nos céus',
    source: 'Oração do Senhor',
  },
  {
    id: 'ave',
    original: 'Ave Maria, gratia plena',
    language: 'la',
    pt: 'Ave Maria, cheia de graça',
    source: 'Saudação angélica',
  },
  {
    id: 'pace',
    original: 'Pace e bene',
    language: 'it',
    pt: 'Paz e bem',
    source: 'São Francisco de Assis',
  },
  {
    id: 'paura',
    original: 'Non abbiate paura!',
    language: 'it',
    pt: 'Não tenhais medo!',
    source: 'São João Paulo II',
  },
];
