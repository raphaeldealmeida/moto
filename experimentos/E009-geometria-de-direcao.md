# E009 · Geometria de direção: trail, esterço e mergulho

Modelo: `direcao` ([TypeScript](../lab/src/modelos/direcao.ts), [referência Python](../ref/modelos/direcao.py)) + a carga da E001 para a compressão do garfo. Laboratório: aba **E009** (página em 3D, com a frente inteira da moto).

**Dados:** cáster 26° e trail 85 mm (oficiais, manual de serviço); curso do garfo 130 mm (oficial, garfo convencional; o invertido da BR pode ser outro); rigidez do garfo **estimada** (14 N/mm nas duas pernas juntas, 7 em cada uma; faixa de 9 a 22; sem fonte). **Calibração:** o raio mínimo de giro de 2,5 m (oficial) calibra o ângulo máximo de esterço. Não há dado publicado para validar.

**Hipóteses do modelo:** roda fina e rígida, moto em pé (sem inclinação), quadro rígido, garfo como uma mola linear sem pré-carga, traseira parada (só a frente mergulha) e as duas rodas com o mesmo raio no cálculo da arfagem.

## Suas previsões (antes de abrir a aba)

1. **O trail (85 mm parado) aumenta ou diminui quando você vira o guidão? E numa freada forte?**
   - Previsão: ___ (esterço) · ___ (freada a 1 g) · raciocínio: ___
   - Resultado: ___ · Diagnóstico: ___
2. **Com a moto parada, virando o guidão, a frente sobe, desce ou fica na mesma altura? O que isso faz com o guidão?**
   - Previsão: ___ · por quê: ___
   - Resultado: ___ · Diagnóstico: ___
3. **Qual o ângulo máximo de esterço que dá o raio de giro de 2,5 m do manual?**
   - Previsão: ___° · conta à mão (R = L / sen Δ; Δ é o ângulo no chão): ___
   - Resultado: ___ · Diagnóstico: ___

**Próxima pergunta (sua):** ___

## O que mudou (01/01/2027, P133)

A Aula 16 usava 28 N/mm para o garfo e este experimento, 14 N/mm. Os dois números eram do **par** de pernas: as duas contas dividem a carga inteira do eixo da frente por ele. Não era um por perna e o outro pelo par, e sim duas suposições diferentes. Ficou uma só, o fato `garfo.rigidez` (14 N/mm, faixa de 9 a 22), porque 28 está fora da faixa suposta para motos de 200 cm³ e nenhuma fonte o sustenta.

- **Neste experimento, nenhum resultado muda:** o valor já era 14 N/mm. Com 28, os números da freada seriam outros; estão na verificação, no fim.
- **Na Aula 16, muda:** o mergulho a 6 m/s² vai de 23 para 45 mm, e o trail freando, de 74 para 69 mm. Para a moto parada continuar com cerca de 30% de sag, a aula ganhou a pré-carga das molas do garfo (600 N nas duas, suposta).
- **O que ainda é diferente entre os dois:** a 6 m/s² a aula dá 45 mm e este experimento, 53. A mola é a mesma; a massa e a altura do centro de gravidade não (233 kg e 0,62 m na aula; 238 kg e 0,70 m aqui).

## Na sua moto, só olhando e sentindo (sem medir)

| Faça | Anote |
|---|---|
| Moto no descanso lateral, gire o guidão devagar de um batente ao outro | Sente o guidão "cair" sozinho para os lados perto do batente? |
| Moto em pé (alguém segurando), aperte o freio dianteiro e empurre a moto para a frente | O garfo afunda pouco ou muito (de olho, em dedos)? |
| Em baixa velocidade, numa curva fechada (estacionamento) | Precisa segurar o guidão para ele não "fechar" para dentro? |

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Diminui nos dois casos.**
   - Esterço: o trail no chão vai de 85 mm (reto) a 74 mm com 23° e **60 mm no batente** (36°). O eixo de direção fica sempre no plano da roda, mas a roda "deita" ao esterçar com cáster, e o contato anda para perto do ponto do eixo.
   - Freada: a 1 g o garfo comprime ~86 mm (carga extra na frente de ~1.200 N ÷ 14 N/mm), o quadro abaixa a frente 3,3°, o **cáster cai de 26,0° para 22,7° e o trail de 85 para 66 mm**. Por isso a moto fica mais "rápida" de esterçar freando e mais instável numa freada em curva. Os dois juntos (30° de esterço e 0,8 g) dão ~58 mm na cena.
   - Com os 28 N/mm que a Aula 16 usava, a mesma freada de 1 g daria 43 mm, cáster de 24,4° e trail de 75 mm: metade do mergulho.
   - Com a rigidez estimada, o garfo chega ao fim do curso perto de 1,5 g, contando os 130 mm inteiros. Com 30% já gastos pelo sag, que este modelo não desconta, seria perto de 1,1 g; num garfo mais mole (9 N/mm) isso acontece antes de 1 g.
2. **A frente desce** (até 5,5 mm no batente). Como o peso da frente (~1.090 N) desce quando o guidão vira, a gravidade faz um torque que **puxa o guidão para dentro da curva**: ~15 N·m a 30°. É o "flop" da direção, e é por isso que em curva fechada e devagar o guidão quer "fechar". O teste de folga do manual usa um parente desse efeito: com a roda no ar, a roda e o garfo ficam à frente do eixo de direção inclinado, e o peso deles leva o guidão até o batente com um toque. Se travar antes, a porca da coluna está apertada demais.
3. Δ = arcsen(L / R) = arcsen(1,363 / 2,5) = 33,0° no chão. No guidão: tan δ = tan Δ / cos ε → **δ ≈ 35,9°**. Isso depende de como a Bajaj mede o raio de giro: se for na borda externa do pneu, o ângulo real é um pouco maior.

**Limites:** com a moto inclinada (em curva) a geometria muda bastante (o trail efetivo e o "flop" dependem da inclinação); o pneu tem largura (o contato anda pela seção do pneu); não há amortecimento nem pré-carga; a traseira também se move numa freada real (estende).

</details>
