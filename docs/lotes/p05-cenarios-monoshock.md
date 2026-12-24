# P05: cenários do monoshock (para o dono decidir)

**Decidido em 24/12/2026: o dono escolheu o cenário C (22 cm). O que mudou está no fim.**

Gerado em 21/12/2026 com o modelo de hoje (`entradaArfagem` e `entradaMoto3d`, trocando só `monoshock.dist_pivo` e `monoshock.altura_balanca`). **Só verificação**: nenhum dado publicado foi previsto, e nenhum fato foi alterado.

## Os cenários

| | A (hoje) | B (casca da P13) |
|---|---|---|
| Olhal de baixo, distância ao pivô | 0,12 m | 0,19 m (0,16 a 0,22) |
| Altura sobre a linha pivô–eixo | 0,03 m | 0,09 m (passa da faixa atual de 0 a 0,06) |
| Fonte | medida em desenho em perspectiva, conflito entre figuras | casca do artista sobre a foto BR (P13): foto-calibrada, confiança baixa, sem olhais modelados |

## Resultado (mesma taxa de roda calibrada nos dois)

| Grandeza | A | A com 9 cm | B | B 16 cm | B 22 cm |
|---|---|---|---|---|---|
| Rigidez da mola do amortecedor | 457 N/mm | 452 | **154** | 199 | 137 |
| Curso do amortecedor na compressão de 84 mm da roda | 18 mm | 17 | **32** | 28 | 34 |
| Relação de alavanca (do início ao fim do curso) | 0,23 → 0,20 | 0,24 → 0,18 | **0,38 constante** | 0,34 → 0,32 | 0,40 → 0,41 |
| Taxa de roda (início → fim) | 23 → 17 N/mm (amolece) | 25 → 8 (amolece muito) | **22 → 22 (linear)** | 23 → 18 | 22 → 25 (endurece pouco) |
| Anti-agachamento (E010) | 130 % | 130 % | 130 % | 130 % | 130 % |
| Arrancada: arfagem máx. / final | 1,70° / 1,43° | 1,70° / 1,41° | 1,71° / 1,44° | 1,71° / 1,44° | 1,71° / 1,45° |
| Arrancada: compressão traseira final | −9,6 mm | −10,1 | −9,3 | −9,5 | −9,2 |
| Freada: arfagem final | −5,58° | −5,47° | −5,70° | −5,62° | −5,75° |
| E011: limite do wobble | 142 km/h | 142 | 142 | 142 | 142 |
| E011: weave a 20 e 30 m/s | 1,89 e 2,54 Hz | igual | igual | igual | igual |

## O que isso diz

1. **E010 e E011 mal mudam** (arfagem e compressão variam ≤ 0,2 mm ou 0,2°; wobble e weave idênticos), porque a taxa de roda é calibrada pela carga e pelo sag e não pelo olhal. Não é isso que a decisão afeta.
2. **O que muda é o que a página mostra do amortecedor:** a mola de 457 N/mm (A) é uns 3 vezes mais dura que a de motos desse porte (cerca de 100 a 200 N/mm), e o amortecedor percorreria só uns 26 mm para 120 mm de roda. Em B a mola cai para ~154 N/mm e o curso do amortecedor para ~45 mm: mais plausível, mas ainda abaixo dos 60 a 66 mm típicos de 400 cc (a casca não tem olhais, então 0,19 m também é incerto).
3. **A progressividade muda de sinal:** em A a suspensão amolece ao comprimir; em B fica quase linear (e endurece de leve com 22 cm). Os manuais não dizem qual é.
4. **B passa da faixa de `monoshock.altura_balanca` (0 a 6 cm)**: adotar B exige alargar a faixa, com fonte só da casca.

## Decisão pedida

- **Escolha A**: nada muda; a ficha do monoshock segue com mola de ~457 N/mm, e o conflito fica registrado.
- **Escolha B**: `monoshock.dist_pivo` = 0,19 m (faixa 0,16 a 0,22) e `monoshock.altura_balanca` = 0,09 m (faixa 0,06 a 0,12), com fonte "casca da P13, foto-calibrada, confiança baixa"; regenerar `dados/casos` (`ref/gerar_casos.py`) e refazer o sinal da progressividade na página E010.
- **Esperar**: manter A até a P15 achar foto ou anúncio da balança ou do amortecedor com os olhais.

Nada foi aplicado. Reprodução: trocar os dois fatos por `Subst` em `entradaArfagem('arrancada', s)` e `entradaMoto3d(s)`.

## 24/12/2026: cenário C, lido no desenho da balança, e o que separa os três

Só verificação: nenhum dado publicado foi previsto, e nenhum fato foi alterado. A rigidez da mola e o curso do amortecedor não foram achados na web (três buscas). Reprodução: `python3 ref/olhal_desenho.py`.

**De onde vem o C.** Três desenhos de computador da balança (BikeAparts, 99rpm e prancha 26 do catálogo UG2) mostram o suporte do amortecedor com o furo. As linhas paralelas continuam paralelas, então a proporção vale, e a escala sai do comprimento da balança (0,553 m). As três figuras parecem o mesmo modelo de computador: contam como uma fonte, não como três.

