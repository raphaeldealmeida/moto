# E006 · Quando a roda trava

Modelo: `roda` + `freio` ([TypeScript](../lab/src/modelos/roda.ts), [referência Python](../ref/modelos/roda.py)). Laboratório: aba **E006**.

Só o freio dianteiro; a roda tem inércia; o pneu segue a "fórmula mágica" de Pacejka com valores típicos de asfalto (B = 10, C = 1,9) e o fator E tirado de um dado medido: com a roda travada, o pneu de moto no seco fica com ~67 % do atrito de pico (Lambourn e Wesley, SAE 2010-01-0054), o que dá E ≈ 0,80 e tem comprimento de relaxação (precisa rolar uns centímetros para a força acompanhar o escorregamento). Escorregamento κ = (ω·r − v) / v: 0 rolando livre, −100 % travada.

## Suas previsões (antes de abrir a aba)

1. **Com a roda travada, a moto para em distância maior ou menor do que no limite sem travar? Quanto, em %?**
   - Previsão: ___ · raciocínio: ___
   - Resultado: ___ · Diagnóstico: ___
2. **Se a distância muda pouco, por que travar a roda dianteira é tão perigoso?**
   - Resposta: ___
3. **No molhado, com a mesma força na manete, a roda trava antes ou depois?** A partir de quantos newtons nos dedos?
   - Previsão: ___ N · conta à mão (use E002): ___
   - Resultado: ___ · Diagnóstico: ___

**Próxima pergunta (sua):** ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. Varredura de força nos dedos, 80 km/h, seco:

   | Força nos dedos | Distância | Travou? |
   |---|---|---|
   | 150 N | 31,3 m | não |
   | 170 N | 28,1 m | não |
   | 177 N | **27,3 m** | não (perto do pico) |
   | 180 N | 28,2 m | por 0,8 s, no fim |
   | 182 N | 36,6 m | sim, por 2,6 s |
   | 300 N | 44,5 m | sim, por 3,7 s |

   Travada, a moto para **~60 % mais longe** que no limite (44 m contra 27 m). A janela é estreita: entre 177 N e 182 N nos dedos a distância vai de 27 a 37 m. O pneu travado fica com μ ≈ 0,67 (o pico é 1,0, em ~15 % de escorregamento).
   - **Correção (20/12/2026):** a versão anterior usava E = 0,97 (valor de livro, sem fonte), que deixava a roda travada com 92 % do pico e dava "só 6 % mais longe". O dado medido de pneus de moto (pico ~1,2, travada 0,7 a 0,9) derrubou isso. A sensibilidade tinha apontado o fator E como o fato que mais mudava esta experiência.
   - No limite, a desaceleração chega a ~1 g e a traseira fica sem carga por um instante (stoppie): a página avisa quando isso acontece, porque ali o modelo quase estático deixa de valer.
2. Porque **o pneu travado perde quase toda a força lateral**. Sem ela, a roda dianteira não segura a direção nem o equilíbrio: a moto cai em fração de segundo. Este modelo só tem a direção longitudinal; ele mostra a distância, mas não a queda. É o motivo central do ABS (E007).
3. **Antes.** O limite dianteiro no molhado (μ = 0,6) é ~0,41 g → ~72 N nos dedos (E002). Com 75 N a roda ainda gira (56,8 m); com 78 N ela trava e a parada vai para 66 m. No molhado a "janela" entre frear bem e travar fica muito estreita.

</details>
