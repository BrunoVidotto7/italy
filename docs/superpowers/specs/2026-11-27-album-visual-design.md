# Itália em Família — Visual "Álbum de fotos" — Design

**Data:** 2026-11-27
**Branch:** `familia-roma-veneza` (continua em cima de `1e7a483`)
**Status:** Aprovado (atualizado com a seção grande do Vaticano e as fotos novas)
**Substitui:** a §6 ("Visual") de `2026-11-27-familia-roma-veneza-design.md` e
os trechos visuais da abertura e do epílogo desse documento. Conteúdo,
seções, fotos, dados da viagem e interações continuam valendo.

Mockups de referência (abrir no navegador; as imagens usam `/files/<nome>.webp`,
que são cópias de `public/images/`):
`docs/superpowers/specs/mockups/2026-11-27-album/`
- `visual-style.html`: as 3 direções; **A · Álbum** foi a escolhida.
- `album-site.html`: abertura, Roma, comida e final no estilo álbum.
- `animacoes.html`: 6 animações; **1, 4 e 6** foram as escolhidas.
- `final.html`: o final no celular, **aprovado pelo Bruno** ("ficou legal").

---

## 1. Intenção e o porquê

O site ficou pronto, mas o Bruno achou **"muito chique, muito minimalista"**. A
família dele é **"super simples"**, e o site **não pode lembrar coisa chique**.
Ao mesmo tempo, ele pediu que **impressione** a família e que tenha
**animações, para ficar divertido e bem feito**. E a família vai abrir **no
celular**.

Então o site precisa impressionar pelo **movimento, pelo capricho e pela
brincadeira**, não pelo luxo. A referência é um **álbum de fotos feito em casa**:
fotos reveladas com fita adesiva, letra de caneta, papel quadriculado, bilhetes
e adesivos.

## 2. Objetivos, não-objetivos e anti-objetivos

### Objetivos
- O site inteiro com cara de **álbum de fotos de família**, da abertura ao final.
- **Três animações principais** (escolha do Bruno):
  1. **Fotos que caem e grudam**: as fotos caem na página, quicam e a fita
     "prende" cada uma, conforme a pessoa rola.
  2. **Aviãozinho no mapa**: um avião risca o caminho São Paulo → Roma → Veneza
     num mapa desenhado à mão.
  3. **Confete no "Sim"**: chuva de confete, carimbo "APROVADO!" batendo na tela.
- O final fica **igual ao mockup `final.html`** (ver §5.6).
- **Celular primeiro**: tudo pensado e conferido primeiro numa tela de ~390px,
  com toque.
- As brincadeiras atuais continuam (moeda na Trevi, 551 degraus, gôndola,
  comanda do jantar, "Não" que foge), agora com o visual de álbum.

### Não-objetivos
- Sem seção nova: mesmas seções, mesmos pratos e mesmos dados da viagem. As
  únicas mudanças de conteúdo são as fotos novas (§5.7) e o Vaticano maior
  (§5.5).
- Sem novas bibliotecas: continua React + GSAP + Lenis + Tailwind. As animações
  usam GSAP/CSS/SVG.
- Sem mexer na `main`. Sem publicação.

