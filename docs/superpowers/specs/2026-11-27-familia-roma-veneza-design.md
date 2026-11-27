# Itália em Família — Roma, Vaticano e Veneza — Design

**Data:** 2026-11-27
**Branch:** `familia-roma-veneza` (a partir de `main` @ `922dcb1`)
**Status:** Aprovado

---

## 1. Intenção e o porquê

A `main` é um convite romântico e minimalista do Bruno para a Isabela (90 dias na
Itália, Palermo como morada). Esta branch transforma o mesmo site em uma
**surpresa para a família**: uma viagem a Roma, ao Vaticano e a Veneza, que para
eles é a **primeira vez na Europa**.

O público muda, então o tom muda:

- de **caderno de arquitetura renascentista** (Da Vinci, proporção, silêncio) para
  uma **Itália católica, calorosa e divertida**: fé, Vaticano, igrejas de Roma,
  comida italiana e o encantamento de pisar na Europa pela primeira vez;
- de **minimalista** para **mais cheio de vida**: mais cor, mais foto, mais
  brincadeira, sem virar cartão-postal brega.

O final continua sendo uma **revelação com o botão "Não" que foge**: o site
parece um passeio pela Itália e, no fim, revela que a família vai mesmo.

## 2. Objetivos, não-objetivos e anti-objetivos

### Objetivos
- Ficam só **Roma e Veneza**, mais uma **página nova do Vaticano** e uma
  **seção própria de comida**.
- **A abertura deixa de ser Da Vinci** e passa a ser Vaticano / Itália católica.
- **Seção de comida com fotos novas, lindas e apetitosas**, com pratos de toda a
  Itália: carbonara, lasanha, outras massas, pizza e doces.
- **A Criação de Adão continua** (decisão do Bruno) e passa a abrir o Vaticano.
- O final revela a viagem para a família, com o "Não" que foge.
- Cada seção tem uma interação divertida (ver §5).

### Não-objetivos
- Sem backend, sem formulário, sem envio de e-mail, sem integração de reserva.
- Sem novas bibliotecas de animação ou framework (continua React + GSAP + Lenis +
  Tailwind).
- Sem áudio automático.
- Sem mudar a `main`: o site da Isabela continua intacto lá.
- Sem publicação/deploy: a entrega é a branch pronta; publicar fica com o Bruno.

### Anti-objetivos (falha mesmo funcionando)
- **Desrespeito religioso:** nenhuma piada com sacramento, santo, Papa ou imagem
  sacra. O humor fica nas situações de família (fila, comida, fotos, perder o
  grupo), nunca na fé.
- **Brega de lojinha de souvenir:** nada de bandeira tricolor em tudo, clipart,
  emoji como decoração ou confete arco-íris neon.
- **Comida feia:** foto escura, borrada, de prato genérico ou de banco de imagem
  com cara de anúncio. Comida tem que dar fome.
- **Restos do site antigo:** qualquer menção a Isabela, Zamel, Palermo, 90 dias,
  casamento, Napoli, Amalfi ou Sicília.
- **Carregamento quebrado:** imagem aparecendo no meio da rolagem ou "Não" que
  não funciona no celular (os mesmos critérios que já valem na `main`).

## 3. Restrições

- **Reaproveitar o site atual** (abordagem escolhida, §4): rolagem suave (Lenis),
  coreografia de rolagem (`src/lib/codexChoreography.ts`), preloader, galerias e
  ledgers (`src/components/studies`), Criação de Adão, botão que foge
  (`TavolaVIIIInvite` + `runawayPosition`).
- Interface em **português do Brasil**, títulos em **italiano**, como hoje.
- `npm run check` (lint, prettier, testes, build) precisa passar. O CI já roda
  esse comando.
- **Quem busca as fotos é o builder (Devin)**, pesquisando e baixando das fontes
  livres durante a implementação. O Bruno vê o resultado na conferência visual e
  pode pedir troca de qualquer foto.
- **Fotos baixadas e guardadas no projeto** (`public/images/`, WebP, largura máx.
  1600px, qualidade ~82), nunca linkadas de fora. Somente fontes de licença livre
  (Unsplash, Pexels, Wikimedia Commons com licença que permita uso). Os créditos
  ficam em `public/images/CREDITS.md` (arquivo, autor, link, licença).
