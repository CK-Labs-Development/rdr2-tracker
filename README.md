# RDR2 — Diário de Extras

Tracker pessoal e estático (HTML/CSS/JS puros, sem servidor e sem dependências) para acompanhar **tudo que existe além da história principal** do Red Dead Redemption 2: desafios, missões de estranhos, solicitações de itens dos companheiros, colecionáveis, caça e pesca especiais, acampamento, compêndio e cavalos.

## Como usar

- **Local**: dê dois cliques em `index.html` — funciona direto do disco.
- **Online**: pela URL do GitHub Pages deste repositório.

O progresso é salvo automaticamente no `localStorage` **do navegador em que você marcou** — cada aparelho tem o seu. Para levar o progresso de um aparelho a outro (ou fazer backup), use **Exportar progresso** / **Importar** no topo.

## Política anti-spoiler

- Defina o seu **Capítulo atual** no topo. Tudo que pertence a capítulos à frente aparece **LACRADO** (`? ? ?`), mostrando apenas a janela neutra de disponibilidade (ex.: "Cap. 4+").
- **Quebrar lacre** revela um item individual, mediante confirmação. Avançar o capítulo no seletor abre os lacres alcançados automaticamente.
- **Categorias abertas** (decisão do dono deste save): *Solicitações de Itens* e *Caça & Pesca* nunca ficam lacradas.
- As janelas de perdíveis dizem **quando** algo fecha, nunca **por quê** — o motivo é spoiler.
- No `js/data.js`, os itens de capítulos futuros têm nome/NPC **codificados em base64 de propósito**, para que editar o arquivo não estrague a surpresa. Não decodifique se não quiser spoiler.

## Sobre os dados

As listas foram pré-populadas por IA a partir do conhecimento do jogo + fontes públicas, e **podem conter imprecisões** — itens com a etiqueta `conferir` têm confiança média. Corrija marcando de forma diferente no app ou editando `js/data.js` (estrutura autoexplicativa; `avail` = capítulo em que surge, `until` = último capítulo da janela, `count` = contador com máximo).

A lista de animais do compêndio traz as espécies principais (o jogo tem 178 entradas); adicione as que faltarem se fizer questão da contagem exata.

Fontes consultadas na verificação:
- [RDR2.org — Item Requests Guide](https://www.rdr2.org/guides/item-requests-guide/)
- [PowerPyx — Stranger Missions Walkthrough](https://www.powerpyx.com/red-dead-redemption-2-stranger-missions-walkthrough/)
- [GTABase — Strangers](https://www.gtabase.com/red-dead-redemption-2/strangers/)
- [GameSpot — Best Horse Locations](https://www.gamespot.com/articles/red-dead-2-best-horse-locations-where-to-find-the-/1100-6462865/)

## Estrutura

```
index.html        casco do app
css/style.css     tema RDR2 dark (preto-couro / creme / vermelhão / ouro)
js/data.js        conteúdo do jogo (futuro cifrado em base64)
js/app.js         lógica: estado, lacres, radar de perdíveis, export/import
docs/wireframes/  wireframe aprovado que originou o layout
CONTEXT.md        glossário do domínio do projeto
```
