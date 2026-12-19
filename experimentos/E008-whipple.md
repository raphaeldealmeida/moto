# E008 · Por que a moto se equilibra sozinha (Whipple)

Modelo: `whipple` ([TypeScript](../lab/src/modelos/whipple.ts), [referência Python](../ref/modelos/whipple.py)), das matrizes do Apêndice A de Meijaard, Papadopoulos, Ruina e Schwab (2007), *Linearized dynamics equations for the balance and steer of a bicycle: a benchmark and review*, Proc. R. Soc. A 463. Laboratório: aba **E008**.

**Verificação:** a bicicleta do benchmark reproduz as matrizes, os autovalores e as velocidades de weave (4,2924 m/s) e de capsize (6,0243 m/s) publicadas, com diferença de ~10⁻¹⁴ (teste automático em [`lab/test/fisica.test.ts`](../lab/test/fisica.test.ts)). **Isso não valida a NS200**: o modelo de Whipple tem rodas finas e rígidas, sem pneu, sem suspensão e com o piloto rígido. Os parâmetros da NS200 são estimados (massas, inércias, IBxz = 0).

Referencial de Meijaard: x para a frente, y para a direita, z para baixo. Rolagem positiva = inclina para a direita; esterço positivo = vira para a direita.

## Suas previsões (antes de abrir a aba)

1. **A partir de que velocidade a NS200 (com piloto rígido), sem ninguém mexendo no guidão, para de cair sozinha?**
   - Previsão: ___ km/h · raciocínio: ___
   - Resultado: ___ · Diagnóstico: ___
2. **Para virar para a direita, para que lado o piloto empurra o guidão primeiro?**
   - Previsão: ___ · por quê: ___
   - Resultado (use o torque no guidão da aba): ___
3. **Aumentar o trail deixa a faixa de velocidades estável mais larga ou mais estreita?**
   - Previsão: ___ · por quê: ___
   - Resultado: ___ · Diagnóstico: ___

**Próxima pergunta (sua):** ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. Com os parâmetros estimados, a faixa estável vai de **6,8 a 11,6 m/s (24 a 42 km/h)**. Abaixo, o **weave** (oscilação de rolagem e esterço) cresce; acima, o **capsize** (tombar devagar para um lado) fica instável, mas tão lento (autovalor ~+0,1 /s, dobra a cada ~7 s) que qualquer piloto corrige sem perceber. Em moto real, o pneu e o piloto mudam bastante esses números; o número em si vale menos que a forma das curvas.
2. **Para a esquerda** (empurra a manopla direita para a frente): é o **contraesterço**. Um torque para a direita no guidão faz a roda virar para a direita por um instante, o contato "foge" para a direita debaixo da moto, e ela inclina para a **esquerda**. Para virar à direita, então, o piloto empurra a manopla direita (esterço momentâneo para a esquerda), a moto inclina para a direita e faz a curva. O teste automático confere esse sinal.
3. **Mais larga**, com esses parâmetros: trail de 60 mm → 6,4 a 10,0 m/s; 85 mm → 6,8 a 11,6 m/s; 110 mm → 7,1 a 13,2 m/s. O trail aumenta o torque de "auto-alinhamento" do esterço com a inclinação; o weave começa um pouco mais tarde e o capsize bem mais tarde.

**Fora do modelo:** pneu (força lateral com relaxação, que cria o **wobble**, a oscilação rápida do guidão em alta velocidade), suspensão, flexibilidade do quadro, piloto ativo.

</details>
