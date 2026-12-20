# E005 · Arrancada: marchas, tração e empinar

Modelo: `aceleracao` + `trem` ([TypeScript](../lab/src/modelos/aceleracao.ts), [referência Python](../ref/modelos/aceleracao.py)). Laboratório: aba **E005**.

**Calibração e validação, separadas:** o arrasto (CdA = 0,565 m²) foi **calibrado** pela velocidade máxima medida de 125 km/h (ZigWheels, VBox), rodando o modelo na moto do teste (Pulsar 200NS carburada; veja a atualização no fim). O tempo de 0 a 100 km/h (9,83 s; faixa entre testes de 9,6 a 11,3 s) é usado só para **validar**.

## Suas previsões (antes de abrir a aba)

1. **Qual o tempo de 0 a 100 km/h? O modelo vai concordar com o teste?**
   - Previsão: ___ s (faixa ___ a ___) · raciocínio: ___
   - Resultado: ___ · Diagnóstico (se discordar: parâmetro, modelo ou numérico?): ___
2. **Na largada, o que limita primeiro: o motor, a tração do pneu ou empinar?**
   - Previsão: ___ · conta à mão: ___
   - Resultado: ___ · Diagnóstico: ___
3. **A velocidade máxima acontece em 5ª ou em 6ª marcha?**
   - Previsão: ___ · por quê: ___
   - Resultado: ___ · Diagnóstico: ___

**Próxima pergunta (sua):** ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. O modelo dá **11,6 s**, **fora** da faixa publicada (9,6 a 11,3 s). É um resultado negativo de validação, registrado sem ajustar nada. Sensibilidade, um fator por vez (0 a 100 km/h):

   | Mudança | 0 a 100 |
   |---|---|
   | base | 11,57 s |
   | troca em 0,15 s em vez de 0,30 s | 11,00 s |
   | largada a 9.000 rpm em vez de 6.000 | 11,26 s |
   | curva de torque 10 % mais alta | 10,28 s |
   | piloto de 65 kg | 10,95 s |
   | final 39/14 (carburada) | 11,65 s |
   | troca rápida + largada alta + piloto leve | 10,08 s |

   Diagnóstico provisório: **erro de parâmetro**, e o mais provável é a curva de torque (estimada, sem dinamômetro) e o tempo de troca. Também pode ser **erro do dado**: os 9,83 s podem vir de velocímetro (que marca ~8 % a mais). Uma curva de dinamômetro resolveria a dúvida; está nas pendências.
2. **O motor.** Na largada (embreagem patinando a 6.000 rpm, ~16,4 N·m), a força no pneu é ~1.310 N: ~0,55 g para 238 kg. A tração do pneu traseiro com μ = 1, já contando a carga que vai para trás, aguentaria ~1 g, e empinar só começa em 0,90 g. Uma 200 cm³ não empina sozinha numa largada normal; precisa de embreagem "estourada" (energia do volante), que o modelo não tem. Detalhe curioso: depois que a embreagem acopla, a inércia do motor vista pela roda em 1ª equivale a ~60 kg a mais de massa (0,008 × 26,5² / 0,298²).
3. **Em 6ª**: com a redução 40/14, a 6ª chega a 125 km/h a ~9.550 rpm, perto do pico de potência (9.750). A 5ª a 125 km/h estaria a ~10.900 rpm, acima do corte estimado (10.500).

**Atualização (sensibilidade, página Sensibilidade):** com todos os fatos indo às pontas das faixas, um de cada vez, a faixa do modelo vai de 9,88 a 14,25 s. O valor publicado (9,83 s) fica **fora por 0,05 s**: a validação continua falhando pela regra, mas por pouco. Os fatos que mais pesam: massa do piloto, curva de torque e rotação de corte.

**Atualização (Monte Carlo, 20/12/2026):** sorteando todos os fatos juntos (triangulares nas faixas, 300 sorteios), o 0 a 100 fica entre 10,7 e 13,6 s em 90 % dos casos, com mediana de 12,1 s. O valor publicado (9,83 s) fica **abaixo do percentil 5**. A falha "por 0,05 s" da faixa RSS vinha de juntar só as pontas de cada fato; com tudo variando junto, o modelo é **sistematicamente ~2 s mais lento** que os testes. Candidatos: a curva de torque (estimada, sem dinamômetro), a largada (o modelo não patina a embreagem de forma otimizada) e a medição dos testes (velocímetro otimista, ~8 %). Não achei curva de dinamômetro publicada da NS200 atual.

