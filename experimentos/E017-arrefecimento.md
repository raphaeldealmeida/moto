# E017 · Arrefecimento parado em marcha lenta: a ventoinha liga e dá conta? (só verificação)

Página: aba **E017**. Modelo: [`ref/modelos/arrefecimento.py`](../ref/modelos/arrefecimento.py) e [`lab/src/modelos/arrefecimento.ts`](../lab/src/modelos/arrefecimento.ts). Leva 2 da F7.

**Modelo:** balanço de calor de um corpo só, o líquido mais o metal do motor.
- **Limiares publicados:**
  - termostato abre a 86–90 °C (manual da carburada);
  - ventoinha liga a 98 °C e desliga a 92 °C, alerta a 115 °C (nota de treinamento FI USD);
  - 1 L de líquido (manual FI ABS).
- **Calor:** 30 % de ~3,5 kW de combustível em marcha lenta, ~1,05 kW.
- **Trocas com o ar:** do motor, do radiador sem vento e com a ventoinha. São suposições.

## Suas previsões (antes de abrir a aba)

1. **Parado em marcha lenta num dia de 30 °C, a ventoinha chega a ligar (98 °C)?**
   - Previsão: ___
2. **Se ligar, ela dá conta, ou a temperatura chega ao alerta de 115 °C?**
   - Previsão: ___
3. **O que decide mais: o calor do motor ou o radiador sem vento?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Resultado (base)

- **Sem ventoinha, o motor equilibra em 89,8 °C**, logo acima da abertura do termostato. Ele chega lá em ~12 minutos, e a ventoinha **não liga** na base.
- **Sensibilidade:**
  - faixa RSS do equilíbrio sem ventoinha: de 86 a 128 °C;
  - Monte Carlo (90 %): de 87 a 131 °C;
  - em **29 % dos sorteios a ventoinha liga** (equilíbrio acima de 98 °C);
  - em 11 % dos sorteios, sem ventoinha, passaria do alerta.
  - Pesam o calor de marcha lenta (consumo), o radiador sem vento e a fração que vai ao líquido.
- **Quando liga, dá conta com folga:** com 60 W/K a mais, o equilíbrio cai para perto de 50 °C. A ventoinha liga e desliga entre 98 e 92 °C.

**Leitura:** pelo modelo, parada em marcha lenta, a moto fica no limite entre ligar ou não a ventoinha. Na prática, os donos relatam a ventoinha ligando no trânsito parado, o que aponta para calor maior ou radiador sem vento mais fraco que a base.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Fica no limite.** Na base não liga; em ~30 % dos cenários plausíveis, liga.
2. **Dá conta com folga.** A ventoinha multiplica a troca do radiador por ~6, e a temperatura só oscila entre 92 e 98 °C.
3. **O calor de marcha lenta**, quanto combustível o motor queima parado, junto com o radiador sem vento. A temperatura de equilíbrio é o calor dividido pela troca.

</details>
