# Roteiro do agente de modelagem

A sessão principal preenche o pedido (abaixo) e manda junto "leia e cumpra `.claude/skills/mecanismo-vivo/agente.md`".

## Pedido (uma por sistema; quanto mais concreto, melhor)

- Código, sistema e rota. Seus arquivos (lista fechada): `ref/blender/<s>_ug2.py`, `lab/src/pecas/<s>-viva.ts`, `lab/src/ui/f5<s>.ts`,
  `lab/test/<s>3d.test.ts`, `lab/public/pecas/detalhado/<s>-*.glb` e, no fim, só `modelo3d.nota` das peças refeitas no catálogo.
  Rascunho em `.tmp-borracha/<pasta>/`.
- Escopo: que peças entram e quais ficam fora.
- Fontes com página: manual, prancha, fichas, medidas publicadas, fatos.
- Movimento: que controle existe, o que anda, o que fica parado, o que a cor e as setas mostram.
- Passeio: os 6 passos, uma ideia por passo.
- O que os juízes terão de entender só pelas imagens (a regra em `docs/margens.md`).

## Limites

- Mexa só nos seus arquivos. Não mexa nos comuns nem em `docs/`, `fatos.json`, `grafo.json`, `capturas/`. Precisou? Contorne no seu e diga no relatório.
- Sem commit, sem push, sem chamar agentes ou juízes. Não pare um servidor que você não iniciou.
- Temporários em `~/tmp` (`export TMPDIR=~/tmp`). Imagens para olhar com Read ficam dentro do projeto.
- Nenhum fato ou modelo de conta muda. Não invente número: sem fonte, é "suposto". Nunca "validado".
- Proibido extrudar contorno de foto. Sem IA geradora de 3D na nuvem. Sem logos da Bajaj. Não contorne bloqueio nem CAPTCHA.
- Não apague arquivos: sobrescreva. Guarde cópia em `~/tmp` antes de um script reescrever um arquivo do projeto.

## Lições já pagas (juízes reprovaram por isto)

- Peça fundida com aspecto de fundida (`fundido`); nada de barra facetada nem forma simplificada onde a foto mostra detalhe.
- Rótulos com a classe `guia`, até 8 por vista, em cima da peça certa, linhas que não se confundem.
- Cartões e gráfico sem cobrir o que o passo explica, também em 390 px.
- Setas grandes, que seguem o movimento a cada quadro. A cor de fluido ou corrente muda onde a física muda.
- Números da tela na mesma referência; mostrador muda quando o usuário mexe no controle; gráfico com eixo e unidade.
- Frase simples, para leigo. O que o texto cita está desenhado, e o que é desenhado e importa está no texto.
- Câmera lenta com o fator na tela. Peça pequena citada no texto tem vista de perto.
- Todo caminho desenhado fecha ou sai do quadro. Uma ideia por passo. Tema claro e escuro.
- Um nome por peça (duas "cubo" confundem); "motor" sozinho é ambíguo. Cartões, faixa, cor e legenda dizem o mesmo no mesmo instante, em toda vista.
- O nome aponta para a própria peça, não para a gaiola ou a vizinha. Seta de giro sobre um recorte parece mover a peça de trás.
- Antes de modelar um trem de engrenagens, confira numa foto qual roda fica na frente; conte os dentes na melhor imagem que houver.

## Armadilhas da ferramenta

- `./glb` recusa transformação no GLB: cada peça que gira sai centrada no próprio eixo. `abertas()` não vê face interna de união booleana; o teste de colisão vê.
- Plano de corte em cima de uma face faz mancha granulada. `chamadas()` empilha 8 nomes sobre o desenho; em tela larga, duas colunas no seu arquivo.
- Cartões sobre o palco cobrem o desenho: desloque a câmera com `setViewOffset`.
- Confira a hora do arquivo antes de copiar uma imagem para `juiz/`.

## Telas e renders

Não escreva script próprio de captura nem de render.

```bash
export TMPDIR=~/tmp
node ref/navegador/passeio.mjs '#F5-X/nome' .tmp-borracha/<pasta>/telas --ocultar '<seletor da faixa de frase>' --extras .tmp-borracha/<pasta>/estados.json
~/.local/bin/blender -b --python ref/blender/pecas_juiz.py -- .tmp-borracha/<pasta>/pecas.json
```

- `passeio.mjs` precisa do servidor no ar (preview "lab", porta 5173). Para cada passo N: `pN` é a janela, `tN` a página inteira (use como
  `p1` a `p6` dos juízes, se a janela cortar o texto) e `qN` só o palco. Sufixo `-390` e `-escuro` no celular e no tema escuro.
- Estados além do passeio: `[{"nome":"q7","js":"s(0)","passo":3}]` (`s(v)` move o primeiro controle do palco).
- O formato do `pecas.json` está no começo de `pecas_juiz.py`. O `foto-X.png` você recorta da foto real.
- Para conferir um só detalhe depois de um ajuste: `--passos 3 --tamanhos 1280x980 --temas creme`.
- No relatório, uma montagem (`montage`) antes de abrir imagem por imagem.

## Pronto quando

- `tsc`, o teste novo, os testes antigos do sistema e `pecas.test.ts` passam; o teste acusa uma colisão forçada.
- Os 6 passos abrem em 1280×980 e 390×844 sem erro de console, e você olhou as imagens.
- Os GLB somam menos de 8 MB.
- `.tmp-borracha/<pasta>/juiz/` tem `q*.png` (vista com nomes das peças, **sem** o texto do passo), `p1.png` a `p6.png` (tela inteira),
  `peca-X.png` (Blender no ângulo da foto; de `ref/blender/pecas_juiz.py`) e `foto-X.png` (foto real de mesmo
  nome). O `qN` do `passeio.mjs` já sai recortado no palco, sem o passeio. Nada de nota ou comentário nas imagens.
  No `q`, cartões de número e legenda ficam; faixa de frase que responde a uma pergunta do juiz sai. Para isso, `--ocultar` e `--extras`.
  `montar-site.sh` recusa pasta que já existe.

## Relatório (até 25 linhas)

Arquivos; o que é suposto; o que ficou fraco; o que tentou e não deu; testes; o que cada q mostra; pares peça × foto; divergências entre foto, manual e projeto.
