# P122: altura da casca em relação às rodas

Escrito em 01/01/2027. A primeira parte (medida e decisão) foi escrita **antes de mexer em qualquer malha**. Só verificação: são leituras de foto, não medida da moto, e as fotos são as mesmas da montagem.

Medir de novo (uns 30 s; só lê): `~/.local/bin/blender -b --python ref/blender/medir_casca.py -- saida.json`

## Por que a casca ficou alta

As cotas da casca foram lidas com câmeras ajustadas pela silhueta da própria casca. Numa foto de lado, a silhueta quase não prende a elevação: na giro-11 aquela câmera olha 6,2° de cima, e na giro-05, 3,7°. Com os pneus, as pontas dos eixos e pontos da carroceria, sem a casca, dá 0,8 ± 0,9° e 1,3 ± 0,7°. Um ponto a 150 mm do meio da moto, lido com 4° a mais, sobe uns 10 mm. Um ponto no meio da moto não sobe.

É isso que a medida mostra: o que fica no meio (banco, topo do tanque, rabeta) está no lugar, e o que fica dos lados está uns 10 mm alto.

## Como se mediu

Oito fotos do giro (4 a 7 pela direita, 9 a 12 pela esquerda), com as duas rodas inteiras. Câmeras, seção e raio dos pneus e a posição de 49 pontos saem de um ajuste só. A única hipótese sobre a carroceria é que o lado esquerdo é o espelho do direito. Sobra média: 0,8 a 1,1 pixel nos pontos (1 pixel vale uns 2 mm). Nos parafusos das tampas do motor, 0,1 a 0,5.

As outras fotos ficaram de fora: na 1 e na 8 uma roda cobre a outra; nas 2, 3 e 13, parte dos pontos some; a 14 repete a 12. A foto de cor é igual à giro-05, e as do dono entraram na P116 pelo quadro.

**Conferências:** virabrequim ao eixo de entrada, 84,9 mm (o 3D usa 85, e o número não entrou no ajuste). Pivô a 401 mm e virabrequim a 382 mm contados dos eixos, contra 400 ± 7 e 376 ± 10 da P116, por outro caminho.

**Uma conferência não passou, e mudou a medida.** A regra pedia que as pontas dos eixos, fora do ajuste, caíssem a até 3 pixels. Caíram a até 8 pixels. Por isso elas entraram no ajuste, com o raio dos pneus livre. Elas deixaram de ser conferência, e ainda sobra nelas 1 a 2 pixels.

**Duas referências.** O pneu da foto sai uns 3,6 mm maior em raio que o do fato. Contada do chão, como no resto do projeto, a casca está alta o que mostra a tabela. Contada dos eixos, está mais 3,6 mm alta. A decisão usa o chão.

## Quanto cada parte está alta (mm, casca menos foto)

| Parte | Altura, do chão | Para a frente | Está fora? |
|---|---|---|---|
| Banco | 3,0 ± 3,3 | – | não |
| Tanque, topo | 2,0 ± 3,8 | – | não |
| Rabeta e garupa, topo | 0,0 ± 3,3 | – | não |
| Rabeta, ponta da frente | 3,0 ± 3,8 | −4,9 ± 3,0 | não |
| Quadro (viga, pivô, suportes do motor) | **11,0 ± 3,6** | −2,8 ± 3,7 | sim |
| Abas do tanque | **10,6 ± 3,1** | −0,3 ± 3,6 | sim |
| Tampas laterais | **10,0 ± 2,7** | −8,2 ± 6,2 | sim |
| Radiador e defletores | **9,9 ± 3,0** | −5,3 ± 16 | sim |
| Quilha | **11,7 ± 3,4** | −1,2 ± 6,4 | sim |
| Carcaça do motor, lado esquerdo | **15,4 ± 2,7** | **−15,2 ± 3,2** | sim |
| Carcaça do motor, lado direito (tampa da embreagem) | 3,8 ± 2,5 | −3,6 ± 1,9 | no limite |
| Escape, fundo | **16,3 ± 3,4** | – | sim |

Máscara e farol, de olho nas duas fotos de lado: 0 a 2 pixels, não estão fora.

Contados dos eixos, o banco daria 7, o topo do tanque 5 a 6 e a rabeta 4. Pode, portanto, haver uns 4 a 7 mm também no topo. Com estas fotos não dá para separar isso do raio do pneu.

