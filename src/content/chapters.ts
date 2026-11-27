export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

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
  | 'vaticanoPiazza'
  | 'vaticanoBasilica'
  | 'vaticanoPieta'
  | 'vaticanoSistina'
  | 'vaticanoScala'
  | 'vaticanoGuardia'
  | 'vaticanoCupolaVista'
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

export const CHAPTER_IMAGES: Record<ChapterImageKey, string> = {
  romaColosseum: '/images/roma-colosseum.webp',
  romaPantheon: '/images/roma-pantheon.webp',
  romaTrevi: '/images/roma-trevi.webp',
  romaTrastevere: '/images/roma-trastevere.webp',
  romaMaggiore: '/images/roma-maggiore.webp',
  romaLaterano: '/images/roma-laterano.webp',
  romaSantaMariaTrastevere: '/images/roma-santa-maria-trastevere.webp',
  adamLeft: '/images/adam-left.webp',
  adamRight: '/images/adam-right.webp',
  vaticanoPiazza: '/images/vaticano-piazza.webp',
  vaticanoBasilica: '/images/vaticano-basilica.webp',
  vaticanoPieta: '/images/vaticano-pieta.webp',
  vaticanoSistina: '/images/vaticano-sistina.webp',
  vaticanoScala: '/images/vaticano-scala.webp',
  vaticanoGuardia: '/images/vaticano-guardia.webp',
  vaticanoCupolaVista: '/images/vaticano-cupola-vista.webp',
  veneziaCanal: '/images/venezia-canal.webp',
  veneziaSanMarco: '/images/venezia-san-marco.webp',
  veneziaRialto: '/images/venezia-rialto.webp',
  veneziaCalli: '/images/venezia-calli.webp',
  veneziaMosaici: '/images/venezia-mosaici.webp',
  tavolaCarbonara: '/images/tavola-carbonara.webp',
  tavolaCacioPepe: '/images/tavola-cacio-pepe.webp',
  tavolaAmatriciana: '/images/tavola-amatriciana.webp',
  tavolaLasagna: '/images/tavola-lasagna.webp',
  tavolaRagu: '/images/tavola-ragu.webp',
  tavolaPizza: '/images/tavola-pizza.webp',
  tavolaSuppli: '/images/tavola-suppli.webp',
  tavolaCicchetti: '/images/tavola-cicchetti.webp',
  tavolaTiramisu: '/images/tavola-tiramisu.webp',
  tavolaGelato: '/images/tavola-gelato.webp',
  tavolaCannoli: '/images/tavola-cannoli.webp',
  tavolaPannaCotta: '/images/tavola-panna-cotta.webp',
  tavolaEspresso: '/images/tavola-espresso.webp',
};

export const ALL_PRELOAD_IMAGES: readonly string[] = Object.values(CHAPTER_IMAGES);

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
      'Em Roma, a arquitetura não disfarça o peso do mundo; ela o transforma em ritmo. No Anfiteatro Flaviano, oitenta arcos repetidos por pavimento conduzem a carga da pedra em cadência rigorosa — da solidez dórica à esbeltez coríntia.',
      'Sob a abóbada do Panteão, uma esfera perfeita de 43,3 metros em concreto aligeirado abre um óculo zenital de quase nove metros para o céu, fazendo a luz do sol desenhar as horas diretamente sobre o mármore antigo.',
      'Fora dos eixos monumentais, Roma respira na escala do passo lento: água cristalina jorrando sobre o travertino barroco na Fontana di Trevi ao amanhecer e paredes ocre aquecidas pelo fim de tarde nos becos de paralelepípedo de Trastevere.',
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
    portugueseTitle: 'Geometria Suspensa sobre a Água',
    subtitle:
      'fundações submersas, o rendilhado de San Marco, o arco de Rialto e o silêncio das calli',
    coordinates: '45°26′15″N · 12°20′09″E — VENEZIA',
    prose: [
      'Tudo o que parece leveza na superfície do Grande Canal repousa sobre milhões de estacas de lariço e amieiro cravadas na lama da laguna, petrificadas pela ausência de oxigênio sob uma base contínua de pedra da Ístria.',
      'Em San Marco, o Palazzo Ducale inverte a lógica clássica ao apoiar um volume rosado de mármore de Verona sobre duas galerias rendilhadas de arcos ogivais, enquanto a Ponte di Rialto vence o canal em um único arco abatido ancorado sobre doze mil estacas de olmo.',
      'Bastam dois desvios fora do fluxo principal para a cidade revelar sua intimidade: pequenas pontes de pedra clara sobre rios imóveis, fachadas de tijolo gasto e reflexos dourados nas calli silenciosas de Dorsoduro.',
    ],
  },
  {
    id: 5,
    roman: 'V',
    slug: 'tavola',
    navLabel: 'V · La Tavola',
    italianTitle: 'LA TAVOLA',
    portugueseTitle: 'A Mesa Italiana',
    subtitle: 'carbonara, lasanha, pizza, gelato e a regra do cappuccino',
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
