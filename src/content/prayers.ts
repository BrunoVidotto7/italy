export interface Prayer {
  readonly id: string;
  readonly text: string;
  readonly source: string;
}

export const PRAYERS: readonly Prayer[] = [
  { id: 'pater', text: 'Pai nosso, que estais nos céus…', source: 'Oração do Senhor' },
  { id: 'ave', text: 'Ave Maria, cheia de graça…', source: 'Ave-Maria' },
  { id: 'pace', text: 'Paz e bem!', source: 'São Francisco de Assis' },
  { id: 'paura', text: 'Não tenham medo!', source: 'São João Paulo II' },
];
