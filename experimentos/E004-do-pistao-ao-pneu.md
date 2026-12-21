# E004 · Do pistão ao pneu: biela, manivela e reduções

Modelo: `trem` ([TypeScript](../lab/src/modelos/trem.ts), [referência Python](../ref/modelos/trem.py)). Laboratório: aba **E004**.

**Atenção:** a curva de torque é **estimada**, ancorada em dois pontos oficiais (18,6 N·m a 8.000 rpm; 24 CV a 9.750 rpm). O comprimento da biela é estimado. A redução final tem **divergência entre fontes**: 40/14 (manual LatAm FI), 39/14 (manual Kawasaki, carburada), 39/15 (Training Note). A base usa 40/14.

## Suas previsões (antes de abrir a aba)

1. **Em que ângulo do virabrequim a mesma força no pistão gera mais torque: 30°, 75° ou 120° depois do ponto morto superior?**
   - Previsão: ___ · por quê: ___
   - Resultado: ___ · Diagnóstico: ___
2. **Em 1ª marcha a 8.000 rpm, qual a força de tração no pneu traseiro, em newtons?**
   - Previsão: ___ N (faixa ___ a ___) · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___
3. **Quanto torque chega à roda em 1ª comparado com a 6ª (razão)?**
   - Previsão: ___ · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___

**Próxima pergunta (sua):** ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. O braço efetivo é r·sen θ·(1 + r·cos θ / √(l² − r² sen² θ)). Com r = 24,5 mm e l = 95 mm: 15,0 mm a 30°, **25,3 mm a 75°** (o máximo fica perto de 77°) e 18,4 mm a 120°. O máximo vem **antes** de 90° por causa da inclinação da biela: entre 0° e 90° ela "ajuda", depois "atrapalha". Por isso o pico de pressão da combustão logo depois do PMS (≈ 10° a 20°) é ruim para torque, mas inevitável; o avanço de ignição posiciona esse pico.
2. Redução total em 1ª: 3,272 × 2,833 × 2,857 = 26,48. Torque na roda: 18,6 × 26,48 × 0,90 = 443 N·m. Força: 443 / 0,298 = **≈ 1.490 N** (0,64 g para 238 kg, se o pneu e o empinar deixarem).
3. As outras reduções são iguais; só muda a marcha: 2,833 / 0,917 = **3,09**. A potência na roda é a mesma em qualquer marcha para a mesma rotação; o câmbio troca torque por velocidade.

**Fora do modelo:** inércia do pistão e da biela (que domina em alta rotação), atrito, a pressão real dentro do cilindro ao longo do ciclo (um diagrama p × V da aula 2 entraria aqui).

</details>

## Outras perguntas (acrescentadas em 20/12/2026, P11.1)

Por que aqui e não na E014: a cinemática biela–manivela (ângulo, braço, λ = r/l) já mora na E004, e a "Verificação" acima deixou a inércia do pistão e da biela como "fora do modelo". A E014 não tem a pressão ao longo do ciclo, só a média (IMEP), então não acrescenta nada à conta.

**Rótulo: só verificação** (regra escrita antes, em `docs/margens.md`). Não há dado publicado desta moto que a resposta preveja; a velocidade média é aritmética de curso e rotação publicados. As massas do pistão e da biela não estão nos manuais nem nos anúncios que achei: são **suposição** com faixa (`motor.massa_pistao`, `motor.massa_biela`, `motor.fracao_biela_alternada`), assim como a pressão de pico (`motor.pressao_pico`). A faixa de 8 a 15 m/s de motores de série é de livro (Heywood, `motor.vp_media_serie_max`) e serve só de comparação.

4. **No corte de 10.500 rpm, a velocidade média do pistão e as forças de inércia na biela ficam no típico de motores de rua?**
   - Velocidade média do pistão no corte: Previsão: ___ m/s · fica dentro de 8 a 15 m/s? ___
   - Força de inércia alternada no PMS (massa do pistão e de ~1/3 da biela × aceleração): Previsão: ___ kN
   - Essa força é que fração da força dos gases no pico de pressão? Previsão: ___ %
   - Diagnóstico: ___

<details><summary>Verificação do Claude (não leia antes de responder)</summary>

Modelo: `inercia_pistao` em [`ref/modelos/trem.py`](../ref/modelos/trem.py) e `inerciaPistao` em [`lab/src/modelos/trem.ts`](../lab/src/modelos/trem.ts) (cinemática exata, ω constante). Faixas: um fato por vez nas pontas da faixa, juntos pela raiz da soma dos quadrados.

| No corte (10.500 rpm, 1099,6 rad/s) | Base | Faixa |
|---|---|---|
| Velocidade média do pistão (2 · curso · n) | **17,2 m/s** | 16,7 a 17,6 m/s (só o corte varia, ±250 rpm) |
| Velocidade máxima (a 76° do PMS) | 27,8 m/s | 27,1 a 28,5 m/s |
| Aceleração no PMS, r·ω²·(1 + λ), λ = 0,258 | 37,3 km/s² (~3.800 g) | 35,4 a 39,3 km/s² |
| Massa alternada (200 g de pistão + 0,33 × 220 g de biela) | 273 g | suposição |
| Força de inércia no PMS | **10,2 kN** | 8,0 a 12,7 kN |
| Parcela de 1ª ordem (m·r·ω²) e de 2ª (× λ, ao dobro da rotação) | 8,07 kN e 2,08 kN | — |
| Inércia no PMS ÷ força dos gases no pico (60 bar × 40,7 cm² = 24,4 kN) | **42 %** | 28 a 59 % |

- **Velocidade média: acima do típico de série.** 17,2 m/s passa do teto de 15 m/s de Heywood (motores de carro ficam na ponta de cima). Mesmo na potência máxima (9750 rpm) dá 15,9 m/s. Fica abaixo do mundo de competição (a F1 de 2009 a 2013 chegava a ~24 m/s). O motor é de curso curto (72 × 49 mm) justamente para girar alto com velocidade de pistão aceitável: num motor quadrado de 200 cm³ (63 × 63 mm), os mesmos 10.500 rpm dariam 22 m/s.
- **Inércia: ~10 kN no PMS, uma tonelada-força puxando a biela.** No PMS do escape não há pressão de gás para compensar, então a biela trabalha em **tração** com toda essa força, e são os parafusos da capa (23 N·m no manual) que seguram. No PMS da combustão a inércia desconta ~40 % da força dos gases. A força cresce com o quadrado da rotação: a 8000 rpm é 5,9 kN, 58 % da do corte.
- **A 2ª ordem é um quarto da 1ª** (λ ≈ 0,26) e vibra ao dobro da rotação; um balanceiro de um eixo, como o que o manual cita na NS200, costuma atacar só a 1ª ordem (a relação das engrenagens dele não foi conferida).
- **Expectativa escrita antes:** velocidade média acima de 15 m/s (**bateu**); inércia de 8 a 10 kN e 30 a 40 % da força dos gases (saiu um pouco acima: **10,2 kN e 42 %**, por causa das massas supostas). Não ajustei nada depois de ver.
- **O que ficou sem conferir:** as massas (nenhuma fonte; se o pistão for forjado e leve, tudo cai na proporção), a pressão de pico real e o ângulo em que ela acontece, e a flexão da biela.

</details>

