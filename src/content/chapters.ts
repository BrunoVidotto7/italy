export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type ChapterImageKey =
  | 'romaColosseum'
  | 'romaPantheon'
  | 'romaTrevi'
  | 'romaTrastevere'
  | 'adamLeft'
  | 'adamRight'
  | 'napoliPizza'
  | 'napoliStreet'
  | 'napoliGelato'
  | 'veneziaCanal'
  | 'veneziaSanMarco'
  | 'veneziaRialto'
  | 'veneziaCalli'
  | 'amalfi1'
  | 'amalfi2'
  | 'amalfi3'
  | 'siciliaCefalu'
  | 'siciliaZingaro'
  | 'siciliaScala'
  | 'siciliaLimone'
  | 'palermoCattedrale'
  | 'palermoArchitecture'
  | 'palermoQuattroCanti'
  | 'palermoMondello';

export const CHAPTER_IMAGES: Record<ChapterImageKey, string> = {
  romaColosseum: '/images/roma-colosseum.webp',
  romaPantheon: '/images/roma-pantheon.webp',
  romaTrevi: '/images/roma-trevi.webp',
  romaTrastevere: '/images/roma-trastevere.webp',
  adamLeft: '/images/adam-left.webp',
  adamRight: '/images/adam-right.webp',
  napoliPizza: '/images/napoli-pizza.webp',
  napoliStreet: '/images/napoli-street.webp',
  napoliGelato: '/images/napoli-gelato.webp',
  veneziaCanal: '/images/venezia-canal.webp',
  veneziaSanMarco: '/images/venezia-san-marco.webp',
  veneziaRialto: '/images/venezia-rialto.webp',
  veneziaCalli: '/images/venezia-calli.webp',
  amalfi1: '/images/amalfi-1.webp',
  amalfi2: '/images/amalfi-2.webp',
  amalfi3: '/images/amalfi-3.webp',
  siciliaCefalu: '/images/sicilia-cefalu.webp',
  siciliaZingaro: '/images/sicilia-zingaro.webp',
  siciliaScala: '/images/sicilia-scala-dei-turchi.webp',
  siciliaLimone: '/images/sicilia-limone.webp',
  palermoCattedrale: '/images/palermo-cattedrale.webp',
  palermoArchitecture: '/images/palermo-architecture.webp',
  palermoQuattroCanti: '/images/palermo-quattro-canti.webp',
  palermoMondello: '/images/palermo-mondello.webp',
};

export const ALL_PRELOAD_IMAGES: readonly string[] = Object.values(CHAPTER_IMAGES);

export interface ChapterMeta {
  readonly id: ChapterId;
  readonly roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII';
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
    slug: 'da-vinci',
    navLabel: 'I · Da Vinci',
    italianTitle: 'SULLE TRACCE DEL TEMPO',
    portugueseTitle: 'Proporção, Pedra, Água e Luz',
    subtitle: 'um caderno de proporção, pedra, água e luz',
    coordinates: '43°47′N · 10°55′E — VINCI · DE DIVINA PROPORTIONE',
    prose: [
      'Antes que uma cidade exista em mármore ou tijolo, ela nasce como linha seca sobre o papel: um compasso, uma razão áurea e a convicção de que a medida humana conversa com a eternidade.',
      'Este códice reúne sete pranchas de arquitetura italiana — da gravidade do arco romano às falésias e ao silêncio dourado da Sicília.',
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
    slug: 'napoli',
    navLabel: 'III · Napoli',
    italianTitle: 'NAPOLI · LA TAVOLA',
    portugueseTitle: 'A Arquitetura do Tempo',
    subtitle: 'pedra vulcânica, fermentação lenta e o ritual sem pressa',
    coordinates: '40°51′08″N · 14°15′40″E — NAPOLI',
    prose: [
      'Entre os grandes monumentos, a Itália ensina uma outra escala de projeto: aquela medida pelo calor da pedra vulcânica do Vesúvio e pela paciência de setenta e duas horas de fermentação.',
      'Em Nápoles, a beleza também mora nos becos estreitos de basalto, nas roupas estendidas entre sacadas barrocas e na geometria exata de noventa segundos no forno a lenha.',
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
    slug: 'amalfi',
    navLabel: 'V · Amalfi',
    italianTitle: 'COSTIERA AMALFITANA',
    portugueseTitle: 'Pedra, Terraço e Luz',
    subtitle: 'arquitetura esculpida na verticalidade do calcário tirreno',
    coordinates: '40°38′00″N · 14°36′10″E — AMALFI',
    prose: [
      'Na Costa Amalfitana, o terreno recusa a linha reta. A arquitetura aprende a acompanhar as curvas de nível do calcário, escalonando muros de contenção, limoeiros e abóbadas brancas diante do Tirreno.',
      'Cada terraço é um mirante calculado para capturar a última incidência de sol sobre o mar.',
    ],
  },
  {
    id: 6,
    roman: 'VI',
    slug: 'sicilia',
    navLabel: 'VI · Sicilia',
    italianTitle: "SICILIA · L'ISOLA DI LUCE",
    portugueseTitle: 'Cefalù, Calcário e Mar',
    subtitle: 'praias de água translúcida, falésias esculpidas e a porta dourada do sul',
    coordinates: '38°02′22″N · 14°01′19″E — CEFALÙ · SICILIA',
    prose: [
      'Ao atravessar o mar rumo à Sicília, a luz muda de temperatura: o calcário claro encontra águas de azul translúcido em enseadas esculpidas entre montanhas e ruínas milenares.',
      'De Cefalù, onde casas medievais tocam a areia sob a rocha normanda, até as trilhas do Zingaro e os degraus brancos da Scala dei Turchi, a ilha parece desenhada sem pressa pelo próprio Mediterrâneo.',
    ],
  },
  {
    id: 7,
    roman: 'VII',
    slug: 'palermo',
    navLabel: 'VII · Palermo',
    italianTitle: 'PALERMO · LA DIMORA',
    portugueseTitle: 'Onde o Tempo Decide Ficar',
    subtitle: 'cúpulas árabe-normandas, praças barrocas, mar turquesa e a calma do sul',
    coordinates: '38°06′56″N · 13°21′41″E — PALERMO',
    prose: [
      'Em Palermo, as camadas da história não competem entre si — elas convivem sob o mesmo sol dourado. Arcos normandos, geometria árabe, cantaria espanhola, palácios barrocos e o mar de Mondello respiram no passo lento do Mediterrâneo.',
      'Alguns lugares a gente visita para fotografar; outros, a gente reconhece em silêncio como o lugar exato para morar um pedaço da vida.',
    ],
  },
  {
    id: 8,
    roman: 'VIII',
    slug: 'epilogo',
    navLabel: 'VIII · Epílogo',
    italianTitle: 'EPILOGO',
    portugueseTitle: 'Prancha Final',
    subtitle: 'a transição do estudo para a vida real',
    coordinates: '38°07′N · 13°21′E — MARZO 2027',
    prose: [
      'Quando o caderno de referências fecha, começa o projeto construído em escala um para um.',
    ],
  },
];
