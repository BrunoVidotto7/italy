export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export interface ResponsiveImage {
  readonly src: string;
  readonly srcSet: string;
  readonly sizes: string;
}

export const PHOTO_SIZES = {
  card: '(max-width: 640px) 46vw, 440px',
  dish: '(max-width: 640px) 40vw, 440px',
  epilogo: '(max-width: 640px) 30vw, 170px',
  wide: '(max-width: 640px) 92vw, 640px',
  hero: '(max-width: 640px) 100vw, 1000px',
} as const;

export function photo(
  name: string,
  sizes: string,
  widths: readonly number[] = [640, 1080, 1600],
): ResponsiveImage {
  const sorted = [...widths].sort((a, b) => a - b);
  const srcWidth = sorted.filter((w) => w <= 1080).pop() ?? sorted[0];
  return {
    src: `/images/${name}-${srcWidth}.webp`,
    srcSet: sorted.map((w) => `/images/${name}-${w}.webp ${w}w`).join(', '),
    sizes,
  };
}

export type ChapterImageKey =
  | 'romaColosseum'
  | 'romaPantheon'
  | 'romaTrevi'
  | 'romaTrastevere'
  | 'romaMaggiore'
  | 'romaLaterano'
  | 'romaSantaMariaTrastevere'
  | 'adamLeft'
  | 'adamRight'
  | 'vaticanoFachada'
  | 'vaticanoFachadaHero'
  | 'epilogoTrevi'
  | 'epilogoGelato'
  | 'epilogoCarbonara'
  | 'epilogoCanal'
  | 'vaticanoNave'
  | 'vaticanoBaldacchino'
  | 'vaticanoCupolaDentro'
  | 'vaticanoPieta'
  | 'vaticanoSistinaTeto'
  | 'vaticanoJuizoFinal'
  | 'vaticanoGaleriaMapas'
  | 'vaticanoEscolaAtenas'
  | 'vaticanoScala'
  | 'vaticanoGuardia'
  | 'vaticanoCupolaVista'
  | 'vaticanoNoite'
  | 'veneziaCanal'
  | 'veneziaSanMarco'
  | 'veneziaRialto'
  | 'veneziaCalli'
  | 'veneziaMosaici'
  | 'tavolaCarbonara'
  | 'tavolaCacioPepe'
  | 'tavolaAmatriciana'
  | 'tavolaLasagna'
  | 'tavolaRagu'
  | 'tavolaPizza'
  | 'tavolaSuppli'
  | 'tavolaCicchetti'
  | 'tavolaTiramisu'
  | 'tavolaGelato'
  | 'tavolaCannoli'
  | 'tavolaPannaCotta'
  | 'tavolaEspresso';

const card = PHOTO_SIZES.card;
const wide = PHOTO_SIZES.wide;

export const CHAPTER_IMAGES: Record<ChapterImageKey, ResponsiveImage> = {
  romaColosseum: photo('roma-colosseum', wide),
  romaPantheon: photo('roma-pantheon', card),
  romaTrevi: photo('roma-trevi', card),
  romaTrastevere: photo('roma-trastevere', card),
  romaMaggiore: photo('roma-maggiore', card),
  romaLaterano: photo('roma-laterano', card),
  romaSantaMariaTrastevere: photo('roma-santa-maria-trastevere', card),
  adamLeft: photo('adam-left', '(max-width: 640px) 37vw, 210px', [640, 1080]),
  adamRight: photo('adam-right', '(max-width: 640px) 37vw, 210px', [640, 1080]),
  vaticanoFachada: photo('vaticano-fachada', card),
  vaticanoFachadaHero: photo('vaticano-fachada', '(max-width: 640px) 73vw, 440px'),
  vaticanoNave: photo('vaticano-nave', card),
  vaticanoBaldacchino: photo('vaticano-baldacchino', card),
  vaticanoCupolaDentro: photo('vaticano-cupola-dentro', card),
  vaticanoPieta: photo('vaticano-pieta', card),
  vaticanoSistinaTeto: photo('vaticano-sistina-teto', card),
  vaticanoJuizoFinal: photo('vaticano-juizo-final', card),
  vaticanoGaleriaMapas: photo('vaticano-galeria-mapas', card),
  vaticanoEscolaAtenas: photo('vaticano-escola-atenas', card),
  vaticanoScala: photo('vaticano-scala', card),
  vaticanoGuardia: photo('vaticano-guardia', card),
  vaticanoCupolaVista: photo('vaticano-cupola-vista', wide),
  vaticanoNoite: photo('vaticano-noite', card),
  veneziaCanal: photo('venezia-canal', wide),
  veneziaSanMarco: photo('venezia-san-marco', card),
  veneziaRialto: photo('venezia-rialto', card),
  veneziaCalli: photo('venezia-calli', card),
  veneziaMosaici: photo('venezia-mosaici', card),
  tavolaCarbonara: photo('tavola-carbonara', PHOTO_SIZES.dish),
  tavolaCacioPepe: photo('tavola-cacio-pepe', PHOTO_SIZES.dish),
  tavolaAmatriciana: photo('tavola-amatriciana', PHOTO_SIZES.dish),
  tavolaLasagna: photo('tavola-lasagna', PHOTO_SIZES.dish),
  tavolaRagu: photo('tavola-ragu', PHOTO_SIZES.dish),
  tavolaPizza: photo('tavola-pizza', PHOTO_SIZES.dish),
  tavolaSuppli: photo('tavola-suppli', PHOTO_SIZES.dish),
  tavolaCicchetti: photo('tavola-cicchetti', PHOTO_SIZES.dish),
  tavolaTiramisu: photo('tavola-tiramisu', PHOTO_SIZES.dish),
  tavolaGelato: photo('tavola-gelato', PHOTO_SIZES.dish),
  tavolaCannoli: photo('tavola-cannoli', PHOTO_SIZES.dish),
  tavolaPannaCotta: photo('tavola-panna-cotta', PHOTO_SIZES.dish),
  tavolaEspresso: photo('tavola-espresso', PHOTO_SIZES.dish),
  epilogoTrevi: photo('roma-trevi', PHOTO_SIZES.epilogo),
  epilogoGelato: photo('tavola-gelato', PHOTO_SIZES.epilogo),
  epilogoCarbonara: photo('tavola-carbonara', PHOTO_SIZES.epilogo),
  epilogoCanal: photo('venezia-canal', PHOTO_SIZES.epilogo),
};

