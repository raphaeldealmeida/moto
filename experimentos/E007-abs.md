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
| seco | 28,9 m, travada por 2,2 s | 29,3 m, travada por 0,08 s | 16 (5,9 por segundo) |
| molhado | 59,3 m, travada por 5,1 s | 58,3 m, sem travar | 87 (14,8 por segundo) |

1. **Não.** No seco o ABS didático fica ~1 % mais longo que a roda travada, e ~7 % mais longo que um piloto perfeito no limite (27,4 m, E006). O ABS não existe para encurtar a parada no seco: existe para **manter a roda girando**, e com ela a direção e o equilíbrio. Isso o modelo longitudinal não mostra.
2. Entre ~6 (seco) e ~15 (molhado) por segundo neste modelo. Não achei a frequência do ABS real da NS200; o número depende muito dos limiares escolhidos (mexa no controle "escorregamento que manda aliviar").
3. **Mais**, em termos relativos: no molhado ele encurta ~2 % e evita 5 s de roda travada. Em piso irregular ou de baixa aderência, o ganho real é maior do que este modelo mostra.

**Fora do modelo:** só freio dianteiro; ABS real usa também a roda traseira e a pressão no modulador; não há força lateral nem curva (ABS de curva usa a inclinação, da IMU).

</details>
