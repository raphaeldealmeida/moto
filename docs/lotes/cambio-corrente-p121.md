# P121 e P111: pinhão, eixos do câmbio, pivô e linha da corrente (medida e dependências)

Escrito em 01/01/2027, **antes de mover qualquer peça**. Só verificação: são leituras de foto, não medida da moto.

Medir de novo (cada um leva de segundos a dois minutos, e só lê):

```
blender -b --python ref/blender/medir_casca.py    -- casca.json                 # câmeras da P122
blender -b --python ref/blender/medir_corrente.py -- casca.json corrente.json
blender -b --python ref/blender/medir_cambio.py   -- casca.json cambio.json
blender -b --python ref/blender/medir_balanca.py  -- casca.json balanca.json
```

Referencial da moto, em mm: x para a frente a partir do contato do pneu traseiro, y para a esquerda. As câmeras dão a altura do chão. No 3D os eixos das rodas ficam uns 3,7 mm mais baixos que nas fotos (P122), e o câmbio se prende à roda pela corrente: por isso a altura que vale aqui é a **contada dos eixos das rodas**.

## Por que agora deu

A P116 parou porque a distância entre os eixos do câmbio ia de 36 a 59 mm: cada eixo tinha sido lido de um lado da moto, com câmera de elevação errada. Três coisas mudaram:

1. as câmeras da P122;
2. **a corrente serve de régua**: as pontas dos pinos aparecem nas fotos 09 a 12 do giro, uma a cada 15,875 mm;
3. uma foto do manual de serviço da FI ABS (p. 90 impressa, 94 do PDF, "Retire Cigüeñal") mostra **os três eixos juntos**, com o rolamento de 68 mm do virabrequim ao lado (28 × 68 × 18, prancha 10 da UG2).

## O que se mediu

| Caminho | Versão | Pinhão, ou eixo de saída (x; z dos eixos) | Distância entre os eixos do câmbio |
|---|---|---|---|
| Corrente nas fotos 09 a 12 do giro, 208 pinos | **UG2** | 634 ; 416 ± 8 | – |
| Motor solto, fotos 2 e 7 (52JL1822, Mercado Livre), ligado à moto pelos parafusos da tampa do magneto | código da UG2, peça de 2024 | 637 ; 403 ± 5 | 45,3 |
| Carcaça do manual, p. 89 impressa, pelos mesmos parafusos (11, sobra de 1,0 mm) | versão anterior, painel de antes do TFT | 635 ; 407 ± 5 | 49,5 |
| Câmbio aberto do manual, p. 90 impressa: rolamento de 68 mm e vãos dos dentes de duas engrenagens | versão anterior, painel de antes do TFT | – | **46,7 ± 2,0** |

O eixo de entrada, pela P122, está em 678,8 ; 384,5 (± 3), e o virabrequim em 763,7 ; 381,6 (± 3).

**Dentes e módulo.** 46,7 mm para 46 dentes dá módulo de 2,03 mm, ao lado do 2 padrão. Com 62 mm, o número suposto, seria 2,7, que não é padrão. As arruelas do catálogo da UG2 (`JP551012`, 16 × 26 mm) também são de um eixo menor que o desenhado.

**Da mesma foto:** o tambor do seletor fica uns 32 a 40 mm da saída na direção da entrada e uns 36 a 45 mm para baixo e para trás, conforme a profundidade que se supõe para a borda dele. **Da carcaça:** o eixo de troca fica em 606 ; 291.

**Conferências que não entraram nos ajustes:**

- distância do pinhão à coroa: 644,4 mm pelo motor solto e 642,7 pela carcaça, contra 643,8 da conta dos 108 elos;
- passo dos pinos: 15,87 a 16,00 mm, contra 15,875; raio da coroa: 100,9 mm, contra 101,2;
- a distância solta, só pela corrente, dá 725 mm: os dois trechos são quase paralelos, e a corrente sozinha não prende a distância. Ela prende só o ângulo.

**O ponto fraco da corrente:** foto a foto o ângulo vai de 0,163 a 0,180 rad, e o trecho de cima encosta no deslizador perto do pivô, o que o levanta. Por isso a faixa dela é maior que a do sorteio (± 4), e o valor adotado fica com os outros dois caminhos.

### Linha da corrente, balança e pivô

