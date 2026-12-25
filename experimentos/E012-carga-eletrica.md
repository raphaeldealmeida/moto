# E012 · Elétrica: a partir de que rotação a bateria carrega

Página: aba **E012**. Modelo: [`ref/modelos/eletrica.py`](../ref/modelos/eletrica.py), espelhado em [`lab/src/modelos/eletrica.ts`](../lab/src/modelos/eletrica.ts). Leva 1 da F7.

**Modelo.**
- **Alternador:** trifásico de ímã permanente. A tensão cresce com a rotação, e a reatância do estator também, então a corrente **satura**.
- **Retificador e regulador:** a ponte retificadora e o regulador seguram a bateria em 14,4 V.
- **Calibração:** com dois dados publicados.
  - 55 V em vazio a 4000 rpm (manual de serviço da carburada);
  - 17,2 A a 4000 rpm em 14 V (nota de treinamento da FI ABS USD).
- **Consumo:**
  - farol de 55 W e lanternas de posição (nota de treinamento da FI ABS USD, lâmpada H4; o farol da UG2 é de LED e nenhuma fonte achada publica a potência; o que muda com uma faixa suposta está em "O farol de LED da UG2");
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

### Perguntas do 3D (página **F5 · Elétrica no lugar**, `#F5-ELET`)

Responda antes de abrir a página. Ela mostra o caminho da corrente nas peças (rotor de ímãs girando com o virabrequim → estator → 3 fios → regulador/retificador → emenda do chicote, de onde saem farol, painel e ventoinha; entre a emenda e a bateria fica o fusível principal, no relé de partida) e a corrente do alternador, o consumo e o saldo da bateria pelo mesmo modelo desta E012.

5. **O rotor gira sempre junto com o virabrequim, mas a corrente que o alternador entrega quase para de crescer acima de uns 4000 rpm. O que no estator segura a corrente quando a rotação sobe?**
   - Previsão: ___
6. **O regulador fica longe do motor, sob o banco, e é cheio de aletas. Com a bateria cheia, para onde vai a energia que o alternador continua produzindo?**
   - Previsão: ___
7. **As cargas saem do fio do regulador antes do fusível principal, que fica no relé de partida. Então que corrente passa por esse fusível: a do alternador inteira, ou só a que entra na bateria e sai dela?**
   - Previsão: ___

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
3. **Com a H4 da FI anterior, o farol**: 55 W (~3,8 A em 14,4 V) mais as luzes de posição dão ~4,5 A, contra ~4 A da ventoinha (suposta). É quase um empate, e só o facho já fica um pouco abaixo dela. **Com o LED da UG2, provavelmente a ventoinha** (veja "O farol de LED da UG2").
   - O que mais pesa é o **consumo fixo** da injeção eletrônica, do ABS e da ignição (~5 A).
   - Por isso a versão FI precisa de um alternador mais forte que a carburada: o estator tem resistência menor.
5. **A reatância das próprias bobinas.** A tensão induzida cresce com a rotação, mas a reatância (indutância × frequência) também. Acima de alguns milhares de rpm as duas crescem juntas e a corrente tende a um teto: no modelo, 14,3 A a 2000 rpm, 17,2 A a 4000, 17,7 A a 6000, 18,0 A a 10.000 e no máximo 18,2 A. É uma proteção natural: o alternador de ímã permanente não "dispara" em rotação alta.
6. **Vira calor.** Num alternador de ímã permanente não dá para desligar o campo (os ímãs estão sempre lá). O regulador mais comum nesse caso (em paralelo, "shunt") desvia a corrente que sobra, quase em curto, e ela esquenta o regulador e o estator. Por isso as aletas ao ar, longe do calor do motor. A E012 não modela essa parte: ela supõe que a bateria aceita todo o saldo. O tipo do regulador da NS200 não está confirmado em fonte.
7. **Só a que entra na bateria ou sai dela.** No diagrama de carga da nota de treinamento da FI (p. 131), o fio do regulador encontra a emenda de onde saem as cargas, e o fusível de 30 A ("Location on Starter Relay") fica no ramo entre essa emenda e a bateria.
   - Com só o farol, a 4000 rpm, o alternador entrega ~17,2 A, as cargas levam ~9,5 A e pelo fusível passam ~7,7 A, entrando na bateria. Em marcha lenta com tudo ligado passam ~3 A, saindo dela.
   - O motor de partida (40 a 45 A) tem cabo próprio, pelo relé, e não passa pelo fusível.
   - O lugar faz sentido porque quem pode despejar corrente num curto é a bateria, não o alternador, que para perto de 18 A (pergunta 5). Perto da bateria, o fusível protege o cabo quase inteiro.
   - Até 25/12/2026 esta pergunta dizia que a corrente de carga inteira passava pelo fusível; estava errado.

