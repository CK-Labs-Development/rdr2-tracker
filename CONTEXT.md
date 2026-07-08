# CONTEXT — Tracker de Extras do RDR2

Glossário do domínio deste projeto. Somente linguagem; sem detalhes de implementação.

## Termos

**Tracker**
: A página estática (HTML/CSS/JS, sem servidor) que monitora o progresso do jogador nos conteúdos extras do Red Dead Redemption 2 — tudo que não é missão da história principal.

**Categoria**
: Um dos oito agrupamentos de conteúdo extra rastreados: Desafios, Missões de Estranhos, Solicitações de Itens, Colecionáveis, Caça e Pesca Especiais, Acampamento, Compêndio, Estábulo.

**Desafio**
: Um dos 9 desafios do jogo (ex.: Bandido, Explorador, Herborista), cada um com 10 níveis progressivos. O tracker registra o nível atual em cada desafio.

**Missão de Estranhos**
: Missão secundária oferecida por NPCs fora da história principal (marcadas com "?" no jogo).

**Solicitação de Itens**
: Pedido feito por um companheiro de acampamento ao Arthur (ex.: um relógio de bolso, uma erva específica). Não confundir com pedidos de caça do correio, que pertencem a Caça e Pesca Especiais.

**Colecionável**
: Item de coleção espalhado pelo mapa: mapas de tesouro, cartas de cigarro, ossos de dinossauro, entalhes em rocha, apanhadores de sonhos.

**Caça e Pesca Especiais**
: Animais lendários, peixes lendários e pedidos de caça (os cartazes do correio).

**Acampamento**
: Contribuições, melhorias do livro-razão e receitas/bolsas do Pearson que dependem de peles perfeitas.

**Compêndio**
: Registro de animais, plantas, peixes e armas catalogados no jogo, rastreado item a item em listas completas com busca/filtro.

**Estábulo**
: Categoria que rastreia os cavalos especiais/raros do jogo e registra quais o jogador possui.

**Capítulo Atual**
: O ponto da história em que o jogador está, configurado manualmente no tracker. Controla a política anti-spoiler.

**Política Anti-Spoiler ("oculto + revelar por item")**
: Conteúdo vinculado a capítulos além do Capítulo Atual aparece apenas como contagem de itens ocultos ("???"). Cada item oculto pode ser revelado individualmente por ação explícita do jogador. Nunca se exibe automaticamente nome, NPC ou descrição de conteúdo futuro.

**Em Mãos**
: Estado intermediário de uma Solicitação de Itens: o item já foi obtido pelo jogador, mas ainda não foi entregue a quem pediu. Ciclo completo: Pendente → Em Mãos → Entregue.

**Categoria Aberta**
: Categoria em que o jogador desativou a Política Anti-Spoiler por decisão explícita — todos os itens ficam visíveis independentemente do Capítulo Atual. (Decididas até agora: Solicitações de Itens e Animais Lendários.)

**Janela (de disponibilidade)**
: Intervalo de capítulos em que um conteúdo perdível pode ser feito (ex.: "Cap. 2–4"). Exibida de forma neutra, sem explicar o motivo do fechamento — o motivo é spoiler.

**Perdível (missable)**
: Conteúdo cuja Janela se fecha permanentemente com o avanço da história.
