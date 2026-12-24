# Referenciais

Toda posição na base de dados e nos modelos usa o **referencial-base**. Os outros referenciais só aparecem na entrada ou na saída, sempre por uma transformação com teste ([`lab/src/referenciais.ts`](../lab/src/referenciais.ts), [`lab/test/referenciais.test.ts`](../lab/test/referenciais.test.ts)).

| Referencial | x | y | z | Origem | Unidade | Mão |
|---|---|---|---|---|---|---|
| **Base (ISO 8855)** | frente | esquerda | cima | contato do pneu traseiro com o solo, moto em pé, guidão reto | m | destro |
| Simulador de câmeras (`simuladores/cameras/index.html`) | direita | **trás** | cima | centro do tanque/banco | cm | **canhoto** |
| Three.js | direita | cima | trás (a câmera olha para −z) | a definir por cena | m | destro |
| Meijaard et al. (2007), para o D2 | frente | direita | baixo | contato do pneu traseiro | m | destro |

## Matrizes

Simulador → base (depois de subtrair o centro da roda traseira, y = 83,5 cm, e dividir por 100):

```
[ 0 -1  0 ]
[-1  0  0 ]    det = −1  (troca de mão: o simulador é canhoto)
[ 0  0  1 ]
```

Base → Three.js: `x₃ = −y`, `y₃ = z`, `z₃ = −x` (det = +1).
Base → Meijaard: `x = x`, `y = −y`, `z = −z` (det = +1; rotação de 180° em torno de x).

Ângulos seguem a regra da mão direita em torno dos eixos da base:

| Ângulo | Eixo | Positivo quando |
|---|---|---|
| Rolagem | x | o lado esquerdo sobe: a moto inclina para a **direita** |
| Arfagem | y | a frente desce (mergulho de freada) |
| Guinada | z | a moto vira para a **esquerda** |

No referencial de Meijaard (y para a direita, z para baixo), arfagem e guinada trocam de sinal em relação à base; a rolagem mantém o sinal, porque os dois referenciais têm o mesmo eixo x. Todo modelo com ângulos declara o sentido num teste numérico, como os de direção já existentes.

## Divergência conhecida

O desenho do simulador põe o centro da roda dianteira em y ≈ −85 cm e o da traseira em y ≈ +83,5 cm: 168,5 cm entre centros, contra 136,3 cm de entre-eixos oficial. O simulador foi desenhado para posicionar câmeras e não está em escala longitudinal. A transformação ancora na roda traseira, então pontos perto da frente ficam até cerca de 32 cm deslocados. Não use posições do simulador como fato da base sem corrigir isso.
