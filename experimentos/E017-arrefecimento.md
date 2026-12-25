# E017 · Arrefecimento parado em marcha lenta: a ventoinha liga e dá conta? (só verificação)

Página: aba **E017**. Modelo: [`ref/modelos/arrefecimento.py`](../ref/modelos/arrefecimento.py) e [`lab/src/modelos/arrefecimento.ts`](../lab/src/modelos/arrefecimento.ts). Leva 2 da F7.

**Modelo:** balanço de calor de um corpo só, o líquido mais o metal do motor.
- **Limiares publicados:**
  - termostato começa a abrir a 86–90 °C e abre todo a 94–98 °C (manual da carburada); entre os dois, em linha reta (suposto);
  - ventoinha liga a 98 °C e desliga a 92 °C, alerta a 115 °C (nota de treinamento FI USD);
  - 1 L de líquido (manual FI ABS).
- **Calor:** 30 % de ~3,5 kW de combustível em marcha lenta, ~1,05 kW.
- **Trocas com o ar:** do motor, do radiador sem vento e com a ventoinha. São suposições.

## Suas previsões (antes de abrir a aba)

1. **Parado em marcha lenta num dia de 30 °C, a ventoinha chega a ligar (98 °C)?**
   - Previsão: ___
2. **Se ligar, ela dá conta, ou a temperatura chega ao alerta de 115 °C?**
   - Previsão: ___
3. **O que decide mais: o calor do motor ou o radiador sem vento?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

### Perguntas do 3D (página **F5 · Arrefecimento no lugar**, `#F5-ARREF`)

Responda antes de abrir a página. Ela mostra o circuito da E017 nas peças: a válvula do termostato abre com a temperatura, a ventoinha gira quando a ECU a liga, e as bolinhas mostram por onde o líquido passa.

4. **Com o motor frio o termostato está fechado. Por onde o líquido circula, e por que isso faz o motor aquecer mais rápido?**
   - Previsão: ___
5. **A ventoinha fica atrás do radiador. Ela empurra ou puxa o ar pelo núcleo? Por que ela quase não faz falta com a moto andando?**
   - Previsão: ___
6. **Por que não se abre a tampa do radiador com o motor quente, e para onde vai o líquido que dilata?**
   - Previsão: ___

## Resultado (base)

- **Sem ventoinha, o motor equilibra em 94,6 °C**, com o termostato 83 % aberto. Ele chega lá em ~14 minutos, e a ventoinha **não liga** na base, por 3,4 °C.
- **Sensibilidade:**
  - faixa RSS do equilíbrio sem ventoinha: de 88 a 123 °C;
  - Monte Carlo (90 %): de 90 a 128 °C;
  - em **28 % dos sorteios (20.000) a ventoinha liga** (equilíbrio acima de 98 °C);
  - em 11 % dos sorteios, sem ventoinha, passaria do alerta.
  - Pesam o calor de marcha lenta (consumo), o radiador sem vento e a fração que vai ao líquido.
- **Quando liga, dá conta com folga:** num dia de 42 °C, ela liga aos 17 minutos, trabalha uns 13 segundos e baixa o líquido de 98 para 92 °C; repete isso a cada ~8,5 minutos. Mesmo que ela nunca desligasse, a 30 °C de ar o líquido não baixaria de 89 °C, porque o termostato vai fechando.

### O que a P43 mudou (24/12/2026)

Até aqui o modelo abria o termostato todo a 90 °C; o manual diz de 94 a 98 °C. A regra e a expectativa foram escritas antes, em `docs/margens.md`.

| Conclusão | Antes | Agora | Mudou? |
|---|---|---|---|
| Equilíbrio parado a 30 °C, sem ventoinha | 89,8 °C | 94,6 °C | sim |
| Faixa RSS desse equilíbrio | 86 a 128 °C | 88 a 123 °C | sim |
| A ventoinha liga na base? | não | não, mas por 3,4 °C em vez de 8,2 °C | não |
| Sorteios em que ela liga | 28 % | 28 % | não: os mesmos 20.000 sorteios deram a mesma resposta nos dois modelos |
| Dia de 42 °C: primeira vez que liga | 21,7 min | 17,4 min | sim |
| Dia de 42 °C: intervalo entre ligadas | 11 min | 8,6 min | sim |
| P11.2: velocidades em que o vento segura | até 100 km/h em 6ª | igual | não |
| P11.2: faixa RSS a 100 km/h | 75 a 162 °C | 87 a 162 °C | só a ponta de baixo |

