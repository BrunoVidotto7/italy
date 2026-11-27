import { CHAPTER_IMAGES } from './chapters';

export type DishCourse = 'primo' | 'secondo' | 'dolce' | 'caffe';
export type DishId =
  | 'carbonara'
  | 'cacioPepe'
  | 'amatriciana'
  | 'lasagna'
  | 'ragu'
  | 'pizza'
  | 'suppli'
  | 'cicchetti'
  | 'tiramisu'
  | 'gelato'
  | 'cannoli'
  | 'pannaCotta'
  | 'espresso';

export interface Dish {
  readonly id: DishId;
  readonly course: DishCourse;
  readonly italianName: string;
  readonly origin: string;
  readonly fact: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

export const DISHES: readonly Dish[] = [
  {
    id: 'carbonara',
    course: 'primo',
    italianName: 'Carbonara',
    origin: 'Roma',
    fact: 'Carbonara de verdade não leva creme — e os romanos levam isso muito a sério.',
    imageSrc: CHAPTER_IMAGES.tavolaCarbonara,
    imageAlt: 'Prato de spaghetti alla carbonara com guanciale crocante e pecorino',
  },
  {
    id: 'cacioPepe',
    course: 'primo',
    italianName: 'Cacio e Pepe',
    origin: 'Roma',
    fact: 'Só queijo e pimenta — e mesmo assim o prato mais difícil de acertar do cardápio.',
    imageSrc: CHAPTER_IMAGES.tavolaCacioPepe,
    imageAlt: 'Tonnarelli cacio e pepe cremoso servido em prato branco',
  },
  {
    id: 'amatriciana',
    course: 'primo',
    italianName: 'Amatriciana',
    origin: 'Amatrice',
    fact: 'Nasceu na cidadezinha de Amatrice, não em Roma — mas não conte isso em voz alta lá.',
    imageSrc: CHAPTER_IMAGES.tavolaAmatriciana,
    imageAlt: 'Bucatini all\u2019amatriciana com molho de tomate e guanciale',
  },
  {
    id: 'lasagna',
    course: 'primo',
    italianName: 'Lasagna',
    origin: 'Emilia-Romagna',
    fact: 'Cada camada é uma discussão de família: a da nonna sempre tem uma a mais.',
    imageSrc: CHAPTER_IMAGES.tavolaLasagna,
    imageAlt: 'Fatia de lasanha assada com camadas douradas de queijo',
  },
  {
    id: 'ragu',
    course: 'primo',
    italianName: 'Tagliatelle al Ragù',
    origin: 'Bolonha',
    fact: 'Em Bolonha o ragù vai no tagliatelle — pedir “espaguete à bolonhesa” lá é quase um crime.',
    imageSrc: CHAPTER_IMAGES.tavolaRagu,
    imageAlt: 'Tagliatelle fresco com molho ragu servido em prato de louça',
  },
  {
    id: 'pizza',
    course: 'secondo',
    italianName: 'Pizza Margherita',
    origin: 'Nápoles',
    fact: 'Molho, mozzarella e manjericão: as cores da Itália servidas em círculo.',
    imageSrc: CHAPTER_IMAGES.tavolaPizza,
    imageAlt: 'Pizza margherita de forno a lenha com manjericão fresco',
  },
  {
    id: 'suppli',
    course: 'secondo',
    italianName: 'Supplì',
    origin: 'Roma',
    fact: 'O bolinho de arroz que esconde a mozzarella derretida — os romanos chamam de “telefone”.',
    imageSrc: CHAPTER_IMAGES.tavolaSuppli,
    imageAlt: 'Supplì dourados e crocantes em prato',
  },
  {
    id: 'cicchetti',
    course: 'secondo',
    italianName: 'Cicchetti',
    origin: 'Veneza',
    fact: 'As tapas dos bacari de Veneza: pede um de cada e chama de jantar.',
    imageSrc: CHAPTER_IMAGES.tavolaCicchetti,
    imageAlt: 'Tábua de cicchetti variados sobre fatias de pão',
  },
  {
    id: 'tiramisu',
    course: 'dolce',
    italianName: 'Tiramisù',
    origin: 'Treviso',
    fact: 'O nome quer dizer “puxa-me para cima” — e depois da primeira colherada você entende.',
    imageSrc: CHAPTER_IMAGES.tavolaTiramisu,
    imageAlt: 'Fatia de tiramisù polvilhada com cacau em prato branco',
  },
  {
    id: 'gelato',
    course: 'dolce',
    italianName: 'Gelato',
    origin: 'Itália inteira',
    fact: 'Pesquisa rigorosa da família: dois gelatos por dia é o mínimo técnico em Roma.',
    imageSrc: CHAPTER_IMAGES.tavolaGelato,
    imageAlt: 'Cones de gelato coloridos segurados em frente ao canal',
  },
  {
    id: 'cannoli',
    course: 'dolce',
    italianName: 'Cannoli',
    origin: 'Do sul da Itália',
    fact: 'Casca crocante, ricotta doce — a regra é que o recheio só entra na hora de servir.',
    imageSrc: CHAPTER_IMAGES.tavolaCannoli,
    imageAlt: 'Cannoli recheados de ricotta polvilhados com açúcar',
  },
  {
    id: 'pannaCotta',
    course: 'dolce',
    italianName: 'Panna Cotta',
    origin: 'Piemonte',
    fact: '“Creme cozido” que balança na hora certa — a sobremesa mais elegante da mesa.',
    imageSrc: CHAPTER_IMAGES.tavolaPannaCotta,
    imageAlt: 'Panna cotta branca com coulis de frutas vermelhas',
  },
  {
    id: 'espresso',
    course: 'caffe',
    italianName: 'Espresso',
    origin: 'Itália inteira',
    fact: 'Cappuccino só de manhã. Depois do almoço, os italianos vão te olhar torto.',
    imageSrc: CHAPTER_IMAGES.tavolaEspresso,
    imageAlt: 'Xícara de espresso com crema em mesa de café italiano',
  },
];
