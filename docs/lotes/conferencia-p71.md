# Conferência da P71: tanque, máscara, radiador, bancos e rabeta da casca UG2

28/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P71", commit 54b1594).

**Resultado: reprovada, e fora do site.** A regra só deixava publicar se os três juízes preferissem a casca nova. Um deles empatou. O site continua com a casca da P70.

![No site (P70) e a nova, reprovada (P71)](conferencia-p71.jpg)

## Critérios

| Critério | Pedia | Deu |
|---|---|---|
| 1. Silhueta nas quatro fotos separadas | média ≥ 0,90, nenhuma < 0,87, queda ≤ 0,01 | média 0,917 (P70: 0,918), pior 0,903: passou |
| 2a. Preferência às cegas | os três preferem a nova | 3 a 1, **2 a 2** e 4 a 0 nas quatro vistas: **não passou** |
| 2b. Nota de forma | média acima de 3,5 | 3,38 / 3,25 / 3,13, média 3,25 (a da P70, com os mesmos juízes: 2,88): **não passou** |
| 3. Oito peças | 2 sins em 3 por item | cinco passaram, três não: **não passou** |
| 4. O que já valia continua | testes do raio X e das peças no lugar | um teste falhou: a caixa da bateria aparece por um vão lateral (`elet-unica.test.ts`: 5,8, e o limite é 1): **não passou** |

Silhueta por foto: giro-03 0,903; giro-07 0,925; giro-10 0,913; giro-13 0,928. A câmera é ajustada pela própria silhueta, o que favorece o resultado.

As notas caíram para as duas cascas: a da P70 tinha 3,50 com outros juízes e teve 2,88 com estes. A nota absoluta depende de quem julga; a comparação lado a lado é mais confiável.

| Item | Sim |
|---|---|
| Capa do tanque com as abas | **1 de 3** (aba curta e bojuda, sem a lâmina longa; almofada de trás fina) |
| Máscara com bolha e moldura do farol | 3 de 3 |
| Grade e capas do radiador | **0 de 3** (as capas agradaram aos três; a grade tem barras finas, e a real tem aletas largas) |
| Bancos | 3 de 3 |
| Rabeta com lanterna | **0 de 3** (lanternas por baixo de um beiço; na foto formam a ponta e sobem pela lateral) |
| Para-lama dianteiro | 3 de 3 (falta o ressalto em gota no alto) |
| Tampas do motor | 3 de 3 |
| Espelhos | 2 de 3 (as costas desagradaram aos três: peças atravessadas) |

Contei "capas sim, grade não" como não, porque o item pede as duas. No espelho, "frente sim, costas não" de um juiz também entrou como não.

**Expectativa contra resultado:** errei as três. Esperava a grade e a rabeta aprovadas (0 de 3 nas duas), a máscara como maior risco (3 de 3) e nota entre 3,5 e 3,9 (3,25).

## O que foi feito

`ref/blender/casca_ug2_corpo.py` (novo): capa e abas do tanque, almofada, bancos, rabeta, alças e grade do radiador, no lugar das quatro malhas da artista que restavam no corpo. Em `casca_ug2_detalhe.py`: ombros da máscara em planos, bolha com recorte e quinas no para-lama. `dobra`, em `casca_ug2_pecas.py`, faz superfície com quina viva.

**Atenção:** os scripts do repositório geram a casca da P71, que não é a publicada. A do site foi gerada pelos scripts do commit 35bf1d9.

## O que falta (P72)

1. Lanternas: formar a ponta da rabeta e subir pela lateral, sem beiço por cima; ponta mais fina.
2. Aba do tanque: lâmina longa, com vinco, até perto da capa do radiador; almofada de trás larga, como uma concha.
3. Grade: aletas largas e curvas; o radiador não pode sobrar para fora da capa.
4. Fechar o vão lateral por onde aparece a caixa da bateria.
5. Costas do espelho: a sanfona atravessa a carcaça. Este defeito **está no site**, na casca da P70.
6. Bordas serrilhadas entre a faixa e a chapa preta do tanque e no alto da quilha.