A 98 °C o termostato está todo aberto nos dois modelos. Por isso nada que se decide a 98 °C mudou; mudou o que acontece abaixo disso. O 29 % citado antes saiu de 2.000 sorteios; com esse número de sorteios, o valor varia uns 2 pontos só por acaso.

**Leitura:** pelo modelo, parada em marcha lenta, a moto fica no limite entre ligar ou não a ventoinha. Na prática, os donos relatam a ventoinha ligando no trânsito parado, o que aponta para calor maior ou radiador sem vento mais fraco que a base.

### O que a P27 mudou (24/12/2026)

Achei um ensaio publicado de uma moto parecida: 175 cm³, um cilindro, quatro válvulas, a líquido, 14 kW (Tan e Yuan, *J. Xihua Univ.*, 2025, [doi](https://doi.org/10.12198/j.issn.1673-159X.5358)). Ele mede o radiador em túnel de vento e o calor do motor em bancada. Três suposições daqui estavam longe do medido:

| Fato | Antes (suposto) | Agora (do ensaio) |
|---|---|---|
| Radiador com a ventoinha | 60 W/K | 110 W/K (60 a 150) |
| Calor ao líquido ÷ potência no eixo, plena carga | 0,8 | 0,45 (0,37 a 0,8) |
| Quanto a troca cresce com o vento (expoente) | 0,6 | 0,5 (0,35 a 0,65) |

- **Parada:** o equilíbrio (94,6 °C) e a parte dos sorteios em que a ventoinha liga (28 %) **não mudaram**. A ventoinha só ficou mais forte: num dia de 42 °C trabalha 13 segundos por vez, e não 24.
- **Andando:** a conclusão da P11.2 **se inverteu**. O vento agora segura o motor com folga (veja a verificação no fim).
- **O que a ventoinha parada ainda depende:** do combustível em marcha lenta e do radiador sem vento, que o ensaio não mede. Um estudo de Hanói mediu 180 g/h em média, em cinco modelos de moto (Nguyen e outros, 2021, [resumo](https://ideas.repec.org/a/taf/rjusxx/v25y2021i4p522-541.html)), uns 2,1 kW; a cilindrada não está no resumo. Isso não contradiz os 3,5 kW (2,5 a 5) usados aqui para 200 cm³, mas também não os confirma.
- **Suposto na leitura do ensaio:** a diferença de temperatura do túnel de vento (60 °C) não é publicada, e o tamanho do radiador da NS200 segue sem cota.

### O que a P44 procurou (25/12/2026)

Procurei o combustível medido em marcha lenta de uma moto parecida e a troca do radiador sem vento. **Não achei nenhum dos dois**, e os fatos não mudaram. Os números publicados são de motos menores, e o teste com eles está abaixo, fechado.

<details><summary>Resultado do teste (não leia antes de responder às previsões 1 e 3)</summary>

| Consumo usado (base a 30 °C) | Potência | Equilíbrio sem ventoinha | Liga? |
|---|---|---|---|
| Hanói, 180 g/h, como publicado | 2,15 kW | 90,2 °C | não |
| Ahmedabad, 197 ml/h, como publicado | 1,75 kW | 88,8 °C | não |
| Hanói × 1,6 (cilindrada suposta da amostra: 125 cm³) | 3,4 kW | 94,4 °C | não |
| Ahmedabad × 1,6 | 2,8 kW | 92,4 °C | não |
| Base do projeto | 3,5 kW | 94,6 °C | não |

**Para a ventoinha ligar parada a 30 °C**, o modelo pede pelo menos uma destas: consumo acima de ~340 g/h (4,1 kW), ou radiador sem vento abaixo de ~7,4 W/K (base 10). Nenhum dado publicado decide. A expectativa escrita antes acertou.

</details>

## Outras perguntas (acrescentadas em 20/12/2026, P11.2)

**A pergunta:** a partir de que velocidade o vento sozinho segura o motor abaixo de 98 °C (quando a ventoinha liga) em plena carga, sem a ventoinha? Responda antes de abrir a seção "Outras perguntas" da aba **E017**. Rótulo: **só verificação** (regra em `docs/margens.md`, escrita antes de rodar): nenhum teste publicado mede a temperatura do líquido em velocidade.

**Modelo novo (suposições com faixa em `dados/fatos.json`):**
- O ar atravessa o núcleo a uma fração da velocidade da moto (`arrefecimento.fracao_vento_nucleo`, 40 %, de 25 a 60 %). O radiador fica atrás da roda dianteira e entre as carenagens (veja na página **F5-ARREF**).
- Do lado do ar, a troca cresce com a velocidade do ar no núcleo elevada a 0,5 (`arrefecimento.expoente_aletas`). Ela é ancorada no fato da ventoinha da E017 (110 W/K com o ar a 2,5 m/s, `arrefecimento.velocidade_ar_ventoinha`). A troca efetiva é ε·ṁ·cp, com ε = 1 − e^(−NTU). A face do núcleo é a do radiador desenhado na P10.2 (0,26 × 0,18 m).
- Calor ao líquido = 0,45 × a potência no eixo (`arrefecimento.calor_por_potencia_plena`, de 0,37 a 0,8; medido em bancada numa moto de 175 cm³, P27).
- **"Plena carga"** é o acelerador todo aberto. Em plano, isso só dá velocidade constante na máxima; abaixo dela é uma subida que segura a velocidade. A 6ª é o caso mais favorável: numa marcha mais baixa, à mesma velocidade, o motor gira mais e dá mais potência com o mesmo vento. Três casos: plena carga em 6ª, potência máxima em qualquer marcha (pior caso) e estrada plana (só comparação, carga parcial).

7. **Em plena carga em 6ª, a partir de que velocidade o vento segura o líquido abaixo de 98 °C?** (pode ser uma faixa, nenhuma, ou "só abaixo de X")
   - Previsão: ___
8. **E com a potência máxima do motor (24 CV, numa marcha mais baixa, subindo uma serra)?**
   - Previsão: ___
9. **O que mais decide a resposta: o calor do motor, o tamanho do radiador ou quanto do vento chega ao núcleo?**
   - Previsão: ___

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Fica no limite.** Na base não liga; em ~30 % dos cenários plausíveis, liga.
2. **Dá conta com folga.** A ventoinha multiplica a troca do radiador por ~11, e a temperatura só oscila entre 92 e 98 °C.
3. **O calor de marcha lenta**, quanto combustível o motor queima parado, junto com o radiador sem vento. A temperatura de equilíbrio é o calor dividido pela troca.
4. **Só pelo motor, pela derivação (by-pass):** cabeçote → derivação → tubo em T → bomba → camisa do cilindro → cabeçote. O radiador fica parado e não tira calor; o pouco líquido que circula (cerca de 1 L no total, menos o que está parado no radiador) e o metal esquentam juntos. Na página, as bolinhas só correm na derivação até ~88 °C.
5. **Puxa.** Ela fica entre o núcleo e o motor e suga o ar pela frente do radiador. Andando, o vento da frente já passa pelo núcleo com muito mais vazão do que a ventoinha dá; por isso a E017 olha o caso parado.
6. **Porque o sistema está pressurizado** (a tampa segura até 137 kPa, manual de serviço p. 4-5), e o líquido acima de 100 °C ferveria de uma vez ao perder a pressão. O que dilata passa pela válvula da tampa e vai pela mangueira até o reservatório de expansão (220 a 230 ml); quando esfria, volta. Por isso se completa pelo reservatório, com o motor frio.


**Outras perguntas (P11.2, refeitas com o ensaio da P27; só verificação; base com 30 °C de ar):**

7. **Em qualquer velocidade.** Em 6ª o vento sempre segura. A 100 km/h entram 6,6 kW, e o ar tiraria 22 kW com o líquido a 98 °C; o termostato fica quase fechado e o líquido para em 90,5 °C. Na **estrada plana** também segura sempre.
8. **A partir de uns 22 km/h.** Com a potência máxima vão 7,9 kW ao líquido. Subindo devagar, abaixo disso, a ventoinha teria de ajudar: a 20 km/h o líquido iria a 103 °C.
9. **O tamanho do radiador**, depois o calor:
   - **Sensibilidade** (6ª a 100 km/h): de **88 a 95 °C**, base 90,5 °C. Antes era de 87 a 162 °C.
   - **Nas pontas, uma de cada vez**, a 6ª segura em qualquer velocidade. Na potência máxima, a velocidade mínima vai de 15 a 61 km/h.
   - **Com quatro pontas ruins juntas** (radiador de 60 W/K, calor de 0,8, um quarto do vento e 40 °C de ar), a 6ª só segura até 55 km/h. É improvável, mas possível dentro das faixas.
   - **Conflito com a prática, desfeito:** a conta antiga fazia a moto passar de 98 °C na estrada e ferver na serra, o que motos de rua não fazem. O erro estava em duas suposições minhas, não no modelo: radiador fraco demais e calor demais.
   - **A versão antiga** dizia: segura até 100 km/h em 6ª, falha de 100 a 132, e nenhuma velocidade alcançável na potência máxima.

</details>