### Anti-objetivos (falha mesmo funcionando)
- **Parecer chique**: letra serifada fina (Bodoni, Cormorant), dourado, fundo
  escuro "cerimonial", linhas finas de prancha técnica, numeração romana,
  títulos e rótulos em italiano/latim rebuscado ("Prancha II.B", "CODEX ·
  ITALIA", "VIAGGIO APPROVATO", "Comanda della famiglia").
- **Parecer simples demais**: o Bruno reprovou a versão parada do álbum. Cada
  seção precisa de movimento.
- **Quebrar no celular**: texto cortado, elemento fora da tela, botão pequeno
  demais para o dedo, "Não" que não foge ao toque, animação travando.
- **Desrespeito religioso** (continua valendo): humor nunca sobre o sagrado.

## 3. Restrições

- Mesma base de código e mesma estrutura de seções (`fede`, `roma`,
  `creazione`, `vaticano`, `venezia`, `tavola`, `epilogo`).
- Cores e fontes centralizadas em `src/styles/tokens.css`; fontes carregadas em
  `index.html` (Google Fonts, como hoje).
- `prefers-reduced-motion` respeitado: com movimento reduzido, as fotos já
  aparecem no lugar, o avião e o título aparecem prontos, sem confete (o
  carimbo e o cartão de embarque aparecem direto).
- `npm run check` precisa passar.
- Carregamento: nenhuma foto pode "pipocar" no meio da rolagem (regra que já
  vale). As fotos que caem já estão carregadas; a animação é só de posição.

## 4. Abordagens

| | Abordagem | Trade-off |
|---|---|---|
| **1 ✔** | **Trocar a roupa do site inteiro na mesma branch**: cores, letras, fundo, molduras, textos e as três animações em todas as seções. | Resolve o "chique" por inteiro. Mexe em quase todas as telas, então é mais trabalho e os testes de texto/estrutura precisam ser atualizados. |
| 2 | Só pôr o álbum por cima (fotos em polaroid + animações), mantendo títulos, cores, abertura e letras atuais. | Mais rápido, mas o ar chique fica nas letras, no bege de caderno, nos títulos em italiano e no desenho técnico. |

**Escolhida: 1** (Bruno).

## 5. O que muda

### 5.1 Base visual (todas as seções)
- **Fundo:** papel bege claro com quadriculado fino (como nos mockups,
  `#f4ecdc` com linhas `#e3d6bd`). Sem seções escuras.
- **Fontes:** títulos e textos à mão em **Caveat** (já carregada) e **Caveat
  Brush** (nova) para os destaques fortes (pergunta final, "Sim!!!", carimbo);
  texto corrido em **Nunito** (nova), redonda e fácil de ler. Saem Bodoni Moda,
  Cormorant Garamond, DM Sans e Bad Script.
- **Cores:** vermelho tomate `#c0392b`/`#b23a26` (títulos, botões), verde
  `#1f8a4c`/`#6b8f3a`, amarelo `#f2c94c`, azul `#1f6fa8`, tinta marrom
  `#3b2f22`. Sai o dourado.
- **Fotos:** todas viram **fotos reveladas**: borda branca, sombra, fita
  adesiva colorida (amarela, verde ou rosa) no topo, legenda escrita à mão
  embaixo, levemente tortas. Vale para galerias, cards de comida e fotos
  soltas. Ao tocar/passar o mouse, a foto endireita e sobe um pouco.
- **Bilhetes amarelos** (post-it) para curiosidades e frases.
- **Rabiscos** em SVG feitos à mão (estrela, coração, ondinha, seta) como
  decoração leve, sem exagero.
- **Botões:** formato de "mancha de caneta" arredondada, letra à mão, grandes
  (alvo de toque de pelo menos 44px).
- **Some o visual técnico:** linhas finas, "Prancha", coordenadas, numeração
  romana nos títulos, e os rótulos "CODEX · ITALIA" e "Navegação das
  pranchas". A navegação lateral vira algo simples (pontinhos ou nomes das
  cidades) e o `aria-label` vira "Navegação do site".

### 5.2 Textos
- *Minha decisão (o Bruno não escolheu):* **português do dia a dia**, com
  **algumas palavras italianas fáceis e divertidas** ("Ciao!", "Mamma mia!",
  "Grazie", "Andiamo!"). Títulos de seção em português: "Roma", "Vaticano",
  "Veneza", "Hora de comer!", e o nome do monumento como a família fala
  ("Fonte de Trevi", "Coliseu", "Panteão").