export const ALL_PRELOAD_IMAGES: readonly ResponsiveImage[] = Object.values(CHAPTER_IMAGES);

export interface ChapterMeta {
  readonly id: ChapterId;
  readonly slug: string;
  readonly navLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly prose: readonly string[];
}

export const CHAPTERS: readonly ChapterMeta[] = [
  {
    id: 1,
    slug: 'fede',
    navLabel: 'Início',
    title: 'Nossa viagem pra Itália!',
    subtitle: 'a primeira vez da família na Europa',
    prose: [
      'Tem viagem que a gente sonha junto antes de pisar no aeroporto. Esta é uma delas.',
      'Este álbum guarda o roteiro inteiro — de Roma ao Vaticano, de Veneza à mesa posta.',
    ],
  },
  {
    id: 2,
    slug: 'roma',
    navLabel: 'Roma',
    title: 'Roma',
    subtitle:
      'A cidade das igrejas, das fontes e das ruinhas de pedra. Tem igreja em cada esquina!',
    prose: [
      'Roma é onde cada esquina tem dois mil anos de história e uma fonte pra jogar moeda. O Coliseu impressiona pelo tamanho; o Panteão, pelo buraco mágico no teto.',
      'A melhor parte de Roma se faz caminhando devagar: ruas ocre de Trastevere, mosaicos dourados e gelato em cada parada.',
    ],
  },
  {
    id: 3,
    slug: 'vaticano',
    navLabel: 'Vaticano',
    title: 'Vaticano',
    subtitle: 'A praça de Bernini, a Pietà, a Capela Sistina e os 551 degraus da cúpula',
    prose: [
      'Dentro de Roma existe um país inteiro que cabe numa caminhada: praça abraçada por colunas, basílica gigante e museus sem fim.',
      'É aqui que a família sobe — literalmente — os 551 degraus da cúpula de Michelangelo.',
    ],
  },
  {
    id: 4,
    slug: 'venezia',
    navLabel: 'Veneza',
    title: 'Veneza',
    subtitle: 'A cidade que flutua: pontes, canais e gôndolas',
    prose: [
      'Veneza não tem carro, não tem rua direita e não tem pressa — só pontes, canais e uma foto linda em cada curva.',
      'O programa oficial da família: se perder de propósito nas calli, parar pra cicchetti e voltar contando gôndolas.',
    ],
  },
  {
    id: 5,
    slug: 'tavola',
    navLabel: 'Hora de comer!',
    title: 'Hora de comer!',
    subtitle: 'Lá, macarrão é coisa séria. Esses aqui a gente não pode deixar de provar:',
    prose: [
      'Na Itália, a mesa é o monumento que se renova três vezes ao dia.',
      'Este capítulo é o cardápio da viagem: as massas de Roma, os cicchetti de Veneza e os doces que encerram qualquer discussão.',
    ],
  },
  {
    id: 6,
    slug: 'epilogo',
    navLabel: 'A surpresa',
    title: 'A surpresa',
    subtitle: 'a parte que não cabe no álbum',
    prose: [
      'Quando o álbum termina, começa a parte que não cabe em nenhuma página: fazer as malas.',
    ],
  },
];
