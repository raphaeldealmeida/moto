# E014 · Motor pelo ciclo: a física prevê os 24 CV publicados?

Página: aba **E014**. Modelo: [`ref/modelos/ciclo.py`](../ref/modelos/ciclo.py) e [`lab/src/modelos/ciclo.ts`](../lab/src/modelos/ciclo.ts). Leva 1 da F7.

**Modelo:**
- **Rendimento indicado:** f × (1 − r^(1−γ)), com r = 11 e γ = 1,3. O fator f = 0,72 vem de Heywood.
- **Eficiência volumétrica:** parabólica na velocidade média do pistão, com pico de 0,95 a 12 m/s (literatura).
- **Atrito:** fórmula de Heywood para motores a plena carga (eq. 13.11).
- **Energia:** 2,95 MJ por kg de ar.
- **Entradas da moto:** só diâmetro (72 mm), curso (49 mm) e taxa 11:1. **Nenhum número de potência ou torque da moto entra no modelo.** A curva de torque da E004 e da E005, montada sobre os picos oficiais, não é usada.

## Suas previsões (antes de abrir a aba)

1. **Só com diâmetro, curso, taxa 11:1 e números de livro, quantos cavalos sai?**
   - Previsão: ___ CV
2. **Em que rotação o modelo põe o torque máximo, e por que difere dos 8000 rpm publicados?**
   - Previsão: ___
3. **Que perda pesa mais: o atrito, o enchimento ou o rendimento do ciclo?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Validação (regra escrita antes, em `docs/margens.md`)

- **Dados comparados:** 24 CV a 9750 rpm e 18,6 N·m a 8000 rpm (ficha BR), pela regra RSS das outras validações.
- **Expectativa escrita antes:** falhar por baixo, porque uma conta de cabeça com o atrito de carro dava ~20 % abaixo.

| | Modelo (base) | Faixa RSS | Monte Carlo (90 %) | Publicado | Veredito |
|---|---|---|---|---|---|
| Potência máxima | 19,4 CV (14,25 kW) a 10.110 rpm | 9,3 a 18,7 kW | 10,7 a 17,4 kW | 24 CV (17,65 kW) a 9750 rpm | **passa pela regra**, mas fica acima do percentil 95 |
| Torque máximo | 16,3 N·m a 5810 rpm | 11,7 a 20,2 N·m | — | 18,6 N·m a 8000 rpm | **passa pela regra** |

**Leitura honesta: é uma validação fraca.**
- A regra RSS passa porque a faixa é larga (±33 %), e todo o peso está em três números de literatura (rendimento, enchimento e atrito).
- A base fica 19 % abaixo, como a expectativa previa.
- No Monte Carlo, o publicado fica fora (acima do percentil 95).
- A **rotação do torque máximo** (5810 contra 8000 rpm) mostra que a forma do enchimento não é a de um motor de 4 válvulas com admissão sintonizada para giro alto. O atrito de carro, maior em giro alto, puxa o pico para baixo.
- **Não ajustei nada depois de ver.**

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **~19 CV**, uns 20 % abaixo dos 24 CV.
2. **Perto de 5800 rpm**, porque o pico de enchimento foi suposto em 12 m/s, o valor de livro, e o atrito cresce com o quadrado da velocidade.
   - O motor real tem admissão e escape sintonizados para giro alto, o que desloca o pico de enchimento.
   - É exatamente o que um número de livro não sabe.
3. **Todos pesam parecido:**
   - rendimento: de 11,5 a 16,5 kW na faixa;
   - enchimento: de 12,2 a 16,3 kW;
   - atrito: de 12,7 a 16,0 kW.

   É por isso que a faixa é tão larga.

</details>