- Celular primeiro: tudo precisa funcionar com toque.
- Movimento reduzido (`prefers-reduced-motion`) continua respeitado.

## 4. Abordagens

| | Abordagem | Trade-off |
|---|---|---|
| **1 ✔** | **Adaptar o site atual na branch nova**: remover as pranchas que saem, adicionar Vaticano e La Tavola, trocar a abertura e o visual. | Reaproveita rolagem, animações, preloader, galerias, botão que foge e testes já afinados. Parte do esqueleto editorial (pranchas numeradas, cabeçalhos com coordenadas) sobrevive, só que mais solto. |
| 2 | Site novo do zero, copiando peças. | Liberdade total de estilo, mas reescreve mecânica e testes que já estão prontos; muito mais trabalho para o mesmo acabamento. |

**Escolhida: 1** (Bruno). O que muda é conteúdo e tom, não a mecânica.

## 5. Estrutura do site (nova ordem)

| # | Slug | Seção | Origem |
|---|---|---|---|
| I | `fede` | **Abertura: "Benvenuti in Italia"** | substitui `TavolaIDaVinci` |
| II | `roma` | **Roma · Città Eterna** | adapta `TavolaIIRoma` |
| – | `creazione` | **Interlúdio: A Criação de Adão** | mantém `CreationOfAdamInterlude`, agora como ponte para o Vaticano |
| III | `vaticano` | **Città del Vaticano** (página nova) | novo |
| IV | `venezia` | **Venezia · La Laguna** | adapta `TavolaIVVenezia` |
| V | `tavola` | **La Tavola · A Mesa Italiana** (comida) | novo |
| VI | `epilogo` | **Epílogo: a revelação** | adapta `TavolaVIIIInvite` |

O epílogo é **liberado ao chegar em La Tavola (V)**, no lugar de Palermo
(`src/lib/navigationState.ts`).

### I · Abertura (Vaticano / Itália católica)
- Sai: `DaVinciCanvas`, `davinciGeometry`, `davinciScene`, `LeonardoMargins`,
  `leonardoSketches`, `leonardoMargins.ts`, o Homem Vitruviano e a malha áurea.
- Entra: um **desenho animado em traço da Basílica de São Pedro**, com a cúpula de
  Michelangelo e a colunata de Bernini abraçando a praça. Ele se desenha aos
  poucos no carregamento e reage à rolagem, ocupando o papel que o canvas do Da
  Vinci tinha (mesmo padrão de canvas: `src/lib/canvas.ts`, limpeza no unmount).
- **Margens:** no lugar das notas espelhadas do Leonardo, frases curtas
  escritas à mão, **sem espelhamento**, em latim e italiano, com tradução em
  português ao passar o mouse ou tocar. Exemplos: *Pater noster, qui es in
  caelis*, *Ave Maria, gratia plena*, *Pace e bene* (São Francisco), *Non abbiate
  paura!* (São João Paulo II). Reaproveita a mecânica de escrita à mão
  (`src/lib/handwriting.ts`).
- Título: **BENVENUTI IN ITALIA**, com subtítulo sobre fé, mesa farta e a
  primeira vez na Europa. Botão "Começar a viagem" rola para Roma.
- Interação: tocar na cúpula **acende os sinos/luz** (troca de estado simples,
  como o "showGoldenMesh" de hoje).

### II · Roma
- Mantém Coliseu, Panteão, Trevi e Trastevere (fotos atuais) e acrescenta
  **igrejas de Roma**: Santa Maria Maggiore, São João de Latrão e Santa Maria in
  Trastevere (fotos novas).
- Texto reescrito para a família: menos tratado de arquitetura, mais "o que vocês
  vão sentir ali". Isso vale para **todo o texto**, inclusive as notas dentro das
  interações e os ledgers (ordens clássicas, Panteão). A mecânica fica e o texto
  fica caloroso, com no máximo um número curioso por item. O mesmo vale para
  Veneza.
- Interação nova: **jogar a moeda na Fontana di Trevi**. Toque na fonte, a moeda
  faz um arco e aparece um "pedido" divertido sorteado de uma lista (por exemplo,
  "voltar a Roma", "mais um gelato"). Pode substituir uma das interações atuais
  de Roma.
- Os SVGs atuais (`ColosseumElevation`, `PantheonSection`) podem ficar.

