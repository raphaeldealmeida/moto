# E013 · Embreagem: ainda segura o torque no limite de desgaste? (só verificação)

Página: aba **E013**. Modelo: [`ref/modelos/embreagem.py`](../ref/modelos/embreagem.py) e [`lab/src/modelos/embreagem.ts`](../lab/src/modelos/embreagem.ts). Leva 1 da F7.

**Modelo:** T = (faces) × μ × (força das molas) × (raio médio).
- **Do catálogo (prancha 18):** 4 molas e 5 discos de aço, logo 6 de fricção e 12 faces em atrito.
- **Da nota de treinamento FI USD:**
  - mola livre de 44,6 mm (limite 43,6 mm);
  - disco de fricção de 2,92 a 3,08 mm (limite 2,72 mm);
  - disco de aço de 1,52 a 1,68 mm (limite 1,47 mm).
- **Raios da faixa de atrito:** 55 mm por fora e 45,5 mm por dentro, de um anúncio de disco paralelo (Newfren F1453R, KTM 200 Duke, cujo kit a Bajaj também usa na NS200 BS4/BS6). Até a P37 eram supostos, 62 e 45 mm.
- **Suposições:** compressão (8 mm) e rigidez (25 N/mm) das molas e atrito no óleo (0,12).
- **Qual embreagem:** a de 4 molas (BS IV). A da UG2 (a da moto) tem 3 molas, uma mola prato e rampas assistida e deslizante, e **não é modelada** (P52): não achei força, rigidez nem altura montada publicada das molas, nem o ângulo das rampas. Na assistida, o próprio torque aumenta o aperto; com o ângulo livre, a conta daria a capacidade que se quisesse.
- **O que vale para as duas, sem supor mola:** para segurar os 60,9 N·m, o aperto total precisa ser de pelo menos **840 N** com atrito 0,12 (de 670 a 1120 N para atrito de 0,15 a 0,09). Supõe na UG2 os mesmos discos (6 + 5, mesmos raios).
- **Torque a transmitir:** 18,6 N·m do motor × redução primária de 72/22 (3,273) = **60,9 N·m** na embreagem.

**Só verificação:** não há dado publicado que o modelo preveja, como o torque em que a embreagem patina.

## Suas previsões (antes de abrir a aba)

1. **Quanto da força das molas sobra quando discos e molas chegam ao limite de serviço do manual?**
   - Previsão: ___ %
2. **Para ainda segurar o torque nesse limite, quanto de folga a embreagem nova precisa ter?**
   - Previsão: ___×
3. **O que gasta mais a margem: os discos finos ou as molas cansadas?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Resultado (base)

- **Pilha de discos mais fina no limite:** 2,33 mm (6 × 0,28 mm + 5 × 0,13 mm). A mola fica **1,0 mm** mais curta.
- **Compressão das molas:** cai de 8 para 4,7 mm. **Sobra 58 % da força**, o que não depende do atrito nem dos raios.
- **Para segurar o torque no limite,** a embreagem nova precisa de **margem de pelo menos 1,71×**.
- **Com as suposições,** ela tem **0,95× nova e 0,56× no limite: patinaria até nova.**
- **Sensibilidade:**
  - faixa RSS da margem no limite: de 0,23 a 1,01;
  - Monte Carlo (90 %): de 0,31 a 1,09; a margem passa de 1 em 10 % dos sorteios;
  - o que pesa: compressão e rigidez das molas, depois o atrito. Os raios quase não pesam mais.

**Leitura (revista na P37):** uma embreagem nova que patina contradiz a moto, que anda. Logo, as suposições de mola (ou de atrito) são baixas, e a margem absoluta desta conta não serve. Para a nova segurar o torque na conta, cada mola precisaria de pelo menos 210 N (supus 200 N); para segurar também no limite de serviço, 359 N. O número que continua de pé é a **perda de 42 %** entre nova e limite, que não depende do atrito nem dos raios.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **~58 %.** A pilha de discos perde 2,3 mm, quase três vezes o que a mola perde de comprimento livre (1 mm). Isso tira mais de 40 % da compressão de 8 mm.
2. **Pelo menos 1,7×.** Os fabricantes costumam projetar embreagens de moto com margem de 1,5 a 2× quando novas, então é plausível.
3. **Os discos.** A pilha fica 2,3 mm mais fina, contra 1 mm da mola, e a pilha soma o desgaste de 11 discos.

</details>

## Outras perguntas (acrescentadas em 20/12/2026)

4. **Da força de mola perdida até o limite de serviço, quanto vem dos discos mais finos e quanto da mola mais curta?**
   - Previsão: ___ % discos / ___ % mola

<details><summary>Verificação do Claude (não leia antes de responder)</summary>

- **~70 % dos discos e ~30 % da mola.** A pilha fica 2,33 mm mais fina (6 discos de fricção × 0,28 mm + 5 de aço × 0,13 mm). A mola encurta 1,0 mm.
- A força é proporcional à compressão das molas, então a divisão segue os milímetros.
- Por isso o manual manda medir a espessura de **cada** disco: a pilha soma o desgaste de 11 peças.

</details>
