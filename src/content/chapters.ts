export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export interface ResponsiveImage {
  readonly src: string;
  readonly srcSet: string;
  readonly sizes: string;
}

export const PHOTO_SIZES = {
  card: '(max-width: 640px) 46vw, 320px',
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
  adamLeft: photo('adam-left', wide),
  adamRight: photo('adam-right', wide),
  vaticanoFachada: photo('vaticano-fachada', wide),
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
  tavolaCarbonara: photo('tavola-carbonara', card),
  tavolaCacioPepe: photo('tavola-cacio-pepe', card),
  tavolaAmatriciana: photo('tavola-amatriciana', card),
  tavolaLasagna: photo('tavola-lasagna', card),
  tavolaRagu: photo('tavola-ragu', card),
  tavolaPizza: photo('tavola-pizza', card),
  tavolaSuppli: photo('tavola-suppli', card),
  tavolaCicchetti: photo('tavola-cicchetti', card),
  tavolaTiramisu: photo('tavola-tiramisu', card),
  tavolaGelato: photo('tavola-gelato', card),
  tavolaCannoli: photo('tavola-cannoli', card),
  tavolaPannaCotta: photo('tavola-panna-cotta', card),
  tavolaEspresso: photo('tavola-espresso', card),
};

export const ALL_PRELOAD_IMAGES: readonly ResponsiveImage[] = Object.values(CHAPTER_IMAGES);

export interface ChapterMeta {
  readonly id: ChapterId;
  readonly roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  readonly slug: string;
  readonly navLabel: string;
  readonly italianTitle: string;
  readonly portugueseTitle: string;
  readonly subtitle: string;
  readonly coordinates: string;
  readonly prose: readonly string[];
}

export const CHAPTERS: readonly ChapterMeta[] = [
  {
    id: 1,
    roman: 'I',
    slug: 'fede',
    navLabel: 'I · Benvenuti',
    italianTitle: 'BENVENUTI IN ITALIA',
    portugueseTitle: 'Fé, Mesa Farta e a Primeira Vez na Europa',
    subtitle: 'uma viagem em família por fé, mesa farta e encantamento',
    coordinates: '41°54′N · 12°27′E — ITALIA · BENVENUTI',
    prose: [
      'Tem viagem que a gente planeja por anos na imaginação antes de pisar no aeroporto. Esta é uma delas: a primeira vez da família na Europa.',
      'Entre uma igreja e um prato de massa, este álbum guarda o roteiro inteiro — de Roma ao Vaticano, de Veneza à mesa posta.',
    ],
  },
  {
    id: 2,
    roman: 'II',
    slug: 'roma',
    navLabel: 'II · Roma',
    italianTitle: 'ROMA · CITTÀ ETERNA',
    portugueseTitle: 'A Eternidade em Travertino e Água',
    subtitle: 'do arco flaviano ao óculo do Panteão, das fontes barrocas às ruelas de Trastevere',
    coordinates: '41°53′25″N · 12°29′32″E — ROMA',
    prose: [
      'Roma é a cidade onde cada esquina tem dois mil anos de história e uma fonte para jogar moeda. O Coliseu impressiona pelo tamanho; o Panteão, pelo buraco mágico no teto.',
      'Entre uma praça e outra, a família descobre que a melhor parte de Roma caminha devagar: ruelas ocre de Trastevere, mosaicos dourados nas basílicas e gelato em cada parada.',
    ],
  },
  {
    id: 3,
    roman: 'III',
    slug: 'vaticano',
    navLabel: 'III · Vaticano',
    italianTitle: 'CITTÀ DEL VATICANO',
    portugueseTitle: 'O Menor País do Mundo',
    subtitle: 'a praça de Bernini, a Pietà, a Capela Sistina e os 551 degraus da cúpula',
    coordinates: '41°54′08″N · 12°27′12″E — CITTÀ DEL VATICANO',
    prose: [
      'Dentro de Roma existe um país inteiro que cabe em uma caminhada: o Vaticano, com sua praça abraçada por colunas, sua basílica monumental e seus museus sem fim.',
      'É aqui que a arte e a fé se encontram no ponto mais alto — literalmente, depois de subir os 551 degraus da cúpula de Michelangelo.',
    ],
  },
  {
    id: 4,
    roman: 'IV',
    slug: 'venezia',
    navLabel: 'IV · Venezia',
    italianTitle: 'VENEZIA · LA LAGUNA',
    portugueseTitle: 'A Cidade sobre a Água',
    subtitle:
      'fundações submersas, o rendilhado de San Marco, o arco de Rialto e o silêncio das calli',
    coordinates: '45°26′15″N · 12°20′09″E — VENEZIA',
    prose: [
      'Veneza não tem carro, não tem rua direita e não tem pressa — só pontes, canais e a melhor foto de família em cada curva.',
      'A cidade inteira flutua sobre milhões de estacas fincadas na lama da laguna. Em San Marco, o ouro dos mosaicos acende quando a luz entra.',
      'O programa oficial da família: se perder de propósito nas calli, parar para cicchetti e voltar pra casa contando gôndolas.',
    ],
  },
  {
    id: 5,
    roman: 'V',
    slug: 'tavola',
    navLabel: 'V · La Tavola',
    italianTitle: 'LA TAVOLA',
    portugueseTitle: 'A Mesa Italiana',
    subtitle: 'gôndolas, ouro de San Marco e o labirinto das calli',
    coordinates: '41°54′N · 12°29′E — LA TAVOLA',
    prose: [
      'Na Itália, a mesa é o monumento que se renova três vezes ao dia. Cada cidade defende seu prato com o orgulho de quem defende uma catedral.',
      'Este capítulo é o cardápio da viagem: as massas de Roma, os cicchetti de Veneza, os doces que encerram qualquer discussão sobre sobremesa.',
    ],
  },
  {
    id: 6,
    roman: 'VI',
    slug: 'epilogo',
    navLabel: 'VI · Epílogo',
    italianTitle: 'EPILOGO',
    portugueseTitle: 'A Revelação',
    subtitle: 'a transição do passeio imaginado para a viagem de verdade',
    coordinates: '45°26′N · 12°20′E — FEBBRAIO 2027',
    prose: [
      'Quando o álbum termina, começa a parte que não cabe em nenhuma página: fazer as malas.',
    ],
  },
];
