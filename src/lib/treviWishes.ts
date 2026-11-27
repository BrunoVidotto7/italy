export const TREVI_WISHES: readonly string[] = [
  'Voltar a Roma (a lenda garante)',
  'Mais um gelato antes do jantar',
  'Que ninguém se perca do grupo na Via del Corso',
  'Fila curta no Vaticano amanhã de manhã',
  'Uma carbonara perfeita para cada um',
  'Que todo mundo aguente as escadas da cúpula',
  'Pôr do sol laranja sobre o Tibre',
  'Sobremesa repetida sem julgamentos',
  'Que a gôndola não balance demais',
  'Voltar todos com a mesma alegria',
];

/** Pick a wish index in [0, length), never equal to `previous`. */
export function pickWishIndex(previous: number | null, random: () => number): number {
  if (TREVI_WISHES.length === 0) {
    return -1;
  }
  if (TREVI_WISHES.length === 1) {
    return 0;
  }
  let next = Math.floor(random() * TREVI_WISHES.length);
  if (previous !== null && next === previous) {
    next = (next + 1) % TREVI_WISHES.length;
  }
  return next;
}
