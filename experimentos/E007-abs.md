# E007 · O que o ABS muda no escorregamento

Modelo: `abs` + `roda` + `freio` ([TypeScript](../lab/src/modelos/roda.ts), [referência Python](../ref/modelos/roda.py)). Laboratório: aba **E007**.

**O ABS daqui é didático.** A lógica é a clássica de limiares: estima a velocidade de referência da moto, calcula o escorregamento e a desaceleração da roda (filtrada), e alterna **apertar rápido → apertar devagar → aliviar → segurar**. Os parâmetros do ABS real da NS200 (Bosch ou Continental, 2 canais) não são públicos. Os do modelo foram escolhidos na construção, olhando o resultado: ficam em `ABS_DIDATICO` ([`lab/src/parametros.ts`](../lab/src/parametros.ts)).

Nota de construção: a primeira versão aliviava a pressão 362 vezes numa parada, porque a velocidade da roda vibra a ~45 Hz com o pneu e a derivada crua pegava essa vibração. Um filtro passa-baixa e a reaplicação em duas fases (rápida até 70 % da pressão em que a roda escorregou, depois lenta) resolveram. É o mesmo problema que os ABS reais resolvem.

## Suas previsões (antes de abrir a aba)

1. **No seco, o ABS encurta a frenagem em relação à roda travada?**
   - Previsão: ___ · por quê: ___
   - Resultado: ___ · Diagnóstico: ___
2. **Quantas vezes por segundo o ABS alivia a pressão?**
   - Previsão: ___ por segundo · raciocínio: ___
   - Resultado: ___ · Diagnóstico: ___
3. **No molhado, o ABS ganha mais ou menos do que no seco?**
   - Previsão: ___ · por quê: ___
   - Resultado: ___ · Diagnóstico: ___

**Próxima pergunta (sua):** ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

Com 300 N nos dedos, de 80 km/h:

| Piso | Sem ABS | Com ABS | Alívios |
|---|---|---|---|
| seco | 44,5 m, travada por 3,7 s | 31,0 m, sem travar (0,02 s) | 55 (15,6 por segundo) |
| molhado | 83,6 m, travada por 7,4 s | 64,4 m, sem travar (0,06 s) | 116 (17,1 por segundo) |

1. **Sim, e muito: 30 % mais curta** (31 m contra 44 m). Fica ~14 % mais longa que um piloto perfeito no limite (27,3 m, E006), mas esse piloto precisa acertar a força nos dedos numa janela de ~5 N.
   - **Correção (20/12/2026):** a versão anterior dizia "não, o ABS fica ~1 % mais longo". Era efeito de um pneu irreal, que com a roda travada ainda tinha 92 % do atrito de pico. Com o dado medido (67 %), a roda travada perde muito, e o ABS ganha.
2. Entre ~16 (seco) e ~17 (molhado) por segundo neste modelo. Não achei a frequência do ABS real da NS200; o número depende dos limiares escolhidos (mexa no controle "escorregamento que manda aliviar").
3. **Ganha parecido em proporção** (23 % no molhado, 30 % no seco), mas evita 7,4 s de roda travada, e é no molhado que travar derruba a moto.

**Defeito achado no ABS didático (20/12/2026):** a velocidade de referência caía sempre a 1,3 g. No molhado a moto desacelera só ~0,4 g, a referência despencava abaixo da velocidade real, o ABS achava que a roda escorregava pouco e apertava de novo: a roda travava por 5 s *com* ABS. A curva antiga do pneu escondia isso. Agora, como num ABS real, a pressão em que a roda escorregou dá a desaceleração possível, e a referência cai nesse ritmo (guarda a maior estimativa, para não realimentar para baixo).

**Fora do modelo:** só freio dianteiro; ABS real usa também a roda traseira e a pressão no modulador; não há força lateral nem curva (ABS de curva usa a inclinação, da IMU).

</details>
