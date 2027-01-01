# F5 · Trem de força no lugar, em 3D: do pistão ao pneu

Página: aba **F5 · 3D · Do pistão ao pneu** do laboratório. Dados: [`dados/grafo.json`](../dados/grafo.json) (sistemas motor, transmissão e roda traseira) e os fatos novos em [`dados/fatos.json`](../dados/fatos.json). Geometria: [`lab/src/pecas/trem-forca.ts`](../lab/src/pecas/trem-forca.ts). Números: o modelo `trem` da E004.

**O que é oficial e o que não é.** Os dentes de todas as engrenagens (primária 72/22, as seis marchas, pinhão e coroa), a corrente 520 de 108 elos, a espessura dos discos da embreagem e o torque do eixo traseiro vêm dos manuais. A distância pinhão–coroa é **calculada** a partir da corrente. As posições do motor e do câmbio, a inclinação do cilindro, o ângulo da balança e o lado da corrente são **estimados** e ficam marcados "a conferir". Os testes cobram que os pares engrenem (raios primitivos somando a distância entre eixos), que as relações batam com os dentes e que o trajeto da corrente tenha o comprimento da fórmula.

## Suas previsões (antes de abrir a aba)

1. **Em 1ª marcha, quantas voltas o virabrequim dá para a roda traseira dar uma volta? E em 6ª?**
   - Previsão: ___ e ___ · conta à mão (use os dentes): ___
   - Conferido na aba: ___
2. **O pinhão e a coroa giram no mesmo sentido ou em sentidos contrários? E o virabrequim em relação à roda?**
   - Previsão: ___ · por quê: ___
   - Conferido na aba (câmera lenta 500 vezes): ___
3. **Puxando a manete da embreagem, o que continua girando e o que para?**
   - Previsão: ___
   - Conferido na aba: ___

**Próxima pergunta (sua):** ___

## Na sua moto, só olhando (sem ferramenta)

| Olhe | Anote | Fato que muda |
|---|---|---|
| De que lado fica a corrente | esquerdo / direito | `trans.lado_corrente` |
| Dentes do pinhão e da coroa (o número costuma estar gravado na coroa, ex.: "40T") | pinhão ___ · coroa ___ | `trans.z_pinhao`, `trans.z_coroa`, e resolve a divergência 39/14 × 40/14 |
| Número de elos (conte os pinos de um trecho reto marcado com fita e conte as voltas) ou etiqueta da corrente | ___ elos | `corrente.elos` |
| Inclinação do cilindro (olhando de lado, quanto ele "deita" para a frente) | em graus, de olho | `motor.inclinacao_cilindro` |
| A marca do esticador está na mesma posição dos dois lados? | sim / não | (alinhamento) |

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. Redução total = primária × marcha × final = (72/22) × (34/12) × (40/14) = 3,273 × 2,833 × 2,857 = **26,5 voltas em 1ª** e 3,273 × (22/24) × 2,857 = **8,57 voltas em 6ª**. A 8.000 rpm em 6ª, a roda gira a ~930 rpm: com 0,298 m de raio de rolamento, ~105 km/h.
2. **Pinhão e coroa giram no mesmo sentido** (a corrente não inverte). Cada par de engrenagens inverte: virabrequim → cesta (inverte) → eixo de entrada (gira com a cesta) → eixo de saída (inverte de novo). Duas inversões: **o virabrequim gira no mesmo sentido da roda**, "para a frente". Consequência prática: virabrequim e rodas girando no mesmo sentido somam efeito giroscópico (assunto para a F6).
3. **Continuam girando:** virabrequim, engrenagem primária, cesta e os **discos de fricção** (encaixados na cesta). **Param** (com a moto parada): os discos separadores e o cubo, o eixo de entrada, o câmbio, a corrente e a roda. Com a moto andando, a roda é que gira o câmbio de trás para a frente e só o eixo de entrada perde o vínculo com o motor. A página mostra o caso da moto parada.

**Achados da construção:**

- **A corrente de 108 elos fica ~0,5 elo curta com a coroa de 40 dentes.** O manual de serviço (carburada, 39/14) dá 108 elos; daí sai a distância entre pinhão e coroa (643,8 mm). Com 40 dentes, a fórmula pede 108,5 elos. Como corrente só tem número par de elos, a versão FI provavelmente usa **110 elos** ou o eixo fica mais à frente no esticador. Contar os elos da sua moto resolve.
- **O "3,272" do manual da FI é 72/22 = 3,2727 arredondado para baixo**; o manual Kawasaki arredonda para 3,273. Diferença irrelevante (0,02 %), mas mostra que os dois vêm dos mesmos dentes. Desde a P66 o fato usa a fração, 72/22.
- O pinhão de 14 dentes tem raio primitivo de só **35,7 mm**: com ~107 N·m no eixo de saída em 1ª a 3.000 rpm (12,4 N·m no motor), a corrente puxa com ~3.000 N (o peso de 300 kg). Isso explica o desgaste maior do pinhão e por que corrente nova pede pinhão e coroa novos.

**Limites:** formas simplificadas (sem garfos de troca, tambor seletor, molas da embreagem nem balanceiro); a corrente é desenhada esticada (a folga real de 15–25 mm não aparece); a eficiência de 90 % é repartida igualmente pelas três reduções só para mostrar números por etapa; a curva de torque é estimada (pendência da E005).

</details>
