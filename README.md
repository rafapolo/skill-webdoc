# webdoc

Skill para agentes de código (Claude Code e compatíveis com `SKILL.md`) que transforma um site de dados, seja mapa, cena 3D, grafo ou mural, num **webdoc**: um filme de até 2 minutos que roda dentro do próprio site e conta o que aqueles dados mostram.

Irmã da [platonizar](https://github.com/rafapolo/skill-platonizar): a webdoc faz o filme; a platonizar faz a plataforma em volta dele (o canto onde fica o ▶ Tour, o celular, o build, os testes).

## O que sai

- **Até 120 s**, com faixas de cinema, legenda curta e câmera que não para. O teto é conferido em código.
- **Fatos próprios.** Cada número é calculado dos dados, conferido por uma segunda via e buscado na web. Se não aparece publicado, fica registrado "não achei publicado", nunca "inédito".
- **Números vivos.** A legenda conta os dados carregados na página, e o motor recusa algarismo digitado à mão.
- **Canto**: ▶ Tour · Sobre · ♪ · PT|EN, nessa ordem, em cima à direita; some durante o filme.
- **Cliques travados.** Durante o filme só valem Esc (sair), espaço (pausar) e M (som). Esc devolve o site como estava.
- **Música gerada na hora**, sem arquivo e sem voz:
  - os elementos à vista são a partitura, e a classe de cada um escolhe o timbre;
  - o zoom abre as camadas (cama, ritmo, baixo, melodia);
  - cada fato toca o seu número, e uma série vira melodia.
- **Português e inglês** em todas as cenas.

## Como o trabalho anda

1. O agente lê o site e garimpa cerca de 12 fatos.
2. Propõe um roteiro de 8 a 10 cenas e **para para você aprovar**. É a única parada.
3. Monta moldura, câmera e som, e testa em navegador de verdade.
4. Entrega o tour com `design/achados.md` e `design/tour.md`. Publica só se você pedir.
5. Se você pedir, exporta o filme em MP4, com som, pelo `assets/exporta.ts` e o ffmpeg. Fica no seu disco, fora da web.

## Instalar

```bash
ln -s "$(pwd)/skills/webdoc" ~/.claude/skills/webdoc
```

Rode na raiz deste repositório. Depois, no projeto do site, peça "faça um webdoc deste site" ou use `/webdoc`.

## Estrutura

```
skills/webdoc/
├── SKILL.md              método, decisões fixas e lições
├── assets/               o que se copia para o site
│   ├── tour.js           motor: relógio único, moldura, trava, câmera, conferidor do roteiro
│   ├── som.js            motor de som: elementos à vista, zoom, fatos
│   ├── tour.css          a moldura; cores e letras em variáveis
│   ├── canto.html        ▶ Tour · Sobre · ♪ · PT|EN, a ordem do canto
│   ├── canto.css         o ▶ Tour e o ♪ sobre a base da platonizar
│   ├── demo.html         demonstração, com dados falsos
│   ├── demo.js           exemplo de adaptador e de tema sonoro
│   └── tour.test.ts      suíte-gabarito
└── references/
    ├── achados.md        gabarito dos fatos
    ├── som.md            como a tela vira partitura
    └── exemplos.md       webdocs existentes e o que aprender com cada um
```

Cada site escreve só três coisas: o **adaptador** (câmera, estado, elementos à vista, valores), o **roteiro** e o **tema** sonoro.

## Testar

Requer [Bun](https://bun.sh).

```bash
bun install
bun run preparar     # baixa o chromium do Playwright
bun run test
```

Para testar um site: exponha os ganchos descritos no `SKILL.md` e rode com `TOUR_URL=http://localhost:PORTA/ bun run test`.

Para ver a demo: `bun run demo` e abra `/demo.html?tour=1`.

## Limites

- A demo usa canvas 2D. O adaptador já rodou num site MapLibre com camada three.js ([petroleo](https://github.com/rafapolo/petroleo)), com WebGL por software; falta celular de verdade.
- Os testes garantem que há som e que ele não estoura. Se a música é boa, só o ouvido diz.

## Feito com a skill

| tour | sobre |
|---|---|
| [Petróleo](https://rafapolo.github.io/petroleo/tour/) | o petróleo e o gás do Brasil em cerca de 92 s: poços abandonados, o pré-sal, a órbita em Búzios, os leilões, os royalties e as aves |

O motor (`tour.js` e `som.js`) foi copiado sem mudança; só [`tour-petroleo.js`](https://github.com/rafapolo/petroleo/blob/main/tour-petroleo.js) e as variáveis do CSS são do site.

## Webdocs que deram origem à skill

| tour | sobre |
|---|---|
| [Atlas do tocador](https://tocador.cc/atlas/tour/) | 79 mil faixas de música num mapa em que o que soa parecido fica perto |
| [Geoglifos na Amazônia](https://xn--2dk.xyz/dataviz/geoglifos-amazonia/?tour=1) | as valas geométricas do Acre e o desmatamento em volta |
| [Cantography](https://cantography.ch/?tour=1) | a Suíça feita das suas empresas, uma luz por prédio |
| [Brasiliana Fotográfica](https://xn--2dk.xyz/brasiliana/tour/) | o mural do acervo histórico |
| [Chão](https://rafapolo.github.io/chao/?tour=1) | o que se planta e se cria em cada município |
| [Rios do Brasil](https://rodado.xyz/plataformas/rios-do-brasil/?tour=1) | a água, as secas e as barragens |
| [Electra](https://rodado.xyz/plataformas/electra/?tour=pt) | o sistema elétrico brasileiro |
| [Basel](https://rafapolo.github.io/basel/?tour=1) | um ano da cidade em 2 minutos, em 3D |

Estes são anteriores e variam em duração, ponteiro e trava; a skill fixa as regras daqui em diante.