**Atualização (configuração do teste, 20/12/2026):** os dois testes usados (125 km/h da ZigWheels e 9,83 s da Motorbeam) são da **Pulsar 200NS carburada indiana**: 145 kg, 18,3 N·m, coroa 39/14. O modelo calibrava e validava com a Dominar BR (158 kg, 40/14), outra moto. A regra nova (docs/margens.md) roda calibração e validação na moto testada; o piloto continua 80 kg, porque o do teste é desconhecido.
- CdA recalibrado: 0,579 → **0,565 m²**.
- 0 a 100 na moto do teste: **11,25 s** (a Dominar BR, com os mesmos fatos: 11,48 s).
- Faixa de sensibilidade (RSS): 9,57 a 13,67 s → o publicado (9,83 s) **cai dentro: a validação passa pela regra**.
- Monte Carlo: 90 % entre 10,48 e 13,13 s (mediana 11,71 s). O 9,83 s ainda fica abaixo do percentil 5, mas o intervalo cruza a faixa entre testes (9,6 a 11,3 s), e o teste da Autocar (11,28 s) cai no meio dele.
- O que mais pesa agora: massa do piloto (10,2 a 12,9 s nas pontas), curva de torque, tempo de troca e inércia do motor (que, em 1ª, equivale a ~63 kg a mais). Todos estimados.

**Fora do modelo:** embreagem patinando com energia do volante, piloto se mexendo, pneu com escorregamento (aqui a tração é um teto), vento.

</details>

## Atualização (Monte Carlo pela fonte, F6)

As suposições agora são sorteadas como uniformes, sem moda no valor de base; a literatura vira normal. Na moto do teste, o intervalo de 90 % do 0 a 100 foi de 10,48–13,13 s para **10,12–14,00 s**, com mediana de 11,96 s. O 9,83 s publicado continua abaixo do percentil 5: alargar a incerteza honesta não basta para explicar o teste mais rápido. A faixa RSS, que decide a validação, não mudou (9,57 a 13,67 s, passa).

## Atualização (segundo dado de validação: 0 a 60 km/h)

- **Fonte:** o mesmo teste da Autocar India que deu os 11,28 s de 0 a 100. Ele também mediu **0 a 60 km/h em 4,11 s** (fato `teste.zero_a_sessenta`, só de validação).
- **Regra:** escrita antes de rodar, em `docs/margens.md`. É a mesma do 0 a 100: moto do teste, CdA recalibrado e faixa RSS.
- **Resultado:** o modelo dá **4,18 s**, numa faixa de 3,49 a 5,14 s. **Passou.** Na página Sensibilidade, isso aparece como "Segunda validação".
- **A previsão errou:** eu esperava o modelo lento também aqui. Ele acerta o 0 a 60 a 2 %. Então a folga do 0 a 100 está na parte de cima da curva, onde pesam o arrasto, as trocas de marcha e a curva de torque em giro alto, e não na largada.
- **Leitura para estudo:** a largada (embreagem, tração e empinar) está bem representada. Se quiser apertar o 0 a 100, o lugar é o arrasto e as marchas 3 a 5.

**Monte Carlo do 0 a 60 (mesmos sorteios do 0 a 100):**
- O intervalo de 90 % vai de **3,70 a 5,37 s**, com mediana de 4,40 s.
- Os 4,11 s publicados ficam **dentro**, no percentil 27.
- O contraste com o 0 a 100, que fica abaixo do percentil 5, confirma a leitura acima: a largada está bem representada, e o que sobra está em giro alto e velocidade alta.

**Nota (20/12/2026):** os picos de potência e torque viraram dados só de validação (E014) e saíram dos sorteios da E005. Eles não influíam no resultado, mas a sequência de sorteios mudou. Números novos do Monte Carlo pela fonte:
- **0 a 60 km/h:** 3,67 a 5,29 s, mediana 4,38 s; o publicado (4,11 s) segue dentro.
- **0 a 100 km/h:** 10,14 a 13,93 s, mediana 11,82 s; o publicado (9,83 s) segue abaixo do percentil 5.