- Trocas fixas: "La Tavola" → **"Hora de comer!"**; "Comanda della famiglia" →
  **"O pedido da família"**; "VIAGGIO APPROVATO" → **"APROVADO!"**; "Benvenuti
  in Italia" → **"Nossa viagem pra Itália!"**.
- Frases curtas e calorosas, como nos mockups ("Tem igreja em cada esquina!",
  "Lá, macarrão é coisa séria.").
- *Minha decisão:* as **orações** ficam, mas **em português**, em bilhetes
  amarelos ("Não tenham medo!" — São João Paulo II; "Paz e bem" — São
  Francisco; Pai-Nosso e Ave-Maria em trecho curto). Sai o latim e a tradução
  ao passar o mouse.

### 5.3 Animação "fotos que caem e grudam" (todas as seções com fotos)
- Quando um grupo de fotos entra na tela, cada foto cai de cima, quica de leve,
  termina torta no lugar e a fita aparece "colando" (mockup `animacoes.html`,
  quadro 1). As fotos caem uma depois da outra (~0,3 s de intervalo, ~0,9 s
  cada).
- Uma vez só por foto (não repete ao rolar de volta).
- No celular, no máximo ~3 fotos animando juntas, para não travar. *Minha
  decisão:* em grupos maiores (galerias de 4 a 6), as fotos caem em levas
  seguidas, de 3 em 3, e todas caem.
- Feito com a coreografia/ScrollTrigger que já existe
  (`src/lib/codexChoreography.ts`) ou um hook compartilhado, sempre com limpeza
  no unmount.

### 5.4 Abertura (`fede`) com o aviãozinho no mapa
- *Minha decisão:* sai o desenho de São Pedro em traço (`SanPietroCanvas`,
  `sanPietroGeometry`), que é a parte mais "séria" do site.