### Interlúdio · A Criação de Adão
- Permanece. Só mudam os textos que citam Napoli ("antes de Napoli") e o
  cabeçalho, que passa a apresentar a Capela Sistina como porta do Vaticano.

### III · Vaticano (página nova)
- Conteúdo: **Praça de São Pedro** (colunata), **Basílica** (cúpula, baldaquino de
  Bernini), **Pietà** de Michelangelo, **Capela Sistina** (teto e Juízo Final),
  **Museus Vaticanos** (escada em espiral de Bramante/Momo), **Guarda Suíça**.
- Fotos novas para cada um (5–6), com o mesmo padrão de galeria
  (`StudyGallery`) e ledger (`StudyLedger`).
- Interação: **"Subir a cúpula"**, **por toque** (componente autocontido, sem
  mexer na coreografia de rolagem). Cada toque sobe um lance; o contador vai até
  os 551 degraus e termina na vista de Roma lá de cima. Alternativa aceitável: um
  seletor entre os pontos do Vaticano, como o de Roma hoje.
- Tom: reverente e encantado. Nenhum humor sobre o sagrado; o humor pode estar
  em coisas como "a fila vale a pena" ou "não pode foto na Sistina, então
  guardem na memória".

### IV · Veneza
- Mantém canais, San Marco, Rialto e calli (fotos atuais), e a **Basílica de San
  Marco** ganha destaque religioso (mosaicos dourados).
- Texto reescrito no novo tom.
- SVGs atuais (`VeniceFoundation`, `RialtoBridgeElevation`) podem ficar.
  Interação sugerida extra: **passeio de gôndola** (um barquinho cruza a seção
  com a rolagem).

### V · La Tavola (comida)
- Seção própria, a mais colorida do site.
- **Pratos (fotos novas, todas lindas e apetitosas):**
  - Massas: **carbonara**, **cacio e pepe**, **amatriciana**, **lasanha**,
    **fettuccine/tagliatelle al ragù**.
  - Salgados: **pizza** (margherita), **supplì** romano, **cicchetti** de Veneza.
  - Doces: **tiramisù**, **gelato**, **cannoli**, **panna cotta**.
  - Café: **espresso / cappuccino** (com a regra "cappuccino só de manhã").
- Formato: **cartões de cardápio**, cada um com foto, nome em italiano, cidade ou
  região de origem e uma curiosidade curta e engraçada. Por exemplo: "carbonara
  de verdade não leva creme, e os romanos levam isso muito a sério".
- Interação: **"Monte o seu jantar"**. **Uma comanda só, da família toda**: escolha
  única de *primo*, *secondo* ou pizza e *dolce*, e aparece uma "comanda" divertida
  no fim. Sem salvar nada.
  Alternativa aceitável: cartões que viram ao toque para mostrar a curiosidade.
- Fotos atuais `napoli-pizza` e `napoli-gelato` podem ser substituídas por
  fotos novas, já que a regra é "todas lindas".

### VI · Epílogo (revelação para a família)
- Mesma mecânica: **revelação → pergunta → "Sim" / "Não" que foge → carimbo e
  celebração** (`TavolaVIIIInvite`, `runawayPosition`, `CelebrationCanvas`,
  `ItinerarySchematic`).
