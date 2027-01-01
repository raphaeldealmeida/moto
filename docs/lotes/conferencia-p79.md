# P79 · Tensor: garras, anel de trava, fundo, lente na placa e seta de giro

01/01/2027. Só verificação: nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P79").

**Resultado: passou em parte.** A haste que não gira, o fundo, a média de forma e os testes passaram. Na vista da boca, os juízes ainda acham as garras finas, e dois de três preferiram a forma antiga. A rodada era única: a forma nova fica, com a falha escrita.

![Foto, antes e depois; na última linha, o corte de antes, o de agora e a lente](conferencia-p79.jpg)

## O que mudou

- **Boca:** garras de 2,7 mm (eram 1,95), janelas de 8,2 mm, abas da placa de 7,4 mm e domo da placa mais estreito. O anel de trava fica dentro da canaleta, 0,06 mm para dentro da luva, aberto do lado do gancho da mola.
- **Fundo:** anel plano de 13,2 a 19,7 mm de diâmetro; rebaixo reto de 1 mm e, depois dele, o funil.
- **Por que a haste não gira:** uma lente ao lado do corte mostra a placa cortada, vista da ponta. Aparecem o furo de dois lados retos, a haste dentro dele e as abas presas entre as garras.
- **Seta de giro:** arco de 280° em volta do eixo, inclinado para quem olha. O sentido não muda com a câmera.
- **Fita de mola:** rolo de 9,05 mm de raio (era 9,72) e passo de 0,38 mm (era 0,45), para caber na luva mais estreita. Os dois são supostos.

## A regra, item por item

| Critério | Deu |
|---|---|
| 1. Os três dizem por que a haste não gira | três em três (certeza de 93, 96 e 93 %): passou |
| 2a. Média da nova de 3,5 ou mais, e maior que a da P77 | 3,61 contra 3,33: passou |
| 2b. Dois de três preferem a nova no fundo e na boca | fundo 3 a 0: passou; boca 1 a 2: **não passou** |
| 3a. Garras grossas como na foto | 0 de 3: **não passou** ("mais grossas, mas ainda leves", "a diferença é pequena") |
| 3b. Anel embutido, sem sobressair | 0 de 3 nas duas vistas juntas: **não passou**. De lado, 2 de 3; na boca, 1 de 3 |
| 3c. Anel plano largo e furo estreito | 3 de 3: passou |
| 4. Nada atravessa nada, no curso e ao separar | passou (`tensor3d.test.ts`, `tensor-ficha.test.ts`) |
| 5. As outras peças idênticas | passou: 24 das 27 malhas iguais ponto a ponto; mudam corpo, placa e anel de trava |
| 6. Seta: proporção, mais de meia volta e sentido | passou, por conta, de oito pontos de vista |

| Juiz | Fundo, nova / P77 | Boca, nova / P77 | De lado, nova / P77 |
|---|---|---|---|
| 1 | 4 / 3,5 | 3,5 / 3 | 3,5 / 3 |
| 2 | 4 / 3,5 | 3 / 3,5 | 3,5 / 3 |
| 3 | 4 / 3,5 | 3 / 3,5 | 4 / 3,5 |

Os três leram a seta do corte como curva. Foi numa imagem do Blender, e não na tela.

## O que os juízes ainda apontam

- Na foto há um sulco escuro e fundo entre a placa e as garras; no modelo ele é raso.
- Na estrela do fundo, os rasgos da foto parecem mais largos e os setores claros, menores.
- A ponta redonda e a haste parecem maiores na foto. Parte disso é perspectiva: as imagens dos modelos não têm.
- A borda do flange é arredondada na foto e chanfrada no modelo.
- Há degraus demais perto do anel de trava.

## Ressalvas

- **Um defeito da pergunta:** ela pedia uma só resposta sobre o anel para duas imagens em que "meio" e "direita" trocavam de modelo. Os juízes responderam por imagem, e a contagem acima segue isso.
- As fotos serviram para modelar e para julgar; não há foto independente.
- As imagens dos juízes saem do Blender (`ref/blender/pecas_juiz.py` e `ref/blender/corte_tensor.py`). A lente e a seta ainda não foram vistas na tela do site.
- **Suposto:** a fundura da canaleta, do rebaixo e do funil; o raio do miolo da luva atrás das garras; e, como na P77, a rosca, a fita e o curso.
- O furo do tampão ficou com 10 mm. Na foto, os setores do fundo acabam em 9,2 mm: o tampão não foi medido, e mudar o furo mudaria também essa peça.
