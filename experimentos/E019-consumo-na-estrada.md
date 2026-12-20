# E019 · Consumo na estrada: quantos km/l e qual a autonomia (validação fraca)

Página: aba **E019**. Modelo: [`ref/modelos/consumo.py`](../ref/modelos/consumo.py) e [`lab/src/modelos/consumo.ts`](../lab/src/modelos/consumo.ts). Leva 3 da F7.

**Modelo:**
- **Força de estrada:** rolamento + arrasto, na moto testada pela Autocar (configuração da E005, carburada, 145 kg + piloto), com o CdA recalibrado na velocidade máxima.
- **Potência e combustível:** a potência pedida ao motor vezes um consumo específico de cruzeiro tirado da literatura (380 g/kWh, de 320 a 460).
- **Velocidade de estrada:** suposta em 80 km/h (de 70 a 90).

## Suas previsões (antes de abrir a aba)

1. **A 80 km/h constantes, quantos km por litro a moto faz?**
   - Previsão: ___ km/l
2. **Com os 12 L do tanque, quantos km dá para rodar nessa velocidade?**
   - Previsão: ___ km
3. **Quanto o consumo piora de 80 para 120 km/h, e por quê?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Validação (regra escrita antes, commit 6648b97)

- **Dado:** 41,1 km/l na estrada (Autocar India, 2012, carburada), sem velocidade nem método declarados.
- **Resultado:**
  - base de **31,7 km/l a 80 km/h**;
  - faixa RSS de 23,1 a 42,0 km/l;
  - Monte Carlo (90 %) de 24,7 a 40,4 km/l.
- **Veredito: passa pela regra, mas fraco.** O publicado cai na faixa, na ponta de cima, e fica acima do percentil 95 do Monte Carlo.
- **A expectativa escrita antes errou:** previa 35 a 50 km/l, e saiu 31,7.
- **O que mais pesa:** a velocidade do teste, que não se conhece (de 26 a 39 km/l), e o consumo específico de livro (de 26 a 38 km/l). Se a Autocar rodou a ~70 km/h, o modelo chega perto.
- **Correção registrada:** antes do primeiro commit, o consumo específico tinha entrado com erro de conversão de unidade (3,8 × 10⁻⁷ em vez de 1,056 × 10⁻⁷ kg/J). Foi corrigido como conversão, não como ajuste.

## Resultado (base)

| Velocidade | km/l | Potência pedida | Autonomia (12 L) |
|---|---|---|---|
| 80 km/h | 31,7 | 5,0 kW | 380 km |
| 120 km/h | 15,5 | 15,2 kW | ~190 km |

**Limite:** abaixo de ~50 km/h o modelo exagera o km/l, porque o consumo específico real piora muito em carga leve e aqui ele é constante.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **~32 km/l** pelo modelo. A revista mediu 41 km/l, provavelmente andando mais devagar.
2. **~380 km.**
3. **O consumo cai quase pela metade (de ~32 para ~16 km/l).** A potência para vencer o ar cresce com o cubo da velocidade: de 80 para 120 km/h, a potência total triplica.

</details>