- Conteúdo em `src/content/personal.ts`, reescrito para a família:
  - destinatários, remetente, data, total de dias e fases (Roma + Vaticano,
    Veneza);
  - pergunta, por exemplo: "Vocês topam conhecer a Itália com a gente?";
  - frases do "Não" com humor de família (por exemplo: "Resposta negada pela
    nonna.", "Sem 'não' antes do tiramisù.", "O Papa já está esperando na
    praça... quer dizer, quase.");
  - carimbo, por exemplo "VIAGGIO APPROVATO".
- O itinerário continua com **duas fases fixas**: I · Roma + Vaticano e
  II · Veneza (mantém o tipo atual de `ItineraryPhase`).
- **Dados da viagem (Bruno):** viajantes **Regina, Carmen, Brenda e Mario**;
  **10 dias na Itália, de 19 a 28 de fevereiro de 2027** (sai de São Paulo em 18/02, chega lá em 19/02; sai da Itália em 28/02, chega em São Paulo em 01/03). Remetente: Bruno.
- *Minha proposta:* 7 dias em Roma + Vaticano (19–25 fev) e 3 dias em Veneza
  (26–28 fev). A divisão fica em `personal.ts` e é fácil de trocar.

## 6. Visual: de minimalista para divertido

Direção (decisão do builder dentro destes limites):
- **Paleta mais quente e viva**, partindo da atual: o pergaminho fica mais claro e
  ensolarado; entram **terracota/ocre romano**, **dourado de mosaico**, **azul
  da laguna** e um **vermelho tomate** para La Tavola. O dourado e o branco
  lembram o Vaticano sem copiar a bandeira.
- **Tipografia:** mantém a Bodoni Moda nos títulos e acrescenta mais cor e
  tamanho. Uma fonte manuscrita mais alegre pode substituir ou complementar a
  `Bad Script` nas anotações.
- **Fotos maiores e mais presentes**, com molduras de **cartão-postal / polaroid**
  levemente inclinadas, selos e carimbos de correio italiano como decoração
  (feitos em CSS/SVG, não clipart).
- Menos "linha fina de prancha técnica", mais "álbum de viagem da família".
- Paleta e fontes centralizadas em `src/styles/tokens.css`, como hoje.

## 7. O que sai do projeto

- Componentes: `TavolaIIINapoli`, `TavolaVAmalfi`, `TavolaVISicilia`,
  `TavolaVIIPalermo`, `TavolaIDaVinci`, `DaVinciCanvas`, `leonardo/*`.
- SVGs: `NapoliOvenSection`, `AmalfiContours`, `SiciliaCoastProfile`,
  `PalermoArchStudy`.
- Lib/conteúdo: `davinciGeometry`, `davinciScene`, `leonardoSketches`,
  `leonardoMargins.ts`. `handwriting.ts` fica se a abertura reaproveitar.
- Imagens: `napoli-*`, `amalfi-*`, `sicilia-*`, `palermo-*`,
  `leonardo-vitruvio.jpg`.
- Os testes dessas partes saem junto. As "impressões digitais" de DOM e canvas
  das partes que mudam são **regeneradas de propósito** nesta branch, porque a
  mudança visual é intencional.
- Textos de Preloader ("CALIBRANDO PROPORZIONI", "CODEX PRONTO") trocados para
  o novo tema.
- README atualizado para o novo site.

## 8. Testes e verificação

- `npm run check` verde.
- Testes de comportamento atualizados ou novos para: navegação (o epílogo libera
  em La Tavola), interação da moeda na Trevi, interação do Vaticano, "monte o
  seu jantar", botão que foge (os testes atuais continuam valendo), movimento
  reduzido e limpeza das animações das partes novas.
- Teste de conteúdo: nenhuma seção contém `isabela|zamel|palermo|90 dias|
  casamento|napoli|amalfi|sicília`.
- Toda imagem usada existe em `public/images` e tem entrada em `CREDITS.md`.
- Conferência visual no navegador (desktop e celular) antes de considerar pronto.

## 9. Decisões tomadas por mim (Devin), para o Bruno conferir

- Nome da branch `familia-roma-veneza`.
- Ordem: Abertura → Roma → Criação de Adão → Vaticano → Veneza → La Tavola →
  Epílogo.
- Desenho da Basílica de São Pedro no lugar do Da Vinci; orações e frases de
  santos nas margens.
- Interações: moeda na Trevi, subir a cúpula, gôndola, "monte o seu jantar".
- Lista de pratos acima.
- Paleta e estilo cartão-postal/polaroid.
- Divisão dos 10 dias: 7 em Roma + Vaticano, 3 em Veneza.
- "Subir a cúpula" por toque; comanda única da família; itinerário com duas fases.
- Todo o texto de Roma e Veneza (inclusive dentro das interações) reescrito no
  tom novo.
- Eu mesmo busco as fotos.

## 10. O que fica para o builder

- Escolha exata de cada foto, dentro das regras de licença e qualidade.
- Valores exatos de cor e qual fonte manuscrita usar.
- Geometria do desenho de São Pedro e timing das animações.
- Texto final de cada seção, seguindo o tom descrito (pt-BR, títulos em
  italiano, humor só fora do sagrado).
- Se alguma interação sugerida ficar pesada, usar a alternativa indicada na
  própria seção.
