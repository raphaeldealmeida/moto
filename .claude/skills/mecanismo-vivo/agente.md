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

## Pronto quando

- `tsc`, o teste novo, os testes antigos do sistema e `pecas.test.ts` passam; o teste acusa uma colisão forçada.
- Os 6 passos abrem em 1280×980 e 390×844 sem erro de console, e você olhou as imagens.
- Os GLB somam menos de 8 MB.
- `.tmp-borracha/<pasta>/juiz/` tem `q*.png` (vista com nomes das peças, **sem** o texto do passo), `p1.png` a `p6.png` (tela inteira),
  `peca-X.png` (Blender no ângulo da foto; parta de `ref/blender/renderizar_vistas.py`, fundo branco) e `foto-X.png` (foto real de mesmo
  nome). O passeio fica logo abaixo do palco: recorte o `q` no palco (`convert -crop`). Nada de nota ou comentário nas imagens.

## Relatório (até 25 linhas)

Arquivos; o que é suposto; o que ficou fraco; o que tentou e não deu; testes; o que cada q mostra; pares peça × foto; divergências entre foto, manual e projeto.
