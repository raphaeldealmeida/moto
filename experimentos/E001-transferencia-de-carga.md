# E001 · Transferência de carga e altura do CG

Modelo: `carga` ([TypeScript](../lab/src/modelos/carga.ts), [referência Python](../ref/modelos/carga.py)). Fatos usados: ver `E001` em [`dados/experimentos.json`](../dados/experimentos.json).

> **Aviso de método:** as rodadas 1 e 2 foram escritas pelo Claude, a pedido, em 19/12/2026, **depois** de o modelo já ter rodado. Não são previsões cegas: valem como **verificação à mão** (a conta simplificada confere o código), não como teste da sua intuição. A rodada 3 está em branco para uma previsão cega sua.

## Rodada 1: freada de 0,7 g com os valores da base

- **Pergunta:** numa freada de 0,7 g, que fração do peso total (moto + piloto) fica na roda dianteira?
- **Previsão:** 83 % (faixa 80 a 87 %) · escrita em 19/12/2026, não cega.
  **Conta à mão** (momentos em torno do contato traseiro, x para a frente, h para cima):
  1. CG combinado: x = (158 × 0,68 + 80 × 0,55) / 238 ≈ **0,64 m**; h = (158 × 0,53 + 80 × 1,05) / 238 ≈ **0,70 m**.
  2. Parado, a dianteira leva x / L = 0,64 / 1,363 ≈ **47 %** do peso.
  3. Freando, a dianteira ganha (a / g) × (h / L) = 0,7 × 0,70 / 1,363 ≈ **36 %** do peso.
  4. Total: 47 + 36 ≈ **83 %**.
  A faixa vem de mover um fato por vez até a ponta da faixa dele (tabela abaixo).
- **Resultado:** 82,95 % (1.936 N de 2.334 N), com x = 0,637 m e h = 0,705 m. Commit `5c4b7bb`.
- **Diagnóstico:** acertou, dentro da margem de "mesma ordem de grandeza" (a diferença é de 0,05 ponto percentual). Isso confere o código, não a física: os dois usam o mesmo modelo quase estático. O que ainda não foi validado: suspensão (o mergulho do garfo baixa o CG e muda x), arrasto e se a NS200 real consegue frear a 0,7 g com essa carga dianteira.
- **Próxima pergunta:** a altura do CG da moto é o fato mais incerto; quanto ela pesa no resultado? (rodada 2)

**Sensibilidade** (um fato por vez, nas pontas da faixa; fração do peso na dianteira a 0,7 g):

| Fato | Na ponta de baixo | Na ponta de cima | Amplitude |
|---|---|---|---|
| Posição do CG do piloto (0,45 a 0,70 m) | 80,5 % | 86,7 % | 6,2 pontos |
| Altura do CG da moto (0,45 a 0,62 m) | 80,2 % | 86,0 % | 5,8 pontos |
| Peso da moto na dianteira (46 a 54 %) | 80,3 % | 85,6 % | 5,3 pontos |
| Altura do CG do piloto (0,95 a 1,15 m) | 81,2 % | 84,7 % | 3,5 pontos |
| Massa do piloto (55 a 120 kg) | 81,6 % | 84,6 % | 3,0 pontos |
| Entre-eixos (1,355 a 1,375 m) | 83,2 % | 82,5 % | 0,7 ponto |
| Massa da moto (156 a 160 kg) | 83,0 % | 82,9 % | 0,1 ponto |

Os três primeiros são de confiança baixa e dominam o resultado. A massa da moto, o único com confiança alta, quase não importa aqui.

## Rodada 2: a altura do CG

- **Pergunta:** se o CG da moto subir 5 cm, quanto a carga dianteira dessa mesma freada muda, em newtons?
- **Previsão:** +40 N (faixa 35 a 45 N) · escrita em 19/12/2026, não cega.
  **Conta à mão:** subir o CG da moto 5 cm sobe o CG combinado 158 × 0,05 / 238 ≈ 0,033 m. A carga transferida muda m × a × Δh / L = 238 × 6,86 × 0,033 / 1,363 ≈ **40 N**.
- **Resultado:** +39,8 N (de 1.936 para 1.976 N; de 83,0 % para 84,7 % do peso).
- **Diagnóstico:** acertou. Achado: o resultado **não depende da massa do piloto**. Com piloto de 55 kg ou de 120 kg, a mudança é a mesma, 39,8 N. A conta mostra por quê: m_total × (m_moto × Δh / m_total) = m_moto × Δh. A massa total se cancela, e só a massa que subiu (a da moto) importa.
- **Próxima pergunta:** se a carga dianteira chega a 83 %, o que limita a freada primeiro: o pneu dianteiro (atrito) ou a traseira saindo do chão (stoppie, em torno de 1,03 g)? Isso é a E003.

## Rodada 3: previsão cega (sua)

Escreva a previsão **sem abrir o laboratório** e só depois confira.

- **Pergunta:** acelerando a 0,5 g (em 1ª marcha, saindo forte), que fração do peso fica na roda **traseira**?
- **Previsão:** ___ % (faixa ___ a ___ %) · **conta à mão:** ___ · escrita em: ___
- **Resultado:** ___
- **Diagnóstico:** ___
- **Próxima pergunta:** ___

## Opcional

- **Critério de falsificação (rodadas 1 e 2):** se a simulação saísse fora de 70 a 95 % na rodada 1, ou com o sinal trocado na rodada 2, o erro estaria no código (sinal de a, origem de x ou unidade).
- **Confiança na previsão:** alta nas rodadas 1 e 2, porque já se conhecia o resultado.
