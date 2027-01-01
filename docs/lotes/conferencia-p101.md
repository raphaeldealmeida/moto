# P101 · Admissão inclinada

01/01/2027. Só verificação: nenhum dado publicado foi previsto. A regra foi escrita antes de mudar o desenho (`docs/margens.md`, "P101").

**Resultado: sete dos oito critérios passam. A tampa com o duto não chegou à meta: média de 2,97 (a anterior, 2,27), contra os 3,5 pedidos.** Fica publicada assim, com o motivo na ficha.

![Foto e modelo, antes](conferencia-p101-antes.jpg)

![Foto e modelo, depois](conferencia-p101-depois.jpg)

![A página da injeção, com as poses e câmeras dela, no Blender](conferencia-p101-pagina.jpg)

## O que mudou

- Corpo de borboleta, injetor, caixa, tubo de ligação e duto pendem 26° para a frente. Quatro figuras da nota de treinamento da versão anterior dão 30°, de 26 a 34°; com 30° a boca da admissão só encontra o cabeçote se o motor baixar.
- O duto não faz mais o S: corre num plano só, subindo 17° em relação à tampa, com 317 mm no eixo (a foto dá 347 ± 10 %: 312 a 382).
- Mangueira, cabos, respiro, purga, sensor de temperatura, cabeçote simples, fluxos, etiquetas e câmeras foram juntos.
- Os dois pares que esperavam a P101 saíram de `pares-por-dentro.ts`. Entraram dois contatos de encaixe rasos: coletor com corpo de borboleta (0,3 mm) e disco de embreagem com a peça `u17.5` (0,2 mm).

## A regra, item por item

| Critério | Deu |
|---|---|
| 1. Fato com fonte, faixa e a diferença entre medido e usado | passou (`injecao.admissao_inclinacao`) |
| 2. O conjunto gira junto e encontra o cabeçote | passou (`inj-vizinhos.test.ts`) |
| 3. Duto num plano só, de 312 a 382 mm | passou: 317 mm, perto do limite de baixo |
| 4. Vizinhos sem exceção nova; os dois pares fora da lista | passou |
| 5. Cabeçote simples e sensor a menos de 15 mm do detalhado | passou |
| 6. Peças nomeadas dentro do quadro, tela larga e celular | passou pela conta da câmera (`inj-vistas.test.ts`); falta olhar no navegador |
| 7. Nenhuma conta de experimento muda | passou |
| 8. Tampa com o duto com média de 3,5 ou mais | **não passou**: 2,77 na primeira rodada e 2,97 na segunda |

## As notas

Três juízes sem contexto por rodada, todos novos, com a ordem trocada e sem saber qual era a nova.

| Rodada | Juiz | Nova | Anterior | Mais parecida |
|---|---|---|---|---|
| 1 | 1 | 3,0 | 2,3 | nova |
| 1 | 2 | 2,6 | 2,0 | nova |
| 1 | 3 | 2,7 | 2,1 | nova |
| 2 | 4 | 2,8 | 2,3 | nova |
| 2 | 5 | 3,2 | 2,2 | nova |
| 2 | 6 | 2,9 | 2,3 | nova |

Na primeira rodada o duto era um "C" aberto demais, sem o trecho reto. A correção fez o trecho reto e fechou o cotovelo, e passou do ponto: os três da segunda rodada viram um "L". De frente, cinco dos seis acharam a curva antiga mais fiel.

## Por que não chegou

- **A tampa é rasa.** As câmeras de três das fotos só concordam entre si com o teto a uns 75 a 79 mm da aba; no desenho são 47. Acima da aba há de 51 a 60 mm livres até o tanque.
- **O duto sobe pouco.** Nas fotos são uns 27° em relação à tampa; acima de 17° ele bate na unidade do ABS, na bomba e nas mangueiras.
- As duas coisas têm a mesma causa provável: o motor do 3D está uns 36 mm mais alto que o da figura de lado. Por isso a admissão não pode descer.
- **A curva do duto** é defeito do desenho, não do espaço: o certo fica entre as duas formas julgadas.

## O que ficou aberto

O lugar do motor: virabrequim a 776 e 360 mm na figura, contra 772,6 e 396,3 no 3D; cilindro a 9°, contra 20°; triângulo virabrequim, entrada e saída do câmbio girado de 30 a 50°. Câmbio, óleo, embreagem, partida e válvulas nascem desse lugar, então é pendência própria. Com o motor no lugar, refazer a altura da tampa e a curva do duto, e julgar de novo.
