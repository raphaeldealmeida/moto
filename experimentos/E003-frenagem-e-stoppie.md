# E003 · Distância de frenagem e limite de stoppie com atrito constante

Modelo: `frenagem` + `carga` ([TypeScript](../lab/src/modelos/freio.ts), [referência Python](../ref/modelos/freio.py)). Laboratório: aba **E003**.

**Dados de validação** (não usados para ajustar nada): ZigWheels, 80 a 0 km/h em 30,11 m (2017, carburada, sem ABS) e 100 a 0 km/h em 56,16 m (ABS de 1 canal). Outra variante e outro piloto: servem para ordem de grandeza.

## Suas previsões (antes de abrir a aba)

1. **Só com o freio traseiro, qual a desaceleração máxima no seco, em g?** (pista: quando a moto freia, a traseira perde carga)
   - Previsão: ___ g (faixa ___ a ___) · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___
2. **De 80 km/h, com os dois freios no limite (μ = 1), quantos metros até parar?**
   - Previsão: ___ m (faixa ___ a ___) · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___
3. **Se a velocidade dobra, a distância de frenagem multiplica por quanto?**
   - Previsão: ___ · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___

**Validação:** o modelo fica dentro de quanto do teste de 80 a 0? Por que os dois testes publicados não batem entre si? ___

**Próxima pergunta (sua):** ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. Só traseiro: μ·Fz_t = m·d, com Fz_t = m(g(L − x) − d·h)/L → d = μ·g·(L − x)/(L + μ·h) = 1 × 9,81 × 0,726 / (1,363 + 0,705) = **0,35 g**. Freando, a carga sai da traseira: quanto mais forte, menos o traseiro consegue.
2. d = 1 g (os dois ideais; o stoppie só viria em 1,03 g). Sem rampa: v² / 2d = 22,2² / (2 × 9,81) = **25,2 m**. Com a rampa de 0,25 s do freio subindo: **27,9 m** (a moto anda ~2,8 m a mais enquanto o freio "pega").
3. Sem rampa, **4 vezes** (v²). Com a rampa, um pouco menos que 4 (de 27,9 m a 80 km/h para 106 m a 160 km/h: 3,8 vezes), porque o trecho da rampa cresce só com v.

**Validação:** o modelo ideal (27,9 m) fica 7 % mais curto que o teste de 80 a 0 (30,11 m); o teste equivale a 0,92 g constantes. Plausível: nenhum piloto freia exatamente no limite dos dois pneus. O de 100 a 0 (56,16 m) equivale a ~0,72 g: piloto mais conservador, piso pior ou o ABS de 1 canal agindo. Os dois testes juntos dizem mais sobre a variação entre testes do que sobre a moto.

**Fora do modelo:** μ constante (o pneu real tem pico e cai depois, ver E006), suspensão (o mergulho do garfo baixa e avança o CG), aerodinâmica (pequena a 80 km/h).

</details>