| O quê | Medido | No 3D antes |
|---|---|---|
| Pontas de fora dos pinos, do meio da moto | 110,6 ± 2,7 | – |
| Linha da corrente (meio pino de uma 520 com retentor, uns 9,5 a 10 mm, **suposto**) | **101 ± 4** | 105 |
| Face de fora do braço esquerdo, perto da roda (cantos da etiqueta, fotos 09 a 12) | 149 a 152 ± 4 | 123 |
| A mesma face, 250 mm à frente do eixo da roda | 138,6 ± 4 | 119 |
| Largura total no pivô, pela foto de cima da peça solta (`JL122013-balanca-ml-1`) | uns 228 (± 114 do meio) | 214 |
| Braço direito, borda de cima | 131 ± 19: fraca demais; fica o espelho do esquerdo, porque as pontas do eixo dão 167,5 e 170 | 123 |
| Meia altura do braço, perto da roda | uns 27 | 27 |
| Pivô (x; z dos eixos) | 563,3 ± 3,4 ; 401,3 ± 2 | 548,0 ; 380,8 |
| Do eixo da roda ao pivô | 571 mm, 0,166 rad | 553 mm, 0,134 rad |

Perto da roda o braço passa **por fora** da corrente e da coroa. Na frente, a corrente passa por cima e por baixo do braço, no deslizador. O desenho antigo tinha o braço 25 mm para dentro, em cima da coroa.

O pivô antigo veio de uma foto só, com a câmera ajustada nos pneus e no disco. O novo vem de oito fotos e dos dois lados.

## Decisão

**Move.** Os caminhos concordam em 13 mm na altura do pinhão e em 4 mm na distância entre os eixos, e o 3D estava 55 a 60 mm baixo e 15 mm largo demais.

| | 3D antes | novo | medido |
|---|---|---|---|
| Ângulo do eixo da roda ao pinhão (`trans.angulo_balanca`) | 0,060 | **0,155** (0,135 a 0,180) | 0,149; 0,157; 0,171 |
| Pinhão | 642,6; 345,5 | 636,1; 406,3 | acima |
| Entre os eixos do câmbio (`trans.distancia_eixos_cambio`) | 62 | **47** (45 a 50) | 46,7; 45,3; 49,5 |
| Da saída para a entrada | 43° para cima | **27° para baixo** | 27 a 29° para baixo |
| Eixo de entrada | 688,0; 387,8 | 678,0; 385,0 | 678,8; 384,5 |
| Virabrequim | 772,3; 377 | 762,6; 377 | 763,7; 381,6 |
| Pivô | 548,0; 380,8 | 563,1; 401,3 | 563,3; 401,3 |
| Linha da corrente | 105 | **101** | 101 ± 4 |

- A distância do pinhão à coroa **continua 643,8 mm**.
- A altura do virabrequim fica em 377: os 4,6 mm de diferença cabem na faixa do fato (365 a 387).
- O motor inteiro recua 9,7 mm com o eixo de entrada, pela origem única (`refTrem`). Isso fecha outra sobra da P116: o virabrequim estava na ponta da faixa.
- Os tamanhos do câmbio encolhem com a distância: raios dos eixos e das engrenagens por 47/62. Ficam como estão as medidas publicadas (garfo, canal, pino, sulco, eixo de 12 mm do garfo) e o pinhão da corrente 520.

## O que depende do lugar

**1. Lê a origem única e anda sozinho:** tudo o que a P116 lista na parte 1 (válvulas, arrefecimento simples, injeção, óleo simples, elétrica, parafusos do motor), mais a embreagem com as rampas (`embreagem.ts`, `ui/embreagem/pecas.ts`), a corrente, o pinhão e a coroa da página (`trem-forca.ts`), a seta e o ângulo de E010 e E015 (`parametros.ts`, `ref/parametros.py`).

**2. Tem número próprio e precisa de mão:**

