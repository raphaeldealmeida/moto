# P112 · Bomba d'água e cilindro mestre dianteiro no lugar das fotos (01/01/2027; só verificação)

**Como foi lido.** Pontos marcados à mão em recortes ampliados das fotos do giro da UG2 e triangulados com as câmeras da P122, que saem só dos pneus e da carroceria. Script: `ref/blender/medir_bomba_mestre.py`. A faixa é a de dois desvios, com o sorteio das câmeras e meio pixel de leitura. Milímetros: x à frente do eixo de trás, y para a esquerda do meio, z contado dos eixos das rodas.

| Ponto | x | y | z | Faixa (x, y, z) | Fotos | Sobra (px) |
|---|---|---|---|---|---|---|
| Parafuso da bomba, de cima, atrás | 830,2 | −68,4 | 401,9 | 1,8; 4,6; 1,5 | 3 | 0,1 |
| Parafuso da bomba, de cima, na frente | 867,0 | −69,2 | 400,9 | 2,2; 5,1; 1,7 | 3 | 0,2 |
| Parafuso da bomba, de baixo, atrás | 802,1 | −67,6 | 350,6 | 2,9; 4,8; 1,3 | 2 | 0,3 |
| Parafuso da bomba, de baixo, na frente | 860,9 | −69,7 | 340,9 | 1,6; 5,0; 1,4 | 3 | 0,3 |
| Parafuso da bomba, o mais alto | 841,7 | −72,8 | 442,4 | 2,5; 9,2; 1,8 | 2 | 0,1 |
| Tubo na boca da bomba (meio, no olho) | 879,3 | −90,6 | 378,7 | 2,1; 5,5; 1,7 | 3 | 1,2 |
| Tubo na abraçadeira (meio, no olho) | 926,4 | −81,6 | 419,9 | 2,0; 5,7; 1,5 | 3 | 1,0 |
| Emblema da tampa da embreagem | 678,5 | −143,1 | 386,1 | 2,5; 6,6; 2,4 | 2 | 0,1 |
| Parafuso da tampa da embreagem, na frente | 794,8 | −115,1 | 384,5 | 2,1; 5,2; 1,6 | 3 | 0,2 |
| Mestre: cabeça do parafuso da mangueira | 1045 | −110 | 1044 | 5,5; 4,9; 4,7 | 2 | 1,3 |
| Mestre: meio do alto do reservatório | 1027 | −168 | 1080 | 6,3; 5,9; 4,5 | 2 | 0,7 |

## Bomba d'água

- **Antes:** eixo em 803 e 317, a 125 mm do meio, por fora da tampa da embreagem. Eram 40 e 60 mm a partir do virabrequim, sem fonte.
- **Agora:** eixo em 830 e 370, a 53 mm do meio. A bomba fica **à frente** da tampa da embreagem, e não sobre ela: por isso o par some sem recorte nenhum na tampa.
- **Forma:** os cinco furos passam para o desenho lido nas fotos, e a boca sai 36 mm da junta (eram 17). O tubo em T e as duas mangueiras foram refeitos para chegar nela.
- **Balanceador:** anda junto, porque a bomba está na ponta dele (prancha 12 da UG2). Fica a 68 mm do virabrequim; a foto de lado do manual da FI ABS dava 72 ± 5. A mesma prancha mostra a engrenagem na outra ponta: ela passou para o lado esquerdo, e o eixo simples ficou mais curto.

## Cilindro mestre dianteiro

- **Para o lado:** 178 ± 7 mm do meio (eram 165), média do que o reservatório (184) e o parafuso da mangueira (173, descontada a cabeça) dão. Com isso ele sai do tubo do garfo, mas a cabeça do parafuso da mangueira ainda fica rente ao tubo: na moto há folga, porque o mestre está mais alto e mais para trás. O parafuso dá 173 e o reservatório 184, então o número não foi escolhido para o par sumir.
- **Altura e distância à frente: não mexi, e estão erradas.** As fotos põem o mestre ~154 mm mais alto e ~53 mm mais para trás. Ele está preso ao guidão simples, que o modelo desenha reto, logo acima do garfo; na moto o guidão é alto. Guidão, punhos, manetes, cabos e chaves saem todos do mesmo ponto (`referencias().guidao`), e as mesas e a coluna são da P126, que corre em paralelo. Mover só o mestre o deixaria solto no ar. Vira pendência nova.

## Conferências que apareceram de graça

- **P121:** o emblema da tampa da embreagem cai em 678,5 e 386,1. O eixo de entrada que a P121 deu é 678,0 e 385,0. São as mesmas câmeras, mas este ponto não entrou naquela conta. Supõe que o emblema fica sobre o eixo.
- **Largura do lado direito:** as fotos põem a face do emblema a 143 ± 7 mm do meio, e o modelo a 164 a 167. A tampa da embreagem, e talvez a embreagem com ela, parece estar uns 20 mm para fora demais. Não mexi: vira pendência nova.

## O que é suposto

O caminho das mangueiras entre as pontas; a saída de baixo do radiador, que obriga a abraçadeira a ficar ~15 mm abaixo da foto; o eixo e o contrapeso do balanceador; o interior da bomba; o guidão reto nas fotos.
