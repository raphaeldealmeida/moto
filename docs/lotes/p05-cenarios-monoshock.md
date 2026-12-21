# P05: dois cenários do monoshock (para o dono decidir)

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
