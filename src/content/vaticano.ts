import { CHAPTER_IMAGES, type ResponsiveImage } from './chapters';

export type VaticanoGroupId = 'basilica' | 'musei' | 'ancora';

export interface VaticanoPlace {
  readonly id: string;
  readonly name: string;
  readonly image: ResponsiveImage;
  readonly alt: string;
  readonly fact: string;
  readonly group: VaticanoGroupId;
}

export const VATICANO_GROUPS: readonly { id: VaticanoGroupId; title: string }[] = [
  { id: 'basilica', title: 'A Basílica' },
  { id: 'musei', title: 'Os Museus' },
  { id: 'ancora', title: 'E ainda' },
];

export const VATICANO_PLACES: readonly VaticanoPlace[] = [
  {
    id: 'praca',
    name: 'Praça e Basílica de São Pedro',
    image: CHAPTER_IMAGES.vaticanoFachada,
    alt: 'Fachada da Basílica de São Pedro com a praça e o obelisco',
    fact: 'As colunas de Bernini formam dois braços abertos — é o abraço da igreja em quem chega.',
    group: 'basilica',
  },
  {
    id: 'nave',
    name: 'Dentro da Basílica',
    image: CHAPTER_IMAGES.vaticanoNave,
    alt: 'Nave central da Basílica de São Pedro em direção ao altar',
    fact: 'No chão da nave há marcas mostrando até onde chegariam outras grandes igrejas do mundo — e todas cabem aqui dentro.',
    group: 'basilica',
  },
  {
    id: 'baldacchino',
    name: 'Baldaquino de Bernini',
    image: CHAPTER_IMAGES.vaticanoBaldacchino,
    alt: 'Baldaquino de bronze de Bernini sobre o altar papal',
    fact: 'Diz a tradição que parte do bronze veio do Panteão — são 29 metros de colunas torcidas.',
    group: 'basilica',
  },
  {
    id: 'cupola-dentro',
    name: 'A cúpula por dentro',
    image: CHAPTER_IMAGES.vaticanoCupolaDentro,
    alt: 'Vista de baixo para dentro da cúpula de Michelangelo',
    fact: 'Olhar pra cima dentro da cúpula é ver o céu desenhado em mosaico dourado.',
    group: 'basilica',
  },
  {
    id: 'pieta',
    name: 'A Pietà',
    image: CHAPTER_IMAGES.vaticanoPieta,
    alt: 'Escultura da Pietà de Michelangelo',
    fact: 'Michelangelo tinha só 24 anos quando esculpiu a Pietà — e é a única obra que ele assinou.',
    group: 'basilica',
  },
  {
    id: 'sistina',
    name: 'Capela Sistina',
    image: CHAPTER_IMAGES.vaticanoSistinaTeto,
    alt: 'Teto da Capela Sistina pintado por Michelangelo',
    fact: 'Michelangelo pintou o teto em quatro anos, de 1508 a 1512, quase sempre de pé num andaime, olhando pra cima.',
    group: 'musei',
  },
  {
    id: 'juizo',
    name: 'O Juízo Final',
    image: CHAPTER_IMAGES.vaticanoJuizoFinal,
    alt: 'Afresco do Juízo Final na parede do altar da Capela Sistina',
    fact: 'São quase 400 figuras numa parede só — Michelangelo voltou para pintá-la mais de 20 anos depois do teto.',
    group: 'musei',
  },
  {
    id: 'mapas',
    name: 'Galeria dos Mapas',
    image: CHAPTER_IMAGES.vaticanoGaleriaMapas,
    alt: 'Corredor dourado da Galeria dos Mapas nos Museus Vaticanos',
    fact: 'São 120 metros de mapas pintados da Itália de 1580 — o GPS da época, em afresco.',
    group: 'musei',
  },
  {
    id: 'atenas',
    name: 'Escola de Atenas',
    image: CHAPTER_IMAGES.vaticanoEscolaAtenas,
    alt: 'Afresco Escola de Atenas de Rafael',
    fact: 'Rafael colocou os filósofos gregos numa escola imaginária — e se desenhou ali no canto.',
    group: 'musei',
  },
  {
    id: 'scala',
    name: 'A escada em espiral',
    image: CHAPTER_IMAGES.vaticanoScala,
    alt: 'Escada em espiral de Momo vista de cima nos Museus Vaticanos',
    fact: 'A espiral desce em caracol duplo: quem sobe e quem desce nunca se cruzam.',
    group: 'musei',
  },
  {
    id: 'guardia',
    name: 'Guarda Suíça',
    image: CHAPTER_IMAGES.vaticanoGuardia,
    alt: 'Guarda Suíça em uniforme azul, vermelho e amarelo',
    fact: 'O exército mais velho do mundo ainda em serviço: protege o Papa desde 1506.',
    group: 'ancora',
  },
  {
    id: 'noite',
    name: 'São Pedro à noite',
    image: CHAPTER_IMAGES.vaticanoNoite,
    alt: 'Basílica de São Pedro iluminada durante a noite',
    fact: 'À noite a praça esvazia e a cúpula acesa vira o farol de Roma inteira.',
    group: 'ancora',
  },
];
