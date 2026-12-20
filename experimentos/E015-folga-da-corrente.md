# E015 · Corrente: a folga do manual basta ao comprimir a suspensão? (só verificação)

Página: aba **E015**. Modelo: [`ref/modelos/corrente.py`](../ref/modelos/corrente.py) e [`lab/src/modelos/corrente.ts`](../lab/src/modelos/corrente.ts). Leva 1 da F7.

**Modelo:**
- **Caminho da corrente:** contorna a coroa (no eixo) e o pinhão (no quadro). O comprimento muda com o ângulo da balança.
- **Geometria:** a da E010, com o pivô medido na foto, a distância pinhão–coroa calculada dos 108 elos e a altura do pinhão estimada.
- **Folga do manual:** 15 a 25 mm, medida **no cavalete**, com a suspensão toda estendida. A nota da FI USD diz 15 a 20 mm.
- **Excesso de corrente:** sai da flecha de um trecho frouxo: excesso = 8·δ²/(3·vão), com a folga = 2·δ.

**Só verificação:** a pergunta é de consistência de projeto.

## Suas previsões (antes de abrir a aba)

1. **Ao comprimir a suspensão, a corrente fica mais folgada ou mais esticada?**
   - Previsão: ___
2. **Os 15 mm medidos no cavalete bastam para a corrente nunca esticar?**
   - Previsão: ___
3. **Onde o pinhão teria de ficar para a folga quase não mudar?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Resultado (base) e o achado

- **Folga de 15 mm:** no vão de ~0,6 m, equivale a só **0,24 mm** de corrente sobrando. Uma corrente quase reta já tem muita folga vertical.
- **Com a geometria da E010,** o pinhão fica 10 cm à frente do pivô. Ao comprimir, o caminho cresce **16 mm**: **a corrente teria de esticar.**
- **Faixa RSS:** de −31 a +0,7 mm. O fato que mais pesa é a **altura do pinhão** (`trans.angulo_balanca`).
- **A corrente só fecha com o pinhão a ~7,8°,** praticamente **na linha eixo–pivô (7,7°)**. É a regra de projeto clássica: pinhão perto da linha da balança, para a folga quase não mudar.

**Achado que cruza experimentos (registrado, fato não alterado):**
- Com o pinhão nessa altura, o anti-agachamento da E010 cai de 130 % para **85 %**.
- Na largada, a traseira **abaixa 5,6 mm** em vez de subir 9,6 mm: **a resposta da E010 se inverte.**

O achado depende de duas coisas que podem estar erradas:
1. **O modelo de fio da folga** pode ser rígido demais: a corrente real tem folga nos roletes e o efeito poligonal no pinhão de 14 dentes.
2. **O pivô medido na foto** pode estar mal localizado (veja a F5).

Por isso a altura do pinhão continua estimada. Fechar isso é pendência do plano: foto de anúncio do pinhão com a tampa, ou a cota no catálogo.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Depende de onde está o pinhão.**
   - Se ele está à frente e abaixo da linha eixo–pivô, a corrente estica ao comprimir.
   - Se está em cima da linha, quase não muda.
   - Na geometria atual do modelo, estica.
2. **Com a geometria da E010, não:** faltam 16 mm.
   - A conclusão honesta é que a geometria do modelo está errada, não o manual.
   - Uma moto de verdade com essa folga não pode ter a corrente esticando.
3. **Na linha que liga o eixo da roda ao pivô da balança,** a ~7,8° acima da horizontal do eixo.

</details>

## Outras perguntas (acrescentadas em 20/12/2026)

4. **Com a corrente no limite de serviço do manual (20 elos de 317,5 mm passam a 323,2 mm, +1,8 %), quanto o esticador tem de recuar o eixo para a folga voltar à de nova?**
   - Previsão: ___ mm

<details><summary>Verificação do Claude (não leia antes de responder)</summary>

- **~15,5 mm.** A corrente de 108 elos fica 31 mm mais longa. Como ela passa duas vezes pela distância entre as rodas dentadas, o eixo recua ~metade disso.
- O curso do esticador na balança não está nos manuais. Se ele tiver **pelo menos ~16 mm** de folga para trás, a corrente chega ao limite de troca antes de o esticador acabar, que é o que o projeto quer.

</details>
