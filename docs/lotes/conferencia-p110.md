# P110 · Platô da embreagem em 3D (YJP88014)

01/01/2027. Só verificação: nenhum dado publicado foi previsto. A regra foi escrita antes de mudar a forma (`docs/margens.md`, "P110").

**Resultado: passou na segunda rodada, no limite.** A face do motor teve média de 3,5 (a forma anterior, 2,0). A face das torres não aparece em foto nenhuma da peça e teve 2,83 de plausibilidade, igual à anterior.

![Foto, depois e antes, na mesma posição; embaixo, peças da mesma família e a face das torres](conferencia-p110.jpg)

## Qual face a foto mostra

A do **motor**, com a peça de pé sobre as torres. Por isso as torres não se veem.

| | Altura da aba até a mesa | Sombra da aba, para o lado |
|---|---|---|
| Foto da prancha 17 | — | uns 16 mm |
| Desenho de pé sobre as torres | 41 mm | 25 mm |
| Desenho deitado sobre a face do motor | 5 mm | 3 mm |

A luz foi acertada pela sombra da cesta, ao lado na mesma foto (`ref/blender/plato_na_mesa.py`). Na foto, um vulto atrás da aba, no alto à esquerda, cai onde o desenho põe a ponta de uma torre. Os seis juízes, sem saber da hipótese, responderam o mesmo, com 75 a 85 % de certeza.
A sombra da foto é mais curta que a do desenho: pela conta, a aba estaria a uns 25 a 45 mm da mesa. As torres do desenho, com 40 mm, podem estar altas demais (ver "O que ficou aberto").

## O que se procurou

- **Foto melhor da peça: não achei.** A 99rpm (peças da NS200 de 2024) lista `YJP88014` e `YJP88009`, mas a foto é a mesma da prancha, um pouco mais nítida. Entrou na ficha com essa ressalva.
- **Peças da mesma família, que não são da NS200.** Ajudam a entender a construção; nenhuma cota saiu delas, e não entraram na ficha:
  - conjunto da Dominar 400, 3 molas, F.C.C.: [cubo e platô](https://www.chapamotoparts.com.br/embreagem-cubo-plato-bajaj-dominar-d400-2023-a-2025-usado-original) e [platô](https://www.chapamotoparts.com.br/plato-da-embreagem-c-detalhe-dominar-d400-2023-2025-original), ChapaMotoParts;
  - [cubo da Pulsar N250, `YJR05011`](https://partonwheels.com/product/center-clutch-for-bajaj-pulsar-n250/), Part On Wheels. O disco de aço da UG2 (`YJR05012`) é o mesmo código da N250.

## O que mudou

- **Face do motor:** centro saliente até 0,83 do raio, aba mais baixa e abaulada, sulco entre os dois, colar em volta do furo e três pares de cavidades. Antes eram três rebaixos largos com raios finos.
- **Torres:** mais largas e fundidas à base, com rampa de um lado e ponta usinada, onde a placa levantadora encosta. A altura é a de antes.
- **Modelo simples** (`lab/src/pecas/embreagem.ts`) com as mesmas formas. Nenhum fato e nenhuma conta mudou.

## A regra, item por item

| Critério | Deu |
|---|---|
| 1. O teste separa as duas posições | passou |
| 2. Nada atravessa nada, montada, com a manete e ao separar; a malha cabe no modelo simples | passou, sem exceção nova (`embreagem3d.test.ts`, `embreagem-nova.test.ts`) |
| 3. A tampa continua a mais externa em #MOTO | passou, sem mudar o teste (`moto-separar.test.ts`) |
| 4. Nenhum fato nem conta muda | passou |
| 5. Média de 3,5 ou mais na face do motor | 3,33 na primeira rodada, não passou; **3,5 na segunda**, passou |

Notas, nova / anterior. Os juízes viram as duas em ordem trocada, sem saber qual era a nova:

| Rodada | Juiz | Face do motor | Face das torres (plausibilidade) |
|---|---|---|---|
| 1 | A | 3,5 / 2 | 2,5 / 3 |
| 1 | B | 3,5 / 2 | 2,5 / 3 |
| 1 | C | 3 / 2 | 2,5 / 3 |
| 2 | D | 3,5 / 2 | 3 / 2,5 |
| 2 | E | 3,5 / 2 | 2,5 / 3 |
| 2 | F | 3,5 / 2 | 3 / 3 |

Os seis preferiram a nova na face do motor.

## O que os juízes ainda apontam

- O par de cavidades de baixo não bate: na foto há um vão claro e largo, com dois pontos escuros perto do furo.
- A cavidade da direita deixa ver a mesa; na foto ela é escura, com um detalhe dentro.
- O furo parece raso; na foto há uma parede clara e funda. No desenho, os braços do cubo ocupam esse lugar.
- Na face das torres, o disco é liso e as torres parecem soltas perto das peças da família.

## O que é suposto

Todas as alturas, a profundidade das cavidades, as rampas, a forma e a altura das torres, o furo dos parafusos e os raios de canto. O relevo do centro tem 3,5 mm; a foto sugere mais, mas a folga entre os discos é desenhada 6 vezes maior e não sobra espaço até a cesta.

## O que ficou aberto

No cubo da N250, as molas entram em copos fundos, voltados para o motor. Se o da UG2 for igual, as molas assentam mais para dentro, a placa levantadora desce e as torres encurtam uns 10 mm, o que combina com a sombra da foto e com o parafuso de 22 mm. Mexe no cubo, nas molas, na placa e no acionador: fica para outra pendência.
