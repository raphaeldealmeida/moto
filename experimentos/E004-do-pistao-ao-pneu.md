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
