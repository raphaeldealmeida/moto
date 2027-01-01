# P130 · Cubo e platô da embreagem

01/01/2027. Só verificação: as fotos entraram na montagem, e nenhum dado publicado foi previsto. Regra e emenda escritas antes de mudar a forma (`docs/margens.md`, "P130").

**Decisão: as duas formas novas ficam.** Cubo 3,67 e platô 3,5 (meta 3,5), na primeira rodada. Os três juízes preferem a nova nas quatro vistas.

## A fonte nova

O anúncio `MCOU6038851662` do Mercado Livre da Colômbia (TUMOTOBOGOTA) traz quatro fotos nítidas do **próprio cubo**, com o código YJP88009. Ele confirma o que se supunha pela N250: copos nos braços, braços que passam dos dentes e o sentido das rampas. Desmente a queixa da P114: a aba tem a largura do modelo. A borda da aba e o ressalto fecham na foto 2 com erro mediano de 1 ponto em 1200, sem mudar raio nenhum.

Do platô YJP88014 não apareceu outra foto. O da N250 (YJR05015, outra moto) mostrou onde fica o bolso cego: atrás da torre.

## Juízes

Três, sem contexto, com nomes neutros e a ordem trocada. Nova / anterior:

| Juiz | Cubo, dentes | Cubo, aba | Platô, face do motor | Torres, plausibilidade |
|---|---|---|---|---|
| 1 | 4 / 3,5 | 3 / 2,5 | 3,5 / 3 | 3,5 / 3 |
| 2 | 4 / 3 | 3,5 / 2,5 | 3,5 / 3 | 3 / 2,5 |
| 3 | 4 / 3,5 | 3,5 / 2,5 | 3,5 / 3 | 3 / 2,5 |
| Média | **4,0** / 3,33 | **3,33** / 2,5 | **3,5** / 3,0 | 3,17 / 2,67 |

O cubo tem média de 3,67 (4,0 e 3,33): passa pela regra, mas o lado da aba, sozinho, fica abaixo de 3,5. O platô passa no limite, e os três dizem ter confiança baixa nele, pelo tamanho da foto. Silhueta do cubo com as janelas: 0,903 e 0,831 (a anterior, 0,915 e 0,847). Ela não melhorou: a nota sobe pelo relevo.

Queixas que ficam: dentes do cubo estreitos e em pé demais; braços sem a ondulação da foto; estriado grande (quem manda nele é o eixo de entrada); por trás, copos sem as paredes altas; no platô, face lisa demais, sem a coroa de dentes da N250, e vãos que cortam a borda de dentro da aba.

`conferencia-p130.jpg`: foto, nova e anterior, em cada vista.

## Conferido

- `embreagem-rampas.test.ts` passa sem mudar uma linha: sentido, folga e contato nas três situações.
- No `embreagem3d.test.ts` mudou só o teste da face do motor, que descreve a forma: bolso atrás da torre, vão ao lado.
- Nenhum fato mudou.

## Suposto

Todas as alturas; a fundura dos bolsos (uns 9 mm), do degrau da aba (0,7) e da cava (uns 4); a distância das câmeras (350 mm); o ângulo das rampas.

**Não lida:** a nota de treinamento da Pulsar 250. Passa de 10 MB, e baixar documento pede a aprovação do dono.