| O quê | Onde |
|---|---|
| Ângulo entre os dois eixos do câmbio (0,75 rad) | `trem-forca.ts` e `lugar_motor.py` (`ANG_CAMBIO`), `cambio-viva.ts` (`U`), `cambio_ug2.py` (`U`) |
| Distância entre os eixos (62) | `cambio_ug2.py` (`A`), e todos os raios de eixo, engrenagem, garra, bucha e trava |
| Tambor, eixos dos garfos, trinco, eixo de troca, pedal | `cambio-viva.ts` e `cambio_ug2.py`, com os mesmos números |
| Vista explodida, câmeras, cortes, marcas de tinta e nomes da página do câmbio | `cambio-viva.ts` (`naVista`), `ui/cambio/*` |
| Balança: comprimento (553), larguras, vão do deslizador | `susp_t_ug2.py`; forma simples em `trem-forca.ts`; peças da prancha 28 em `lote22.ts` |
| Linha da corrente (0,105) | `trem-forca.ts`; deslizador e protetor em `lote21.ts` e `lote22.ts` |
| Olhal de cima do amortecedor, que é contado do pivô | `parametros.ts` e `ref/parametros.py` (modelo do monoshock), `susp_t_ug2.py` (`U`) |
| Câmeras e textos das páginas com a mira em número | `ui/f5*.ts`, `ui/*/definicao.ts`, `ui/*/nomes.ts` |
| Malhas da injeção, do arrefecimento, da elétrica e da partida feitas com o lugar do motor | os scripts que leem `lugar_motor.py` |
| Malhas aliviadas da moto inteira | `lab/public/pecas/moto/*.glb` (GERAR=1) |

**3. Muda resultado de experimento** (a conta não muda): E010 e E011 (ângulo da corrente e pivô), E015 (folga da corrente). E004 e E005 não leem o ângulo. Os números novos vão para o caderno e para a página de cada um.

## Etapa 2: o que se moveu (01/01/2027; só verificação)

**P121 e P111 andam juntas.** O pinhão é o eixo de saída do câmbio e a ponta da linha da corrente. Mover um sem o outro deixaria a corrente fora da roda dentada, por isso as duas entram no mesmo commit.

| O quê | Antes | Agora | Como |
|---|---|---|---|
| Pinhão (à frente, altura) | 643, 345 mm | 636, 406 mm | `trans.angulo_balanca` 0,155 |
| Eixo de entrada (e a embreagem) | 688, 388 mm | 678, 385 mm | `ANG_CAMBIO` −0,47 rad e `trans.distancia_eixos_cambio` 47 mm |
| Pivô da balança | 548, 381 mm | 563, 401 mm | `balanca.comprimento` 571 mm e `balanca.angulo_pivo` 0,166 |
| Linha da corrente | 105 mm do meio | 101 mm | `refTrem().yCorrente` |
| Pinhão à coroa | 643,8 mm | 643,8 mm | não muda: corrente de 108 elos |

- **Câmbio:** rodas e eixos encolhem por 47/62, o que dá módulo 2. Garfos, sulcos, tambor, estrela e pinhão ficam no tamanho que tinham. O tambor e o eixo da troca mudam de lado, para baixo dos eixos, como na foto do manual.
- **Balança:** braços que saem rentes à corrente e abrem até passar por fora dela e da coroa; travessa em cintura, pela foto de cima da JL122013. Por essa cintura passa a torre do silencioso.
- **Refeitos pelo mesmo lugar:** tampa do magneto, mangueiras do arrefecimento, tanque, caixa de ar, suporte do quadro.
- **Deslocados por falta de espaço, com lugar suposto antes e depois:** mestre e pedal do freio traseiro (8 mm), interruptor do cavalete (32 mm), pedaleiras do piloto (4 mm).

**Experimentos.** Nenhuma conta mudou. E010, E011 e E015 são as únicas que leem os fatos novos; E004 e E005 não leem. Os números de antes e de agora estão em cada caderno e, em E010 e E015, na página.

**Juízes, uma a uma (nova | anterior):**

| Juiz | Balança | Câmbio |
|---|---|---|
| 1 | 3,5 \| 2,5 | 3,5 \| 2,5 |
| 2 | 4 \| 3 | 3,5 \| 2,5 |
| 3 | 3,5 \| 2,5 | 3,5 \| 2,5 |

O que eles apontam de errado, e fica: reforços da balança em bico reto, curva dos braços marcada demais, suporte do amortecedor alto, orelhas pequenas e iguais; no câmbio, topo do tambor alto e liso (na foto é baixo e em degraus), borda na engrenagem grande e mola curta. Os juízes lembram que parte da diferença no câmbio pode vir do ângulo de vista; a câmera é a mesma para as duas versões.

**Suposto:** eixos dos garfos e trinco; o tambor fica a ~7 mm do ponto lido na foto; braço direito (espelho do esquerdo); quadro em volta do pivô; espaçadores da roda, que não seguem mais a proporção do desenho da prancha (1 para 1,4).

**Ainda errado:** a chapa de troca entra 5,9 mm na cesta da embreagem e o trinco encosta nela e na bomba de óleo. Falta a medida de lado a lado da moto dessas peças.