</details>

## Divergências entre os manuais (P47, 25/12/2026)

- **Estrela ou triângulo:** não muda a conta, porque a resistência é medida entre dois fios.
- **55 V em vazio:** continua sendo o dado da carburada; a FI não publica o dela. O teste sem ele (regra em `docs/margens.md`, só verificação) está abaixo, fechado.

<details><summary>Resultado do teste (não leia antes de responder às previsões 1 e 2)</summary>

| Tensão em vazio a 4000 rpm | Começa a carregar, só farol | Começa a carregar, com ventoinha | Em marcha lenta com tudo |
|---|---|---|---|
| 30 V | 2287 rpm | 2888 rpm | descarrega 13,5 A |
| 40 V | 1768 rpm | 2361 rpm | descarrega 9,0 A |
| 55 V (base) | 1311 rpm | 1824 rpm | descarrega 3,0 A |
| 70 V | 1039 rpm | 1474 rpm | descarrega 0,4 A |

**A conclusão muda em parte.** Com tudo ligado, a marcha lenta descarrega nos quatro casos. Já "só com o farol, carrega em marcha lenta" depende de a tensão em vazio ser de pelo menos ~51 V. A expectativa escrita antes acertou.

</details>

## O farol de LED da UG2 (P59, 25/12/2026)

A UG2, que é a Dominar NS200 BR, tem farol de LED (manual do usuário UG2 2025, manual BR e ficha BR; código JL401029, prancha 46). A potência não está nos manuais, no folheto da Bajaj nem em anúncio do código. A base continua com a H4 de 55 W da FI anterior. A tabela troca só essa potência por uma faixa **suposta** (fato `eletrica.farol_led`): 24 W e 36 W são o facho baixo e o alto que a Bajaj publica para [outra moto, a Pulsar RS200 de 2025](https://www.bajajauto.com/news-media/press-releases/new-pulsar-rs200-2025-model-upgrade-launched); 15 W é um piso suposto. Regra em `docs/margens.md`, escrita antes; só verificação.

<details><summary>Resultado (não leia antes de responder às previsões 1 a 3)</summary>

| Farol | Farol e luzes de posição | Começa a carregar, só farol | Começa a carregar, com ventoinha | Em marcha lenta (1400 rpm) com tudo |
|---|---|---|---|---|
| H4 de 55 W (base) | 4,5 A | 1311 rpm | 1824 rpm | descarrega 3,0 A |
| LED de 36 W (suposto) | 3,2 A | 1213 rpm | 1599 rpm | descarrega 1,7 A |
| LED de 24 W (suposto) | 2,4 A | 1161 rpm | 1492 rpm | descarrega 0,9 A |
| LED de 15 W (suposto) | 1,7 A | 1125 rpm | 1423 rpm | descarrega 0,2 A |

**A conclusão muda em parte.** A marcha lenta com tudo ligado ainda descarrega em toda a faixa, mas bem menos. A ventoinha passa a pesar mais que o farol nos três casos. A expectativa escrita antes acertou.

**Cuidado com a marcha lenta:** a E012 usa 1400 rpm, da FI anterior; os manuais da UG2 dão 1500 ± 100 rpm. A 1500 rpm e com LED de 24 W, a conta dá empate (sobra 0,1 A). Isso ficou para a P60.

</details>

## Outras perguntas (acrescentadas em 20/12/2026)

4. **Com a chave ligada e o motor parado (ECU, ABS e painel ligados; as lâmpadas só acendem com o motor girando), quanto tempo até a bateria não dar mais partida?**
   - Previsão: ___ h

<details><summary>Verificação do Claude (não leia antes de responder)</summary>

- **~2,7 h.** Com ~1,5 A, a bateria de 8 Ah chega aos ~50 % de carga, abaixo dos quais o motor de partida não gira bem.
- O consumo com a chave ligada é suposto (de 0,8 a 2,5 A), então o tempo vai de ~1,6 a ~5 h.
- A nota de treinamento confirma que farol e lanternas só acendem com o motor ligado. Por isso esquecer a chave ligada não esvazia a bateria em minutos.

</details>
