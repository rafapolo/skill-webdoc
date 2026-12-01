---
name: webdoc
description: Cria um webdoc, o tour cinematográfico de até 2 minutos de um site de dados (mapa, 3D, grafo, mural), com fatos calculados e conferidos, câmera de cinema, cliques travados e música gerada na hora a partir dos elementos na tela e do zoom. Use quando o usuário pedir webdoc, tour, tour cinematográfico, filme de 2 min, "?tour=1", ou som/áudio gerado dos dados para um site como petroleo, chao, rios-do-brasil, cantography, geoglifos, basel, brasiliana, electra ou o atlas do tocador, e ao refazer o roteiro ou o som de um tour existente.
---

# webdoc

Um filme curto, dentro do próprio site, que conta o que aqueles dados mostram e ninguém contou. A câmera é do roteiro, os números são dos dados e a música é do que está na tela.

## Decisões fixas

| tema | regra |
|---|---|
| duração | teto de 120 s, recusado em código (`TETO`); passou, corta-se frase. chao (3 min) e rios (135 s) não são modelo de duração |
| assunto | o que o site **representa**, não a interface. Filme puro: sem ponteiro desenhado, sem aula de botões |
| fatos | calculados dos dados, batidos por duas vias e buscados na web. Nunca escrever "inédito": registrar "não achei publicado" |
| aprovação | uma parada só, no roteiro. Depois dela, seguir até o tour testado |
| cliques | tudo travado; valem só Esc (sai), espaço (pausa) e M (som), e os três botões deles |
| som | Web Audio, sem arquivo e sem voz: elementos à vista + zoom + um evento por número, com timbres do tema |
| canto | em cima à direita, nesta ordem: **▶ Tour** (destaque) · **Sobre** · **♪** (só ícone, tecla M) · **PT\|EN**. A base (Sobre, PT\|EN, 44 px no celular) é da platonizar; o ▶ Tour e o ♪ são daqui (`assets/canto.html`, `canto.css`). O ▶ Tour só aparece se o roteiro passou; durante o filme `body.em-tour` esconde o canto |
| som fora do tour | obrigatório: o ♪ do canto liga a música do tema seguindo o mapa do visitante, sem precisar do tour. Desligado ao abrir (o AudioContext só nasce no clique), mais baixo que o filme, dorme 60 s após a câmera parar e acorda quando ela mexe; M liga e desliga fora do tour (fora de campos de texto); ligado, volta sozinho depois do filme. O motor faz tudo isso se o `#btSom` existir |
| idiomas | pt e en em toda cena, mais os que o site já tiver. `?lang=en` abre o tour em inglês: o link compartilhado vai no idioma de quem mandou |
| motor | copiar `assets/`; nunca importar de outro projeto. Não migrar tours no ar sem pedido |

## Passos

### 1. Ler o site
Que dados a página carrega, como a câmera se move, quais elementos têm classe (fonte de energia, forma jurídica, espécie) e o que há de estado a salvar. Se já existe tour, ler `design/tour.md` dele. Escolher em `references/exemplos.md` os dois tours mais parecidos.

### 2. Garimpar os fatos → `design/achados.md`
O fato mais fora da curva nem sempre faz a melhor história. Recorde, máximo e "o mais isolado" chamam atenção, mas uma lista de extremos não tem arco: o espectador não sabe por que um vem depois do outro. Garimpar por **forma de história**, não só por raridade:
- **tempo**, quando o site tem linha do tempo ou série: quando começou, o antes e o depois, a virada (o ano em que algo ultrapassa, cai ou muda de ritmo), o ritmo em escala humana ("um a cada hora"), o primeiro e o último, o que encolheu sem ninguém notar;
- **caso típico**: o lugar ou o número mediano que representa o todo, ao lado do extremo que o contradiz;
- **contraste**: duas medidas do mesmo assunto que discordam (o que se declara × o que se vê; quantos fiéis × quantos templos);
- **personagem**: um lugar que atravessa o filme e volta em mais de uma cena (a cidade onde a virada aconteceu);
- **escala humana**: traduzir o número para algo do tamanho de uma pessoa, um dia, uma rua.

Quando houver dimensão tempo, ao menos 1/3 das cenas sai dela. Período incompleto (ano corrente, mês em curso) não entra como ponto da série.

