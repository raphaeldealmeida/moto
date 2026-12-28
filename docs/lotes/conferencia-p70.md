# Conferência da P70: mecânica da casca UG2

28/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P70", commit d8834fd).

**Resultado: não cumprida em dois pontos.** Os três juízes preferiram a casca nova nas quatro vistas, mas a nota de forma ficou em 3,50 (a regra pedia acima de 3,5), e dois dos sete itens reprovaram. Como a regra previa, houve uma rodada só, e a casca foi publicada com a falha escrita.

## Critérios

| Critério | Pedia | Deu |
|---|---|---|
| 1. Silhueta nas quatro fotos separadas | média ≥ 0,90, nenhuma < 0,87, queda ≤ 0,01 | média 0,918 (P69: 0,921), pior 0,906: passou |
| 2a. Preferência às cegas | os três preferem a nova | 3 de 3, nas quatro vistas: passou |
| 2b. Nota de forma | média acima de 3,5 | 3,5 / 3,5 / 3,5 (P69: de 2,5 a 3): **não passou** |
| 3. Sete peças | 2 sins em 3 por item | cinco passaram, duas não: **não passou** |
| 4. Pedidos do dono na P69 | continuam de pé | conferidos nas imagens; raio X e tela cheia nos testes: passou |

Silhueta por foto, na versão publicada: giro-03 0,906; giro-07 0,929; giro-10 0,906; giro-13 0,929. Nas 14, de 0,889 a 0,929. A câmera é ajustada pela própria silhueta, o que favorece o resultado. A versão julgada era a anterior às correções abaixo.

| Item | Sim |
|---|---|
| Viga do quadro larga, com cotovelo | 3 de 3 |
| Tampas do motor | **0 de 3** (a direita agradou; a esquerda tinha o disco pequeno e nervuras curtas) |
| Silencioso com a torre | 2 de 3 |
| Quilha em lâmina contínua | 3 de 3 |
| Tampa do tanque de lados retos | 3 de 3 |
| Esticador com riscos em leque | 3 de 3 |
| Espelhos | **0 de 3** (a frente agradou; faltavam as costas com a colher em relevo) |

## O que foi refeito

Em `ref/blender/casca_ug2_mecanica.py`: viga do quadro, suportes em Y, motor inteiro (cárter, cilindro, cabeçote, tampas, bomba de água, filtro), radiador inclinado com as tampas, quilha, silencioso com torre, curva de escape, corrente com elos em oito no passo de 12,7 mm, protetor de motor e pedal do freio. Nos outros dois scripts: tampa do tanque, esticador, aba do tanque com vinco vivo, coroa, espelhos, pedaleiras do garupa, para-lamas. No raio X, o silencioso ganhou a torre.

**Depois da rodada, sem novo julgamento:** disco do magneto maior, com nervuras longas; colher, friso, luva e sanfona do espelho; furos de baixo da tampa do tanque afastados do painel; torre do silencioso mais larga, coxins maiores e o coxim de lado. São respostas aos defeitos apontados; ninguém de fora conferiu.

## O que os juízes ainda apontam (P71)

- Tanque bojudo e aba curta; na foto ela é angulosa e desce em ponta até perto do radiador.
- Máscara larga e arredondada; farol e bolha com menos recortes.
- Radiador exposto, como uma caixa, e vãos em volta do motor, onde a foto é cheia e escura.
- Banco fundido às laterais e rabeta grossa embaixo.
- Lateral do para-lama dianteiro lisa demais sobre a bengala.

## O que não foi conferido

- **Tampa do tanque:** a foto é de uma Dominar 160 2023. O contorno combina com o furo da capa da UG2; é indício, não prova.
- **Código das peças dos anúncios:** nenhum anúncio mostra código. A ligação com a ficha é pela forma.
- **Torre do silencioso no lugar:** as fotos da moto montada mostram só o topo dela, atrás da viga. A profundidade é suposta.
- **Frente e fundo do motor:** quase não aparecem nas fotos; mangueiras e caixa de ar são simplificadas.

## Referências usadas

Catálogo UG2 (pranchas 15, 16, 20, 24, 25, 26, 38 e 54), giro da Bajaj e 74 fotos de 14 anúncios do Mercado Livre e da ChapaMotoParts, aprovadas pelo dono, com origem nas fichas. A postagem do Facebook "Bajaj Pulsar 200NS engine parts" foi vista e não usada: é marcada como conteúdo de IA, não diz a versão da moto e a vista explodida não forma um motor coerente.
