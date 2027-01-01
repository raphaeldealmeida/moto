# P116 · Lugar do motor no 3D

01/01/2027. Só verificação: as figuras que deram o lugar entraram na montagem, e nenhum dado publicado foi previsto. A regra foi escrita antes (`docs/margens.md`, "P116", commit 005257b). A medida, figura por figura, está em `lugar-motor-p116.md`.

**Resultado: os oito critérios passam, e a tampa do filtro com o duto chega à meta no limite (3,53 contra 3,5).** Nenhuma tela foi aberta num navegador: a conferência foi por testes, pela conta da câmera e por imagens do Blender.

## O que mudou

- Virabrequim a 377 mm do chão (era 396) e cilindro a 10° (era 20°), por uma origem só: `refTrem()`, com `lab/src/pecas/lugar-motor.ts` e, para as malhas, `ref/blender/lugar_motor.py`.
- Foram junto: válvulas, admissão, arrefecimento, óleo, alternador, partida, cabos, etiquetas e câmeras. Sete malhas de página foram refeitas.
- O silencioso foi rebaixado mais 15 mm em relação à casca. A tampa do magneto ganhou três rebaixos para o câmbio, com folgas supostas.
- Tampa do filtro: teto a uns 70 mm da aba (eram 47; as fotos dão 75 a 79). Duto: 331 mm no eixo, a 25,5° da tampa (eram 317 mm e 17°; as fotos dão uns 347 mm e 27°).

**Não mudou:** o câmbio (pinhão, eixo de entrada, tambor e eixo de troca). A distância entre os eixos dele é fraca nas figuras, de 36 a 59 mm. No 3D o pinhão continua uns 57 mm baixo.

## A regra, item por item

| Critério | Deu |
|---|---|
| 1. Lugar com fonte e faixa, e um ponto só no código | passou (`dados/fatos.json`, `lugar-motor.test.ts`) |
| 2. Nenhuma malha de página solta | passou (`lugar-motor.test.ts` e imagens abaixo) |
| 3. Pares: 104 ou menos, 12 ou menos como erro, nenhum novo de erro | passou: 101 pares (84 encaixes, 5 folgas, 12 erros, os mesmos) |
| 4. Pinhão à coroa: 643,8 mm | passou (`lugar-motor.test.ts`) |
| 5. Nenhuma conta de experimento muda | passou: os casos do Python não mudaram |
| 6. Corpo de borboleta encontra o cabeçote | passou (`inj-vizinhos.test.ts`) |
| 7. Peças nomeadas dentro do quadro, tela larga e 390 pixels | passou pela conta da câmera para tudo o que mudou (`vistas-motor.test.ts`, `inj-vistas.test.ts`); três nomes que já saíam do quadro antes continuam assim (abaixo); falta olhar no navegador |
| 8. Testes, tipos, build e `unittest` | passou |

## As notas da tampa com o duto

Três juízes sem contexto por rodada, todos novos, com a ordem trocada e sem saber qual era a nova. A anterior é a da P101.

| Rodada | Juiz | Nova (tampa; duto) | Anterior | Mais parecida |
|---|---|---|---|---|
| 1 | 1 | 3,4 (3,5; 3,3) | 2,7 | nova |
| 1 | 2 | 3,5 (3,5; 3,5) | 2,7 | nova |
| 1 | 3 | 3,5 (3,5; 3,5) | 2,8 | nova |
| 2 | 4 | 3,5 (3,5; 3,5) | 2,7 | nova |
| 2 | 5 | 3,5 (3,4; 3,6) | 2,7 | nova |
| 2 | 6 | 3,6 (3,6; 3,6) | 2,8 | nova |

A primeira rodada deu 3,47 e não passou. A correção permitida fez o trecho reto maior, o cotovelo perto da boca e as paredes da tampa mais em pé. A segunda deu 3,53. A diferença entre as duas é menor que a de um juiz para outro: o resultado é "no limite", e não "com folga".

O que os juízes ainda apontam: tampa estreita vista de cima (parte pode ser da câmera), nervuras da aba que quase somem, colar liso na raiz do duto, bloco interno grande, duto um pouco curto e anéis rasos.

![Foto e modelo, antes](conferencia-p116-tampa-antes.jpg)

![Foto e modelo, depois](conferencia-p116-tampa-depois.jpg)

## As páginas, antes e depois

Feitas no Blender com a câmera de cada página e as peças nas posições que o código do site dá. A carcaça, o cilindro e a tampa do magneto foram escondidos para se ver dentro. As duas primeiras são a moto inteira pelos dois lados, com as peças simples.

![Moto, arrefecimento e óleo](conferencia-p116-paginas-1.jpg)

![Embreagem, válvulas, elétrica e injeção](conferencia-p116-paginas-2.jpg)

## O que ficou aberto

- **Triângulo do câmbio:** o pinhão lido fica entre 623 e 637 mm à frente e a 402 mm do chão; no 3D está a 643 e 346. Movê-lo muda o ângulo da corrente (`trans.angulo_balanca`), que entra em experimento.
- **Virabrequim em 772 mm**, na ponta da faixa (748 a 772), porque o eixo de entrada não andou.
- **Casca da moto inteira:** quadro e carcaça uns 14 a 20 mm altos em relação às rodas (P94).
- **Três nomes que já passavam da beirada do quadro antes da P116**, achados pelo teste novo e não mexidos: "Embreagem" na vista do câmbio (6 % fora), "Roda traseira" na do semáforo (3 %; 55 % no celular) e "Três fios" no alternador de frente (13 %; 35 % no celular).
- **Supostos:** o rebaixo da caixa de ar junto ao olhal do amortecedor, o tubo de ligação 7 mm mais curto e as folgas da tampa do magneto.