Cerca de 12 candidatos, no gabarito `references/achados.md`. Para cada um, nesta ordem:
1. escrever a **ordem de grandeza esperada antes** de calcular;
2. calcular dos dados que a página carrega;
3. conferir por **outra via** (outra fonte ou outra conta, não a mesma consulta de novo). Com o espelho do rodado, seguir o AGENTS.md dele (`-readonly`, gotchas, `get_metric()`);
4. buscar na web em pt e en. Achou o número publicado: guardar como contexto ou descartar. Não achou: "não achei publicado" e as buscas feitas. Na busca vai só o assunto, nunca nome do usuário ou do projeto;
5. dizer **por que merece ser contado** em uma linha (o "e daí?"), e que forma de história ele é: tempo, típico, contraste, personagem, extremo. Curiosidade sem consequência não entra.

Descartar o que divergir entre as vias sem explicação. Anotar o descarte e o motivo.

### 3. Roteiro, e PARAR
8 a 10 cenas, com arco: abertura (o todo) → estranheza → três ou quatro fatos que escalam, do lugar ao país ou o contrário → virada → fecho que devolve o mapa. Uma ideia por cena, frase de até ~130 caracteres, kicker `lugar · ano · instituição`.
- **Tensão → virada → desfecho**: o filme pergunta algo cedo e responde no fim; a virada é um fato que muda o sentido dos anteriores.
- **Cada cena responde "e daí?" e passa a vez**: a frase termina onde a próxima começa (mesmo lugar, mesmo ano, mesma pergunta). Cena que pode trocar de lugar com qualquer outra está sobrando.
- **Tempo anda numa direção**: as cenas de tempo vão em ordem, e a linha do tempo do site aparece na tela enquanto anda, não só o ano na frase.
- **Extremo é tempero**: no máximo dois por filme, e cada um ao lado do caso típico que ele contradiz.
- Na tabela de roteiro, uma coluna diz a forma de cada cena; se todas forem "extremo", refazer.

**PARE aqui** e use AskUserQuestion: quais fatos entram, em que ordem, e o tom musical proposto, com a recomendação primeiro e o porquê. Mostrar o roteiro no próprio diálogo (`preview`). Sem resposta, não escrever câmera nem som.

### 4. Moldura, trava e câmera
Copiar `assets/{tour.js,som.js,tour.css,canto.css}` para o projeto, pôr o ▶ Tour e o ♪ no canto como em `assets/canto.html` e escrever o adaptador (contrato no topo de `tour.js`, exemplo em `demo.js`; para MapLibre, `tour-petroleo.js` em `references/exemplos.md`). Cores e letras do site nas variáveis do CSS.
- **Números** no texto como `{chave}`, `{chave|1}` ou `{chave|ano}`, resolvidos por `valores()` contando os dados carregados. O motor recusa algarismo digitado; anos passam, e cifra citada de artigo vai em `literais` com a fonte em `achados.md`, e também hora, unidade e duração fixas ("4h", "800 kV"). Roteiro recusado devolve `tour.invalido`: o site esconde o botão e segue funcionando.
- **Câmera**: cada cena voa até o alvo (≤ 4,5 s) e deriva até o fim; nunca parada. `arco` sobe no meio do voo. Afinar por captura com `tour.mostra(i)`; os fatos não mudam nessa fase.
- **Zoom de tela pequena** é conta do adaptador: o roteiro é escrito para 1280 × 800 e desconta `log2(min(w/1280, h/800))`.
- **Estado**: `salvar()` guarda tudo o que `aplicar()` mexe. Esc devolve a interface e a câmera; visto até o fim, a câmera fica onde o filme terminou.
- O que as cenas pesadas usam só baixa em `preparar()`, depois do clique.

### 5. Som: a tela é a partitura
Ler `references/som.md` antes de escrever o tema. Em resumo: `elementos()` devolve o que está à vista com classe e posição; cada classe tem timbre em `vozes`; o zoom abre cama → ritmo → baixo → melodia; `cena.som.fato` toca o número da frase. Timbres vêm do assunto (Fasnacht em basel, zumbido de 60 Hz no electra), nunca genéricos. Toda cena tem de soar diferente porque mostra coisas diferentes.

