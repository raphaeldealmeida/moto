# P73 · Para-lama, banco do garupa, aba, máscara e peso do arquivo da casca UG2

28/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P73", commit f73f99e, com uma emenda antes de qualquer resultado).

**Resultado: não passou inteira, por causa do para-lama, e está no site.** Os três juízes preferiram a peça nova em todas as comparações (12 a 0). Três das quatro peças passaram na forma; o para-lama teve 1 sim em 3. A regra previa este caso: publica-se com a falha escrita, sem segunda rodada.

![Fotos, P73.1 e P73](conferencia-p73.jpg)

| Critério | Pedia | Deu |
|---|---|---|
| 1. Mesma forma da peça real | 2 sins em 3, por peça | aba 3, banco 2, máscara 2, **para-lama 1: não passou** |
| 2. Preferência às cegas, ordem trocada | 2 de 3, por peça | 3 de 3 nas quatro: passou |
| 3. Silhueta nas quatro fotos separadas, câmeras paradas | média ≥ 0,90, nenhuma < 0,87, queda ≤ 0,005 | 0,9174 (P73.1: 0,9168), pior 0,907: passou |
| 4. Arquivo | até 9,0 MB, sem mudar a forma | 8,68 MB (era 12,28), 590.750 triângulos idênticos aos da saída sem alívio: passou |
| 5. Testes | todos | vitest 910, Python 16, tipos, build, navegação (223), assuntos (726), tema e tela cheia: passou |

## O que foi feito

- **Para-lama:** corpo mais estreito, ressalto em V no alto, degrau entre a capa da frente e a de trás, emenda com parafusos, perna em chapas planas com vinco (`paralama`, em `casca_ug2_detalhe.py`).
- **Banco do garupa:** alarga e afina no nariz, borda macia, contorno das duas tiras lisas (`GARUPA` e `TIRA`, em `casca_ug2_corpo.py`).
- **Aba:** a lâmina de cima encosta na chapa da metade para a frente, e a fenda preta morre antes do bico (`chifre`).
- **Máscara:** ombro, degrau e testa em planos de aresta viva, no lugar das abas soltas (`cobertura`).
- **Arquivo:** cada acabamento tem os seus vértices, com índice de 16 bits; o maior deles se divide por pedaços inteiros (`ref/casca_fantasma.py`). `ref/confere_casca.py` compara os triângulos de duas versões. O leitor `carenagem` de `lab/test/glb.ts` foi adaptado e dá o mesmo mapa que o antigo; nenhuma afirmação nem limite mudou.

## O que os juízes ainda apontam

- **Para-lama:** a perna real é larga, inclinada para trás e de ponta cortada; a do modelo é estreita, quase vertical e em bico. O braço de trás real é recortado, com orelha e furo; o do modelo é uma aba lisa. Ponta da frente reta demais.
- **Banco:** frente alta e cheia demais; a cava do meio é rasa; afina pouco para trás.
- **Aba:** entrada de ar larga demais; chapa de baixo quase plana, sem o bojo e o vinco.
- **Máscara:** queixo pequeno, sem os rasgos dos lados; a bolha fecha em bico estreito, e a real desce larga e fecha em V.

## Ressalvas

- O para-lama tinha passado na P72 com 2 sins em 3 e agora teve 1, embora os três prefiram o novo. São outros juízes e outra prancha: um sim ou não por juiz varia, e as duas notas não se comparam direto.
- As fotos das peças soltas serviram para modelar e para julgar; as quatro fotos separadas já foram vistas em rodadas anteriores.
- As imagens do modelo e a maioria das fotos foram clareadas, iguais para as duas versões. O topo da bolha ficou cortado nas vistas e não foi julgado.
- Na aba, os três juízes chamaram a diferença de pequena.

**Expectativa contra resultado:** acertei o arquivo, o banco e as preferências. Errei o para-lama, que dei como certo, e o maior risco, que pus na máscara.