- Entra: título **"Nossa viagem pra Itália!"** escrito à mão (aparece da
  esquerda para a direita), uma frase curta ("A primeira vez da família na
  Europa…"), e um **mapa desenhado à mão** onde um **aviãozinho risca a linha
  tracejada São Paulo → Roma → Veneza**, com os nomes das cidades à mão
  (mockup `animacoes.html`, quadro 4). Começa quando o preloader sai.
- Uma foto grande da Praça São Pedro em polaroid e um bilhete amarelo com uma
  frase de santo completam a abertura (mockup `album-site.html`).
- Botão "Começar o passeio" rola até Roma.
- No celular, o mapa ocupa a largura da tela e fica legível.
- *Minha decisão:* tocar no mapa faz o avião voar de novo (a abertura tinha uma
  interação de toque na cúpula, que sai junto com o desenho). Por isso o voo é
  uma timeline GSAP que pode ser reiniciada, não uma animação de uma vez só.
- *Minha decisão:* a letra que "se escreve sozinha" fica **só** no título da
  abertura e nos nomes e na pergunta do final, como nos mockups aprovados. Os
  títulos das outras seções só aparecem com um pulinho rápido.
- O preloader ganha o mesmo visual (papel quadriculado, letra à mão, ex.:
  "Arrumando as malas…").

### 5.5 Seções do meio
- **Roma, Vaticano, Veneza:** mesmas interações, fotos novas (§5.7), com o visual de álbum
  e as fotos que caem. *Minha decisão:* os desenhos técnicos em SVG
  (`ColosseumElevation`, `PantheonSection`, `VeniceFoundation`,
  `RialtoBridgeElevation`) e os "ledgers" de números (`StudyLedger`) **saem**,
  porque são exatamente o "linha fina de prancha técnica". As curiosidades que
  estavam neles viram bilhetes amarelos curtos.
- **Criação de Adão:** fica (decisão anterior do Bruno). *Minha decisão:* a
  interação atual continua (as duas mãos se aproximando no botão "Aproximar o
  Instante", que passa a se chamar algo simples como "Aproximar as mãos"); só
  troca a roupa: a cena fica dentro de uma moldura de foto grande com fita e
  legenda à mão, e a nota vira bilhete amarelo.
- **Vaticano, seção grande (pedido do Bruno: "uma sessão inteira do Vaticano,
  com as fotos mais lindas"):** 13 lugares, cada um com sua foto (§5.7), em três
  blocos de polaroids que caem:
  - **A Basílica:** Praça e Basílica de São Pedro · Dentro da Basílica ·
    Baldaquino de Bernini · A cúpula por dentro · A Pietà;
  - **Os Museus:** Capela Sistina · O Juízo Final · Galeria dos Mapas · Escola
    de Atenas · A escada em espiral;
  - **E ainda:** Guarda Suíça · São Pedro à noite.
  - *Minha decisão:* a "Praça São Pedro" e a "fachada" viram uma foto só
    ("Praça e Basílica"), porque nenhuma foto da praça vista do chão ficou
    bonita (grades e telão na frente).
  - *Minha decisão:* tocar numa polaroid abre um bilhete com uma curiosidade
    curta daquele lugar (um bilhete aberto por vez); isso substitui a fileira de
    botões de lugares de hoje.
  - A subida dos 551 degraus continua e termina mostrando "A vista lá de cima"
    (foto da praça vista da cúpula).
  - O bilhete do Pai-Nosso fica nesta seção.
- **Moeda na Trevi, 551 degraus, gôndola:** mesma mecânica, botões e textos no
  novo estilo. O contador dos degraus em letra à mão grande.
- **Hora de comer!:** cards de comida viram polaroids com legenda à mão e um
  adesivo de curiosidade. "O pedido da família" vira um bloquinho de garçom
  (papel pautado, letra à mão).

### 5.6 Final (`epilogo`), igual ao mockup `final.html`
- Fundo de álbum (sai o fundo escuro "cerimonial"), polaroids nos cantos
  (Trevi, gelato, carbonara, Veneza) e rabiscos (estrela, coração).
- No meio, uma **folha de caderno pautada** com fita no topo:
  - "Regina, Carmen, Brenda e Mario…" escrito à mão, aparecendo aos poucos;
  - depois **"vocês topam conhecer a Itália com a gente?"** em Caveat Brush
    vermelho, com "Itália" em verde.
- Aparecem os botões:
  - **"Sim!!!"**: mancha vermelha grande, ganha um círculo amarelo desenhado em
    volta e fica balançando de leve; seta azul "↑ toca aqui, vai!".
  - **"não…"**: pequeno, tracejado, cinza. A cada toque/passada do mouse **pula
    para outro lugar** dentro da folha (sem ficar em cima do "Sim"), **encolhe
    um pouco** e mostra uma piada embaixo, em vermelho ("Ei, volta aqui!",
    "Tem carbonara, hein…", "A Nonna vai ficar triste", "Não vale fugir!",
    "Pensa no gelato…", "Esse botão tá quebrado"). Usa `runawayPosition` e as
    regras de toque que já existem.
- Ao tocar em **"Sim!!!"**: chuva de confete (verde, branco, vermelho,
  amarelo), o carimbo **"APROVADO!"** bate na tela, um aviãozinho cruza a tela
  e sobe de baixo um **cartão de embarque da família**:
  - faixa vermelha "GRU → FCO · 10 dias de Itália!";
  - "Cartão de embarque da família": Quem vai: Regina, Carmen, Brenda e Mario ·
    Ida: 18 de fevereiro · Roma + Vaticano: 19 a 25 de fevereiro · Veneza: 26 a
    28 de fevereiro · Volta: 1º de março, em casa;
  - rodapé "Arrumem as malas!".
  - A folha com a pergunta fica esmaecida atrás.
- Dados vêm de `src/content/personal.ts` (já tem tudo). O cartão de embarque
  substitui o `ItinerarySchematic`. O confete pode reaproveitar
  `CelebrationCanvas` com as cores novas ou ser DOM/CSS, o que for mais leve
  no celular.

### 5.7 Fotos (aprovadas pelo Bruno)
- O Bruno revisou e aprovou um conjunto novo de fotos, todas de originais
  grandes (3.000 a 20.000 px) e nítidas, de licença livre (Wikimedia Commons e
  Pexels). Escolhas e dados de origem: `.superpowers/photos/picks.json` +
  `.superpowers/photos/candidates.json` (fora do git; os créditos vão para
  `public/images/CREDITS.md`).
- 40 fotos: Roma 7 (Coliseu, Panteão, Trevi, Trastevere, Santa Maria Maggiore,
  São João de Latrão, Santa Maria in Trastevere), Criação de Adão (2 recortes:
  mão de Adão e mão de Deus, do scan de 6720 px), Vaticano 13 (lista em §5.5),
  Veneza 5, comida 13.
- **Equilíbrio de resolução (escolha do Bruno: "B · tamanho certo"):** o Bruno
  viu que arquivo grande demais encolhido pelo navegador fica serrilhado e com
  cara estranha. Então cada foto vai em **três larguras (640, 1080 e 1600 px)**,
  WebP, redução de qualidade alta (Lanczos), **sem nitidez extra e sem
  suavização**, e a página usa `srcset` + `sizes` para o navegador baixar a
  largura mais próxima do tamanho real na tela. Nunca ampliar: se o original
  (ou o recorte) for menor que uma largura, ela não é gerada.
- A tela de carregamento pré-carrega a mesma largura que a página vai usar
  (mesmo `srcset`/`sizes`), para não baixar duas vezes.

## 6. Testes e verificação

- `npm run check` verde.
- Testes atualizados para os novos textos e a nova estrutura (os testes de
  comportamento das interações continuam valendo).
- Novos testes de comportamento: o "não…" muda de posição a cada toque e mostra
  uma piada; o "Sim!!!" mostra o carimbo e o cartão de embarque com as datas
  certas; com movimento reduzido, as fotos já estão no lugar e não há confete;
  as animações são limpas ao desmontar.
- Teste de conteúdo: nenhum texto visível contém `Prancha`, `CODEX`,
  `VIAGGIO APPROVATO`, `Comanda della famiglia` ou as palavras proibidas do
  design anterior.
- **Conferência visual no celular (~390×844) primeiro**, depois desktop, com
  capturas de cada seção e do final antes e depois do "Sim".

## 7. Decisões tomadas por mim (Devin), para o Bruno conferir

- Textos em português do dia a dia com algumas palavras italianas fáceis.
- Orações em português, em bilhetes amarelos; sai o latim.
- Sai o desenho de São Pedro; a abertura é o título + mapa com aviãozinho.
- Saem os desenhos técnicos (Coliseu, Panteão, fundações de Veneza, Rialto) e
  os quadros de números; as curiosidades viram bilhetes.
- Fontes Caveat, Caveat Brush e Nunito; paleta tomate/verde/amarelo/azul.
- Vaticano: Praça e fachada numa foto só; tocar na polaroid abre o bilhete da
  curiosidade; três blocos (Basílica, Museus, E ainda).
- O cartão de embarque substitui o esquema de itinerário atual.
- Preloader no mesmo estilo ("Arrumando as malas…").
- Criação de Adão mantém a interação, só muda a moldura.
- Tocar no mapa da abertura faz o avião voar de novo.
- Letra que se escreve sozinha só na abertura e no final.
- Fotos de galerias grandes caem em levas de 3 no celular.

## 8. O que fica para o builder

- Ângulos, posições e tamanhos exatos das polaroids em cada seção.
- Timing fino das animações (dentro do descrito em §5.3, §5.4 e §5.6).
- Texto exato de cada seção, seguindo §5.2.
- Formato exato da navegação lateral simplificada.
- Se uma animação pesar no celular, simplificar (menos fotos animadas, menos
  confete) antes de tirar.