Som fora do tour: é o ♪ do canto, e o motor já o liga (`#btSom` → `tour.ambiente(on)`, `tour.somAmbiente()`). O tema tem de soar bem também com a câmera do visitante, não só nas do roteiro: conferir em 3 ou 4 lugares e zooms livres, além das cenas. Site com tour feito antes desta regra (chao, petroleo…): pôr o ♪ no canto e ligá-lo ao som que já existe, mesma regra.

### 6. Testar
Copiar `assets/tour.test.ts`, expor `window.tour`, `window.som`, `window.__estado()`, `window.__roteiro` e `window.__camera(cam)`; ajustar as câmeras do teste do zoom ao site e rodar com `TOUR_URL=http://localhost:… bun test`. Projeto sem Playwright: `bun add -d playwright@1.62.0 && bunx playwright install chromium`. Sempre o chromium dele, nunca `channel: "chrome"`. Além da suíte:
- uma captura por cena em 1280 × 800 e 390 × 844, olhada uma a uma: o lugar citado está visível, fora da legenda e das faixas?
- uma passada em tempo real (sem `rapido`), sem erro no console e com a duração medida;
- o pico do som por cena: acima de 0,005 e abaixo de 1. Avisar que **de ouvido ninguém conferiu** até o usuário ouvir;
- o ♪ fora do tour: aparece, liga no clique, soa mais baixo que o filme, M desliga (teste em `tour.test.ts`).

### 7. Entregar
`design/tour.md` no projeto: regras, cenas (tempo, câmera, frase), números e conferência, som. Link compartilhável `/tour/` (página que redireciona para `?tour=1`, com og:title e og:image). Commit, push, publicação e entrada na vitrine do rodado (`/plataformas/<nome>`, carrossel da home, thumb) só quando pedidos.

### 8. Exportar em MP4 (local, quando pedido)
`bun assets/exporta.ts <url do site> --lang pt --saida tour-pt.mp4` (copiar `exporta.ts` para o projeto ou rodar daqui). Recomendado: **ffmpeg** (`brew install ffmpeg`). O MP4 sai para a web: H.264 high, `yuv420p`, AAC 128 kbps, `+faststart`, em duas passadas e abaixo de `--max-mb` (80 por padrão); `--web arquivo.mp4` só recomprime um que já existe. Nada disso vai para a web: o vídeo não entra no repositório nem no site.
- Grava em tempo real, uma passada só: a imagem vem do screencast do DevTools e o som da saída do Web Audio (`som.fluxo()` → MediaRecorder). A música é agendada pelo relógio do áudio, então só ao vivo imagem e som ficam juntos.
- Sai sem botões, barra e contagem (`--com-controles` os mantém). `--tamanho 1080x1920` faz a versão vertical, com o layout do celular.
- Conferir o arquivo: `ffprobe` (duração ≈ `tour.total()`, H.264 + AAC), um quadro por cena (`ffmpeg -ss <s> -frames:v 1`) e o volume (`-af volumedetect`: máximo abaixo de 0 dB e acima de −40 dB).

## Público
Kicker e frases citam a instituição (INPE, ANEEL, IBGE), nunca a ferramenta (DuckDB, lake, SQL). Nada de endpoint, URL de raspagem ou nome do usuário em `tour.md`, página ou repo. Links em aba nova.

## Lições pagas
- Clicar no mapa pausava e abria ficha escondida, e o tour parecia congelado (electra): por isso a trava total.
- Foco no ✕ fazia o espaço sair em vez de pausar: no motor, espaço é sempre pausa.
- Ler `gain.value` logo após criar o nó devolve o padrão (1) no Firefox: a rampa "do valor atual" começava no volume cheio e estourava (chao, 2026-12). Rampa de volume é `setTargetAtTime`, e o zero inicial, `setValueAtTime(0, 0)`.
- AudioContext só nasce dentro do clique; `?tour=1` mostra convite e sai do endereço, senão recarregar repete o filme.
- `setTimeout` para tempo de cena dessincroniza na pausa e na aba escondida: tudo anda no relógio do motor.
- "Pior seca da série" era falso (2017 foi mais baixo): superlativo exige conferir a série inteira.
- Ano incompleto não entra na frase nem na série (chao: 2026 parcial, e a previsão de 2025–2026 pinta a UF inteira).
- No celular, a legenda cobre o alvo: a câmera desconta as faixas e a legenda.
