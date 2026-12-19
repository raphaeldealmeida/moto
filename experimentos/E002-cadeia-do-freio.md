# E002 · Da manete ao pneu: a cadeia do freio dianteiro

Modelo: `freio` ([TypeScript](../lab/src/modelos/freio.ts), [referência Python](../ref/modelos/freio.py)). Laboratório: aba **E002**. Fatos: `E002` em [`dados/experimentos.json`](../dados/experimentos.json).

**Atenção:** as medidas do freio (razão da manete, Ø do cilindro mestre e dos pistões da pinça) **não têm fonte da NS200**. São tamanhos típicos, com faixa. O experimento ensina a cadeia; os números absolutos são estimativas.

## Suas previsões (antes de abrir a aba)

Responda com número, faixa e a conta à mão. Pista: força → pressão é F/A; pressão → força é p·A; o disco tem duas faces.

1. **Com 100 N nos dedos, qual a pressão no fluido de freio, em bar?**
   - Previsão: ___ bar (faixa ___ a ___) · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___
2. **Se o cilindro mestre trocar de 14 mm para 12,7 mm, a mesma força na mão freia mais ou menos? Quanto, em %?**
   - Previsão: ___ · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___
3. **Quantos newtons nos dedos bastam para levar o pneu dianteiro ao limite de atrito no seco (μ = 1)?**
   - Previsão: ___ N (faixa ___ a ___) · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___

**Próxima pergunta (sua):** ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

Escrita em 19/12/2026, depois de rodar o modelo; vale como conferência à mão, não como previsão.

1. Manete 5:1 → 500 N no pistão do mestre. Área do mestre: π × 14² / 4 = 154 mm². Pressão = 500 N / 154 × 10⁻⁶ m² = 3,25 MPa = **32,5 bar**. O modelo dá 32,5 bar.
2. A força no pneu é proporcional a 1/área do mestre: (14 / 12,7)² = 1,215 → **21,5 % mais força** com a mesma mão. O preço: a manete anda 21,5 % mais para empurrar o mesmo volume de fluido (curso maior, sensação mais "esponjosa").
3. Cadeia inteira: ganho de 13,1 N no pneu por N nos dedos (7,44 pela razão de áreas, × 5 da manete, × 0,95 × 2 × 0,40 × 133/287 do disco). O limite só com o freio dianteiro é 0,97 g (E003) → força no pneu = 0,97 × 9,81 × 238 = 2.260 N → **≈ 173 N nos dedos** (17,6 kgf). Com dois dedos é muito; na prática o piloto chega perto disso só numa freada de emergência. No molhado (μ = 0,6), bastam ≈ 72 N.

**O que este experimento não mostra:** o curso da manete e a elasticidade da mangueira; o atrito da pastilha muda com a temperatura; o raio efetivo é estimado.

</details>
