# Som: a tela é a partitura

Visto nos tours em 2026-11-29. A melhor referência é o atlas do tocador; depois, electra, rios e cantography.

## Três fontes
1. **Elementos à vista.** `elementos()` → `[{ classe, x, y, peso, id }]`, lido a cada ~180 ms. `som.js` faz duas coisas:
   - *mistura*: peso de cada classe, com gaussiana no centro e raiz (potência igual), para uma zona mista soar tão cheia quanto uma pura;
   - *piano roll* de 4 × 16 em volta do centro: quantidade decide se há nota, altura na tela dá o contorno, `hash(id)` dá o detalhe. Um elemento se divide entre duas colunas, então arrastar move a nota aos poucos.
2. **Zoom e câmera.** `perto` abre `cam01.ritmo`, `.baixo`, `.melodia` nessa ordem e o filtro do bordão; `incl` manda para a sala; `rumo` e `giro` vão para o estéreo; `vel` adensa o ritmo. Longe, só a cama.
3. **Fato.** `som.fato` da cena: `{ valor, min, max, escala: 'log' }` (altura e força saem do número) ou `{ serie, ms }` (a curva vira melodia). A faixa min–max é escolhida pela escala do assunto, não para o número soar bonito.

## Invariantes
- Determinístico: o mesmo lugar soa igual. `Math.random` só em ruído e microafinação, nunca na escolha de nota.
- Tela vazia não tem melodia; câmera parada repete a frase; mexer pouco muda pouco.
- Uma melodia só, que troca de timbre conforme a classe. Empilhar uma banda por classe vira lama: limite de ~6 classes.
- Mediu de longe um elemento gigante? Ele não pode dominar: no rios, sem a distância o Amazonas, a 800 km, venceria o rio debaixo da câmera. Peso em log, e só o que está à vista.
- `elementos()` usa índice espacial ou o que já foi desenhado; até ~3 mil itens, senão amostra fixa por `hash(id)`.
- Dado é sino ou nota com sala; interface é toque seco e curto; momento (começo, fim) é onda lenta. O ouvido separa informação de clique.
- Grave inaudível em celular: dar harmônicos a ele, não volume.

## Do assunto ao tema
| site | classe → timbre | zoom/proximidade | dado |
|---|---|---|---|
| tocador (atlas) | gênero → receita (percussão, baixo, levada, escala) | abre cama, baixo, ritmo, acordes, melodia | bpm, tom e brilho das faixas da região |
| electra | fonte → água, vento, ronco térmico, brilho solar | linhas de alta tensão perto → zumbido de 60 Hz e faíscas | MW à vista por fonte |
| rios | modo e bacia → timbre | vazão ÷ distância, em log | vazão do rio dominante |
| cantography | forma jurídica → sino, corda, marimba | filtro 200–3000 Hz pelo zoom | empresas abertas por instante |
| basel | mês → escala, andamento, quanto de tambor, pífaro e sino | brilho e registro do pífaro | anos por segundo → rufo |

Para um site novo: listar as classes; perguntar que **som real** cada uma tem (água, motor, sino, obturador); escolher escala e andamento da cultura ou do lugar; só então sintetizar com `nota`, `golpe`, `sino` e `sopro`, ou um instrumento próprio.