## Decisão

Não é só câmera: a câmera errada explica a origem, mas o desenho ficou com o erro. Das duas saídas da pendência, vale a segunda, **corrigir o quadro e a carcaça com o que se prende a eles**. Descer o conjunto de cima inteiro tiraria do lugar o banco, o tanque e a rabeta, que já casam com as fotos.

- **Corpo do quadro, 10,5 mm para baixo** (média das cinco partes que concordam): viga, suportes, abas, radiador com os defletores, quilha, protetor, cárter, cilindro e tampas laterais.
- **Tampa esquerda do motor:** 15,4 mm para baixo e 15 mm para a frente. **Tampa da embreagem:** 4 mm para baixo e 3,5 para a frente, para as duas serem do mesmo motor: a distância entre os centros delas dava 78 mm, contra 85.
- **Escape:** 16,5 mm embaixo, e o mesmo que o quadro na ponta que entra no cabeçote.
- **Ficam:** tanque, tampa central, banco, rabeta, máscara, painel, garfo, guidão, rodas, balança e amortecedor.

---

# Segunda parte: depois de mexer

O deslocamento de cada corpo está num lugar só, `ref/blender/casca_lugar.py`. As fichas das tampas laterais e dos defletores andam pelo mesmo número (`DESCE_QUADRO`, em `lab/src/ui/pecas-soltas.ts`), e `lab/test/casca-lugar.test.ts` confere os dois. O motor de dentro não se moveu.

Imagem: `conferencia-p122.jpg` (foto, antes e depois, nas duas fotos de lado, com linhas na mesma altura).

## Três ajustes que a conferência de perto pediu

- **Borda de baixo do banco:** desce 10,5 mm com a tampa lateral; o topo fica. Com a tampa no lugar novo abria-se uma fresta, e a foto mostrou que era a borda do banco que estava alta (uns 6 pixels), como tudo o que fica dos lados.
- **Chifre da aba:** só a borda de fora desce. A de dentro, junto ao garfo, já estava no lugar. Atrás, onde ele assenta na capa do tanque, desce metade.
- **Tampa do pinhão:** a borda de trás foi alongada em 15 mm para continuar escondida pela viga.

## Medida de novo (mm, casca menos foto)

| Parte | Antes | Depois |
|---|---|---|
| Quadro | 11,0 ± 3,6 | 0,5 |
| Abas do tanque | 10,6 ± 3,1 | 0,1 |
| Tampas laterais | 10,0 ± 2,7 | −0,5 |
| Radiador e defletores | 9,9 ± 3,0 | −0,6 |
| Quilha | 11,7 ± 3,4 | 1,2 |
| Carcaça esquerda | 15,4 ± 2,7 (x −15,2) | 0,0 (x −0,2) |
| Carcaça direita | 3,8 ± 2,5 | −0,2 |
| Escape, fundo | 16,3 ± 3,4 | 0,0 |

Isto confere a conta, não a medida: o deslocamento saiu dela.

## Motor de dentro e carcaça de fora

| | De dentro (x; z) | Tampa, antes | Tampa, depois | Diferença em altura |
|---|---|---|---|---|
| Virabrequim × tampa do magneto | 772; 377 | 753; 397 | 768; 381,6 | 20 → **4,6 mm** |
| Eixo de entrada × tampa da embreagem | 688; 387,8 | 675,2; 394,6 | 678,7; 390,6 | 6,8 → **2,8 mm** |

Menos de 8 mm nos dois. Em x, a tampa da embreagem ainda fica 9 mm atrás do eixo.

## Silhueta por foto (IoU)

Só as oito fotos medidas têm câmera nova. "Guardadas": as de `dados/casca-ug2-cameras.json`, paradas. "Reajustadas": a rotina de sempre, em cada versão.

