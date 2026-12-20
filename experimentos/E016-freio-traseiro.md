# E016 · Freio traseiro: até onde o pedal leva antes de a roda travar (só verificação)

Página: aba **E016**. Modelo: a cadeia do freio da E002 aplicada ao traseiro, mais o limite de travamento da E003 (`pedal_para_travar` em [`ref/modelos/freio.py`](../ref/modelos/freio.py)). Leva 2 da F7.

**Dados:**
- **Do manual:** disco de 230 mm (raio efetivo de ~98 mm).
- **Suposições** (os manuais não trazem): alavanca do pedal de 4:1, cilindro mestre de 12,7 mm e pinça de 1 pistão de 30 mm.
- **Referência de plausibilidade:** 100 a 400 N, a força que um pé aplica em frenagem forte.

## Suas previsões (antes de abrir a aba)

1. **Só com o freio traseiro, qual a desaceleração máxima antes de a roda travar, em g?**
   - Previsão: ___ g
2. **Quanta força no pé isso pede: pouca, média ou muita?**
   - Previsão: ___ N
3. **Por que o freio traseiro trava a roda com tão pouca força, comparado com o dianteiro?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Resultado (base)

- **A roda trava a 0,35 g**, com **147 N no pé** (~15 kgf). A pressão no circuito chega a 46 bar.
- **Sensibilidade:**
  - faixa RSS: de 78 a 232 N;
  - Monte Carlo (90 %): de 87 a 253 N;
  - pesam a alavanca do pedal, o atrito da pastilha e os diâmetros do cilindro e da pinça.
- **Verificação:** a força cai na faixa de um pé. É plausível, mas não validado.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **~0,35 g.** Ao frear, a carga passa para a frente e a roda traseira fica leve (E001). Com μ = 1, ela só segura um terço do peso em desaceleração.
2. **Pouca a média, ~150 N.** É um pé firme, longe de um pisão.
3. **Porque a roda traseira fica leve.** O freio dianteiro aguenta ~1 g antes do stoppie. O traseiro trava muito antes, então pouca força basta, e é fácil travar a roda sem ABS.

</details>
