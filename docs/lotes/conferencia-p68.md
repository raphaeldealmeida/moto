# P68 · A casca da moto como a UG2: conferência

Data: 27/12/2026. Regra escrita antes de medir em `docs/margens.md` ("P68"), commit 2b589e5. **Só verificação**: forma aproximada (nível A), sem cota medida na moto.

## Resultado

| Critério | Resultado | Passou |
|---|---|---|
| 1. Silhueta nas 4 fotos separadas: média ≥ 0,90, nenhuma < 0,87, nova melhor nas 4 | média 0,918, menor 0,900 | sim |
| 2. Três juízes escolhem a nova e nota de forma ≥ 3,5 | 1ª rodada: 3,33 (**reprovou**). 2ª rodada: 3 de 3 e 3,50 | sim, **no limite exato** |
| 3. Nenhuma peça da versão antiga; protetor de motor presente | farol em várias lentes, garfo invertido, disco redondo, tela digital, protetor visto pelos três | sim |
| 4. Cores ligadas às fotos | 12 de 12 em cada rodada | sim |
| 5. Tela em 390 px e computador, dois temas, sem erro de console | conferida por captura | sim |

## Silhueta (IoU, a mesma rotina para as duas)

| Foto separada | Antiga | Nova |
|---|---|---|
| giro-03 | 0,873 | 0,900 |
| giro-07 | 0,860 | 0,927 |
| giro-10 | 0,854 | 0,913 |
| giro-13 | 0,867 | 0,930 |
| média | 0,864 | 0,918 |

Nas 14 fotos a nova fica entre 0,892 e 0,930 (`dados/casca-ug2-cameras.json`). A câmera de cada foto é ajustada pela própria silhueta, o que favorece as duas. As fotos separadas são da mesma sessão das outras dez: ângulo novo, não fonte independente. Elas foram medidas em duas versões, a de cada rodada; a segunda foi corrigida pelo que os juízes disseram, não por essas quatro medidas.

## Juízes

Notas de forma, de 1 a 5. A ordem A/B foi trocada entre os juízes.

| Rodada | Juiz | Nova | Antiga | Escolheu a nova |
|---|---|---|---|---|
| 1 | 1 | 3,5 | 2,5 | 4 de 4 vistas |
| 1 | 2 | 3 | 2,5 | 4 de 4 |
| 1 | 3 | 3,5 | 2,75 | 4 de 4 |
| 2 | 4 | 3,5 | 2,75 | 4 de 4 |
| 2 | 5 | 3,5 | 2,75 | 4 de 4 |
| 2 | 6 | 3,5 | 2,75 | 4 de 4 |

**Corrigido entre as rodadas:** farol com recuo e lentes salientes, máscara mais estreita no alto, abas do para-brisa sem fresta, canto de baixo da aba do tanque, protetor de corrente, sulcos do pneu, aba do para-lama no garfo, colmeia do radiador.

**Mudou na instrução da 2ª rodada:** ela avisa que a barra ao lado do motor existe na moto real e está nos dois modelos. Na primeira, juízes descontaram a barra por não a verem na foto (é preta sobre preto; a foto de frente mostra). O aviso vale para os dois modelos, mas pode ter ajudado a nota: as duas rodadas não são iguais.

## O que os juízes ainda apontam (P69)

- Aba do tanque: borda de baixo irregular e uma ponta preta na emenda com a peça escura.
- Para-lama dianteiro arredondado, com bico curto; na foto é longo e afiado.
- Lâmina escura solta acima do pisca; cilindro claro atrás do painel.
- Três retângulos no lugar do "200" (o número fica de fora por regra); lanterna em tiras com vãos.
- Sulcos do pneu esparsos; caixa do escape reta; protetor de corrente fino.

## O que não foi conferido

- **Vista de cima:** não achei foto da moto inteira de cima. O botão "De cima" existe, sem foto para comparar.
- **Cores:** os tons foram escolhidos pelas fotos do site, não por código de tinta.
- **Peças por dentro:** o silencioso, o farol e o painel que aparecem no raio X ainda têm a forma antiga (P69).

## Efeito nas outras páginas

O banco da UG2 é mais baixo que o da casca antiga, e a bateria furava o assento. `eletrica.bateria_z` (só desenho, confiança baixa) passou de 0,778 para 0,760 m, dentro da faixa. No teste que confere a cobertura, a prova de que ele acusa erro passou a usar a altura antiga.

`ns200-fantasma.glb` ficou sem uso no site e continua no repositório; `ns200-casca.glb` é a base da nova.
