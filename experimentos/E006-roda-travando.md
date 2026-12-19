# E006 · Quando a roda trava

Modelo: `roda` + `freio` ([TypeScript](../lab/src/modelos/roda.ts), [referência Python](../ref/modelos/roda.py)). Laboratório: aba **E006**.

Só o freio dianteiro; a roda tem inércia; o pneu segue a "fórmula mágica" de Pacejka com valores típicos de asfalto (B = 10, C = 1,9, E = 0,97) e tem comprimento de relaxação (precisa rolar uns centímetros para a força acompanhar o escorregamento). Escorregamento κ = (ω·r − v) / v: 0 rolando livre, −100 % travada.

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
   | 175 N | **27,4 m** | não (perto do pico) |
   | 180 N | 27,0 m | por 0,37 s, no fim |
   | 200 N | 29,1 m | sim, por 2,0 s |
   | 300 N | 28,9 m | sim, por 2,2 s |

   Travada, a moto para **~6 % mais longe** que no limite (29 m contra 27,4 m). Com esses parâmetros, o pneu travado ainda tem μ ≈ 0,91 (o pico é 1,0, em ~18 % de escorregamento). Pneus reais costumam perder mais ao travar no seco (μ travado de 0,7 a 0,8 do pico); aí a diferença cresce.
2. Porque **o pneu travado perde quase toda a força lateral**. Sem ela, a roda dianteira não segura a direção nem o equilíbrio: a moto cai em fração de segundo. Este modelo só tem a direção longitudinal; ele mostra a distância, mas não a queda. É o motivo central do ABS (E007).
3. **Antes.** O limite dianteiro no molhado (μ = 0,6) é ~0,41 g → ~72 N nos dedos (E002). Com 80 N a roda já trava na simulação. No molhado a "janela" entre frear bem e travar fica muito estreita.

</details>
