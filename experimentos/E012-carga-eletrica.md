# E012 · Elétrica: a partir de que rotação a bateria carrega

Página: aba **E012**. Modelo: [`ref/modelos/eletrica.py`](../ref/modelos/eletrica.py), espelhado em [`lab/src/modelos/eletrica.ts`](../lab/src/modelos/eletrica.ts). Leva 1 da F7.

**Modelo.**
- **Alternador:** trifásico de ímã permanente. A tensão cresce com a rotação, e a reatância do estator também, então a corrente **satura**.
- **Retificador e regulador:** a ponte retificadora e o regulador seguram a bateria em 14,4 V.
- **Calibração:** com dois dados publicados.
  - 55 V em vazio a 4000 rpm (manual de serviço da carburada);
  - 17,2 A a 4000 rpm em 14 V (nota de treinamento da FI ABS USD).
- **Consumo:**
  - farol de 55 W e lanternas de posição (fichas técnicas);
  - consumo fixo de ~5 A: ECU, injeção, ignição, bomba, ABS e painel (suposição);
  - ventoinha de ~4 A (suposição).

## Suas previsões (antes de abrir a aba)

1. **Em marcha lenta (1400 rpm), com farol e ventoinha ligados, a bateria carrega ou descarrega?**
   - Previsão: ___
2. **A partir de que rotação o alternador dá conta de tudo ligado?**
   - Previsão: ___ rpm
3. **O que pesa mais: o farol ou a ventoinha?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Validação (regra escrita antes, em `docs/margens.md`)

- **Dado de validação:** o manual espera **14,4 ± 0,3 V a 1500 rpm** com o farol ligado, ou seja, a carga já regulada nessa rotação.
- **Previsão comparada:** a rotação em que a carga começa, com o farol ligado e a ventoinha desligada.
- **Resultado:** base em **1310 rpm**; faixa RSS de 1009 a 1523 rpm; Monte Carlo (90 %) de 1058 a 1434 rpm.
- **Veredito: inconclusivo.** A faixa RSS cruza os 1500 rpm por 23 rpm. A base e todo o intervalo do Monte Carlo concordam com o manual.
- **Ressalva escrita antes:** o dado de 1500 rpm e os 55 V são da carburada, cujo estator tem 0,8 Ω; o da FI tem 0,4 a 0,6 Ω.
- **O que mais pesa:** a tensão em vazio ("55 V ou mais": a faixa de 55 a 70 V mexe 270 rpm) e o consumo fixo suposto.

## Verificações

| Verificação | Resultado |
|---|---|
| A calibração devolve os dois dados publicados | 55 V e 17,2 A, exatos |
| A corrente cresce com a rotação e satura | sim (reatância proporcional à rotação) |
| Python × TypeScript | 2 casos, a 10⁻⁶ |

## Resultado (base)

| Situação | Consumo | Começa a carregar em | Em marcha lenta (1400 rpm) |
|---|---|---|---|
| Farol ligado, sem ventoinha | 9,5 A | **1310 rpm** | carrega ~1 A |
| Farol e ventoinha ligados | 13,5 A | **1824 rpm** | **descarrega 3 A** (a bateria de 8 Ah iria a zero em ~2,7 h) |

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Descarrega**, uns 3 A.
   - Em marcha lenta, o alternador entrega ~10,5 A, e tudo ligado pede ~13,5 A.
   - No trânsito parado com a ventoinha girando, a bateria ajuda. Basta acelerar um pouco que ela volta a carregar.
2. **Perto de 1800 rpm.** Abaixo disso, a bateria completa a diferença.
3. **O farol**, com 55 W (~4,5 A em 12 V), pesa mais que a ventoinha (~4 A, suposta).
   - O que mais pesa é o **consumo fixo** da injeção eletrônica, do ABS e da ignição (~5 A).
   - Por isso a versão FI precisa de um alternador mais forte que a carburada: o estator tem resistência menor.

</details>

## Outras perguntas (acrescentadas em 20/12/2026)

4. **Com a chave ligada e o motor parado (ECU, ABS e painel ligados; as lâmpadas só acendem com o motor girando), quanto tempo até a bateria não dar mais partida?**
   - Previsão: ___ h

<details><summary>Verificação do Claude (não leia antes de responder)</summary>

- **~2,7 h.** Com ~1,5 A, a bateria de 8 Ah chega aos ~50 % de carga, abaixo dos quais o motor de partida não gira bem.
- O consumo com a chave ligada é suposto (de 0,8 a 2,5 A), então o tempo vai de ~1,6 a ~5 h.
- A nota de treinamento confirma que farol e lanternas só acendem com o motor ligado. Por isso esquecer a chave ligada não esvazia a bateria em minutos.

</details>
