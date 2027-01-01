# P135 · Tampa da embreagem, mecanismo de troca, saída do radiador, balança e tambor

01/01/2027. Só verificação: nenhum dado publicado foi previsto. A regra foi escrita antes de mover e de modelar (`docs/margens.md`, "P135", commit 9261e85).

**Resultado: quatro dos cinco pontos acertados; a tampa melhorou 9 mm, mas ainda passa 7 mm da faixa.** A troca saiu da cesta e da bomba. Balança e radiador passaram nos juízes. O mecanismo de troca ficou em 3,0: melhor que antes (1,7), abaixo da meta.

![Foto, antes e agora: balança, troca, tambor e radiador](conferencia-p135.jpg)

## A causa

A bomba de óleo estava para trás do eixo de entrada, sem fonte. A foto da p. 6-10 do manual de serviço da carburada a põe 70° abaixo, para a frente. O filtro vai junto. Com ela no lugar, sobrou espaço para o trinco. A luva lisa de 24 mm do lado direito do tambor também era suposta, e a foto da p. 90 do manual da FI ABS não a mostra: sem ela, a troca inteira entra 21 mm.

## A regra, item por item

| Critério | Deu |
|---|---|
| 1. Face do emblema em 143 ± 7 mm | **não**: 157 mm (eram 166). O motivo está abaixo |
| 2. Embreagem intacta | sim: `embreagem-rampas.test.ts` sem mudar uma linha; nenhuma malha da embreagem mudou |
| 3. Troca livre da cesta e da bomba | sim: os cinco pares de folga saíram da lista, e nenhum par novo entrou (de 87 para 81) |
| 4. Ponta da saída entre 27 e 37 mm abaixo do miolo | sim: 32 mm (eram 49; fotos, 29 e 35). A abraçadeira do tubo em T cai no ponto das fotos por construção |
| 5. Páginas | pela conta da câmera: peças de óleo e a troca inteiras no quadro, na tela larga e no celular (`vistas-inteiras.test.ts`, com testes novos). Nenhuma tela foi aberta |
| 6. Juízes | balança 3,5 e radiador 4,0: passam. Troca e tambor 3,0: **não passam** |
| 7. Limites e testes | sim: 5,7 MB; o câmbio escondido foi aliviado, e a embreagem, não |

**Por que a tampa para em 157 mm.** A engrenagem primária entrou de 75 para 67 mm do meio. Por dentro dela estão a roda e a guia da corrente do comando (59 a 60 mm). Para fora, somam-se a embreagem, de espessura suposta, e a tampa, de altura suposta (± 5 mm). Os 7 mm que faltam pedem refazer o lugar da corrente do comando.

## Juízes

Três agentes sem contexto, com letras neutras e ordem trocada. Depois da primeira rodada, a única correção permitida mudou a saída do radiador, a chapa e as pontas do tambor; três juízes novos julgaram só essas.

| Rodada | Juiz | Balança: nova / antes | Troca e tambor: nova / antes | Radiador: nova / antes |
|---|---|---|---|---|
| 1 | 1 | 3,5 / 2,5 | 3 / 2 | 3 / 4 |
| 1 | 2 | 3,5 / 2,5 | 3 / 1,5 | 3 / 4 |
| 1 | 3 | 3,5 / 2,5 | 3 / 1,5 | 3 / 4 |
| 2 | 4 | · | 3 / 2 | 4 / 3,5 |
| 2 | 5 | · | 3 / 1,5 | 4 / 3 |
| 2 | 6 | · | 3 / 1,5 | 4 / 3 |
| Vale | | **3,5** / 2,5 | **3,0** / 1,67 | **4,0** / 3,17 |

Na primeira rodada a saída nova do radiador perdeu para a de antes: o tubo era curto e deitado demais. Na foto, o tanque direito acaba acima do fundo do miolo e o tubo desce reto antes de dobrar; foi isso que mudou.

## O que os juízes ainda apontam

- **Balança:** a ponta de trás do braço de cima é simples demais, o U do suporte é facetado, e as nervuras da travessa quase não aparecem.
- **Troca:** o bico da frente da chapa é curto, a janela da mola e a aba são simples, e os sulcos do tambor parecem anéis. O caminho dos sulcos é o que troca as marchas no modelo e não foi mudado.
- **Radiador:** o cotovelo é seco, e falta o anel da boca.

**Suposto:** a largura de cada peça do câmbio, os 21 mm que a troca entrou, a espessura da embreagem, a altura da tampa e o braço direito da balança.