| Foto | Novas: antes | depois | Guardadas: antes | depois | Reajustadas: antes | depois |
|---|---|---|---|---|---|---|
| 01 | – | – | 0,8909 | 0,8941 | 0,8916 | 0,8963 |
| 02 | – | – | 0,9173 | 0,9194 | 0,9196 | 0,9223 |
| 03 | – | – | 0,9099 | 0,9142 | 0,9134 | 0,9173 |
| 04 | 0,9149 | 0,9172 | 0,9144 | 0,9196 | 0,9200 | 0,9244 |
| 05 | 0,9069 | 0,9102 | 0,9081 | 0,9090 | 0,9080 | 0,9124 |
| 06 | 0,9125 | 0,9142 | 0,9143 | 0,9180 | 0,9158 | 0,9213 |
| 07 | 0,9230 | 0,9246 | 0,9243 | **0,9226** | 0,9320 | 0,9335 |
| 08 | – | – | 0,8815 | 0,8843 | 0,8930 | 0,8986 |
| 09 | 0,9089 | 0,9124 | 0,9288 | 0,9332 | 0,9297 | 0,9359 |
| 10 | 0,8920 | 0,8949 | 0,9110 | 0,9143 | 0,9128 | 0,9207 |
| 11 | 0,8792 | 0,8858 | 0,8813 | 0,8819 | 0,8820 | 0,8856 |
| 12 | 0,9054 | 0,9086 | 0,9059 | 0,9118 | 0,9122 | 0,9178 |
| 13 | – | – | 0,9302 | 0,9341 | 0,9303 | 0,9330 |
| 14 | – | – | 0,9191 | 0,9235 | 0,9161 | 0,9229 |
| **Média** | **0,9054** | **0,9085** | **0,9098** | **0,9129** | **0,9126** | **0,9173** |

A única queda é a da foto 07 com a câmera guardada (0,0017). Com a câmera nova ou reajustada ela sobe.

## Encontros, peça por peça

Vistos de perto, antes e depois, em oito fotos (04 a 07 e 09 a 12).

| Encontro | Resultado |
|---|---|
| Rodas e pneus | nenhum ponto da casca entra no pneu; a menor folga entre as partes movidas é a do escape com o pneu traseiro: 30,2 → 29,8 mm |
| Garfo | a aba desce ao lado dele, sem tocar; a borda de dentro do chifre não mudou |
| Balança e pivô | a viga desce com o furo do pivô, que passa a casar com a foto; a balança fica |
| Amortecedor | fica; a viga e a tampa cobrem um pouco mais o topo da mola |
| Guidão | não muda |
| Apoios dos pés | as pedaleiras ficam; a viga atrás delas desce |
| Banco × tampa lateral | fechado, pela borda do banco |
| Chifre × capa do tanque | fechado |
| Tampa do pinhão × viga | fechado |
| Nariz do banco × chapa preta | a fresta já existia, e a foto também a tem (uns 5 pixels, escura); uma peça de dentro aparece nela uns 2 pixels a mais que antes |

## Juízes

Três, sem contexto, às cegas, com a ordem trocada; uma rodada. Nota de 0 a 5 só para a altura em relação às rodas.

| Juiz | Casca de antes | Casca nova | Preferiu |
|---|---|---|---|
| 1 (nova como B) | 2 | 4,5 | a nova, nos dois lados |
| 2 (nova como A) | 2 | 4,5 | a nova, nos dois lados |
| 3 (letra sorteada por lado) | 2,5 e 2 | 4,5 e 4 | a nova, nos dois lados |

Os três apontaram na casca nova: a ponta de baixo da tampa lateral uns 5 pixels baixa; a junta do chifre com o tanque com degrau (dois deles com clareza); e o parafuso lateral da capa mais longe da foto. **Depois da rodada** foram refeitos a junta do chifre, que passou a descer metade, e o parafuso, que voltou à altura de antes. Essa versão final não foi julgada de novo, e nela as alturas das marcas lidas pelos juízes não mudaram, fora a do parafuso.

## O que fica aberto

- Tampas laterais: a tela casa com a foto, mas a ponta de baixo está uns 10 mm baixa. É forma da peça, e a malha tem nota; não foi tocada.
- Parafuso lateral da capa: uns 52 mm à frente do da foto.
- Para-lama dianteiro: 10 a 14 mm alto. Copo do freio traseiro: uns 10 mm alto, de olho.
- Pivô da balança de dentro a 381 mm, contra 401 a 405 nas fotos.
- As câmeras guardadas erram a elevação nas fotos de lado. A página que põe a casca sobre a foto ainda as usa.
- O topo (banco, tanque, rabeta) pode ter 4 a 7 mm, se a altura for contada dos eixos.
