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
