# Conferência da P87: o que fica em volta das rodas

31/12/2026. Só verificação: nada aqui foi medido na moto, e nenhum dado publicado foi previsto pelo modelo.

## O que as fotos deram

Fotos de peças usadas da ChapaMotoParts ("DOMINAR NS 200 2025-2026"), com a perspectiva desfeita: a borda é um círculo, e os furos ou a borda dão a escala.

| Medida | Antes | Agora | De onde |
|---|---|---|---|
| Roda fônica dianteira | raio 65, 40 janelas (suposto) | raio 80,2, 56 janelas | 00531575, duas fotos (80,5 e 80,2); escala: furos no raio 54,5, os do disco |
| Roda fônica traseira | raio 65 (suposto) | raio 56,4, 48 janelas | 00531576 e 00515442, três fotos (56,6, 56,4 e 55,8); escala: furos no raio 32,4, as orelhas do cubo |
| Disco traseiro, plano | y = -85 (suposto) | y = -63 | apoios do cubo em -61 mais meia espessura |
| Disco traseiro, parafusos | raio 66 | raio 61 | a foto do disco dá 61,4; os apoios do cubo, 61 |
| Eixos | 17 mm | 15 mm | furo do 6202 e do 6302; "AXLE DIA 15" na prancha 31 da UG2 |

Três encaixes não foram usados para montar e bateram: o furo do sensor no suporte da pinça traseira cai a 51 mm do eixo, dentro da faixa das janelas (42 a 54); o bojo do pé do garfo, a
73 a 75 mm, contra 65 a 77 das janelas dianteiras; e os furos do disco traseiro, 61,4 contra 61 dos apoios. São coerência entre fotos, não validação.

## Montagem e colisão

`lab/test/roda-vizinhas.test.ts` põe as malhas no lugar da moto e gira a roda em cinco posições, desiguais de propósito por causa da simetria, com o freio solto; na posição zero, também com ele apertado.
Nada que gira bate em pinça, suporte, sensor, espaçador, eixo ou balança. Dois casos acusam erro de propósito: a fônica dianteira onde ficava antes entra no cubo, e o conjunto traseiro em -85 entra na balança.

## Juízes sem contexto

| Item | Rodada 1 (A, B) | Rodada 2 (C, D) |
|---|---|---|
| Montagem dianteira e traseira | 4 e 4 (só B) | - |
| Roda fônica dianteira | 4,5 / 4,5 | 4,5 / 4,5 |
| Roda fônica traseira | 4,5 / 4,5 | 4,5 / 4 |
| Disco traseiro | 3,5 / 3,5 | 4 / 3,5 |
| Sensor | 2,5 / 2,5 | 3 / 2,5 |
| Parafusos do disco dianteiro | 2,5 / 2,5 | 3,5 / 3 |

Entre as rodadas: abas do miolo do disco, corpo e capa do sensor, ressalto, rosca e encaixe Torx dos parafusos. O sensor (2,75) e os parafusos (3,25) seguem abaixo da meta de 3,5.
Motivo: a cabeça do sensor tem uns 70 pixels nas fotos, o que não basta para ler a forma; a saída do cabo foi encurtada para caber entre o suporte e a balança. Nos parafusos, o ressalto só tem a altura das duas chapas que ele centra.

## Supostos

- Espessura das rodas fônicas (2 mm) e folga do sensor (1 mm).
- Vão de uns 8 mm entre o rolamento direito e o olhal do suporte traseiro, dividido entre os dois espaçadores.
- Fundo dos alojamentos dos rolamentos e comprimento dos tubos entre eles.
- Bojo do sensor no pé do garfo: forma simples (L1).
- Retentor traseiro (prancha 34, item 17): não desenhado, sem cota.
- A UG2 lista seis parafusos no disco dianteiro; a roda, o disco e a foto têm cinco. Ficaram cinco.