| | A (hoje) | B (casca) | C (desenho) |
|---|---|---|---|
| Olhal de baixo, distância ao pivô | 0,12 m | 0,19 m | **0,222 m** (0,20 a 0,25) |
| Altura sobre a linha pivô-eixo | 0,03 m | 0,09 m | **0,083 m** (0,067 a 0,10) |
| O amortecedor encurta (roda: 120 mm) | 26 mm | 46 mm | **48 mm** (45 a 50) |
| Roda ÷ amortecedor | 4,6 | 2,6 | **2,5** |
| Mola | 457 N/mm | 154 N/mm | **139 N/mm** (130 a 158) |
| Mola, com a taxa de roda na faixa toda (15 a 32 N/mm) | 312 a 665 | não calculada | 94 a 202 |
| Força da mola com a moto parada | 5.130 N | 2.970 N | **2.820 N** |
| Força no fim do curso | 13.300 N | 7.900 N | **7.560 N** |
| Taxa de roda, início e fim | 23 e 17 N/mm (amolece) | 22 e 22 | **22 e 25 (endurece pouco)** |
| Inclinação do amortecedor | 97° (para trás) | 63° | **54°** (para a frente) |

**Três conferências que não usam a posição do olhal do C**

| Conferência | Resultado | A | B | C |
|---|---|---|---|---|
| Mola pelas fotos da JL122006 (arame, diâmetro, voltas) | 105 N/mm (65 a 155) | não bate | no limite | bate |
| Casca do artista (P13): 0,19 m e 0,09 m | faixas 0,16 a 0,22 e 0,06 a 0,12 | não bate | é a origem do B | no limite da distância; bate na altura |
| Lado para onde o amortecedor inclina (prancha 26 e casca) | para a frente | não bate | bate | bate |

Para dar 457 N/mm, com o diâmetro e as voltas da foto, o arame teria uns 17 mm; a foto mostra 10 a 14 mm.

**O que segue incerto**
- A mola fotografada é a da JL122006; a da UG2 é a JF122134, cuja única foto está em perspectiva forte e não foi medida.
- A conta da mola depende da quarta potência do arame: 10 % de erro no arame viram uns 45 % na rigidez. Ela serve para excluir o A, não para escolher entre B e C.
- A faixa do C supõe o suporte no meio da moto, com até 20 mm de desvio, e a vertical do desenho igual à da moto.
- A mola do modelo sai da taxa de roda de 22 N/mm, que é suposta.
- E010 e E011 não foram rodados com o C. Com o B quase não mudaram, porque a taxa de roda é a mesma.

**Recomendação: C.** É medido na própria peça, inclusive no desenho da UG2. O B fica como conferência.

**Se o dono escolher C (ou B):** mudar `monoshock.dist_pivo` e `monoshock.altura_balanca` (com a faixa nova), regenerar `dados/casos`, rodar E010 e E011, refazer no Blender o suporte, o quadro e a balança de `#F5-SUSPT`, trocar os números dos textos e repetir o teste de peça atravessando peça.

## Aplicado: cenário C (escolha do dono, 24/12/2026)

| O quê | Antes | Depois |
|---|---|---|
| `monoshock.dist_pivo` | 0,12 m (0,08 a 0,25) | 0,222 m (0,20 a 0,25) |
| `monoshock.altura_balanca` | 0,03 m (0 a 0,06) | 0,083 m (0,067 a 0,12, até a casca) |
| E010, arrancada: arfagem máxima | 1,70° | 1,71° |
| E010, arrancada: compressão traseira final | -10,1 mm | -9,7 mm |
| E010, freada (caso 1 de `dados/casos`): arfagem final | -6,86° | -6,86° |
| E010, texto do amortecedor | 26 mm, amolece | 48 mm, endurece 13 % |
| E011, weave e wobble a 10 e 30 m/s | | iguais até a quarta casa |

Na página `#F5-SUSPT`, suporte, travessa e quadro foram refeitos no Blender. O pistão e a guia desceram 10 mm e o batente ficou mais curto, para caber o curso maior (interior suposto). Um teste novo confere o ponto do suporte e que o amortecedor inclina para a frente.

**A forma nova foi julgada de novo** (o suporte e a travessa mudaram), por três juízes às cegas, com as perguntas da P40: 3,57 · 3,57 · 3,50, média **3,55** (mínimo 3,5; era 3,56). Os três explicaram o mecanismo certo.

| Peça | Notas | Média |
|---|---|---|
| Mola | 3,5 · 3,5 · 3,5 | 3,50 |
| Corpo e reservatório | 3,5 · 4,5 · 4 | 4,00 |
| Haste e olhais | 4 · 4 · 3,5 | 3,83 |
| Amortecedor inteiro | 4 · 4 · 3,5 | 3,83 |
| Balança | 3,5 · 3 · 3,5 | 3,33 |
| Esticadores | 3 · 3,5 · 3 | 3,17 |
| Pontas da balança | 3,5 · 2,5 · (junto com os esticadores) | 3,00 |

Depois disso mudaram só frases dos passos 1, 4, 5 e 6 e o lugar de três nomes. Ficou: travessa lisa demais, esticadores em gota, nomes amontoados na vista explodida, gráfico da lomba sem escala e o corte do passo 5 sem setas para o óleo.

**Mais uma conferência:** o amortecedor Endurance `S3C0100101` é anunciado com 32 cm estendido (`docs/fontes-sites.md`); o modelo dá 31,4 cm com a roda solta. Isso pesa pouco: o comprimento do modelo já veio de anúncios.

