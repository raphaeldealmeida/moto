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
- **Quando liga, dá conta com folga:** num dia de 42 °C, ela liga aos 17 minutos, trabalha uns 25 segundos e baixa o líquido de 98 para 92 °C; repete isso a cada ~8,6 minutos. Mesmo que ela nunca desligasse, a 30 °C de ar o líquido não baixaria de 89 °C, porque o termostato vai fechando.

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

## Outras perguntas (acrescentadas em 20/12/2026, P11.2)

**A pergunta:** a partir de que velocidade o vento sozinho segura o motor abaixo de 98 °C (quando a ventoinha liga) em plena carga, sem a ventoinha? Responda antes de abrir a seção "Outras perguntas" da aba **E017**. Rótulo: **só verificação** (regra em `docs/margens.md`, escrita antes de rodar): nenhum teste publicado mede a temperatura do líquido em velocidade.

**Modelo novo (suposições com faixa em `dados/fatos.json`):**
- O ar atravessa o núcleo a uma fração da velocidade da moto (`arrefecimento.fracao_vento_nucleo`, 40 %, de 25 a 60 %). O radiador fica atrás da roda dianteira e entre as carenagens (veja na página **F5-ARREF**).
- Do lado do ar, a troca cresce com a velocidade do ar no núcleo elevada a 0,6 (`arrefecimento.expoente_aletas`). Ela é ancorada no fato da ventoinha da E017 (60 W/K com o ar a 2,5 m/s, `arrefecimento.velocidade_ar_ventoinha`). A troca efetiva é ε·ṁ·cp, com ε = 1 − e^(−NTU). A face do núcleo é a do radiador desenhado na P10.2 (0,26 × 0,18 m).
- Calor ao líquido = 0,8 × a potência no eixo (`arrefecimento.calor_por_potencia_plena`, de 0,6 a 1,05; balanço de energia a plena carga no livro de Heywood).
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
2. **Dá conta com folga.** A ventoinha multiplica a troca do radiador por ~6, e a temperatura só oscila entre 92 e 98 °C.
3. **O calor de marcha lenta**, quanto combustível o motor queima parado, junto com o radiador sem vento. A temperatura de equilíbrio é o calor dividido pela troca.
4. **Só pelo motor, pela derivação (by-pass):** cabeçote → derivação → tubo em T → bomba → camisa do cilindro → cabeçote. O radiador fica parado e não tira calor; o pouco líquido que circula (cerca de 1 L no total, menos o que está parado no radiador) e o metal esquentam juntos. Na página, as bolinhas só correm na derivação até ~88 °C.
5. **Puxa.** Ela fica entre o núcleo e o motor e suga o ar pela frente do radiador. Andando, o vento da frente já passa pelo núcleo com muito mais vazão do que a ventoinha dá; por isso a E017 olha o caso parado.
6. **Porque o sistema está pressurizado** (a tampa segura até 137 kPa, manual de serviço p. 4-5), e o líquido acima de 100 °C ferveria de uma vez ao perder a pressão. O que dilata passa pela válvula da tampa e vai pela mangueira até o reservatório de expansão (220 a 230 ml); quando esfria, volta. Por isso se completa pelo reservatório, com o motor frio.


**Outras perguntas (P11.2; só verificação; base com 30 °C de ar):**

7. **Não há uma velocidade "a partir de".** Em 6ª o vento segura **até ~100 km/h** (de 0 a 99,8 km/h). Ali o motor ainda gira baixo (7600 rpm a 100 km/h) e dá pouca potência. Entre **100 e 132 km/h** o equilíbrio passa de 98 °C (~100 a 101 °C), e a ventoinha ligaria. Só volta abaixo de 98 °C **acima de 132 km/h**, quando o motor passa do pico de potência; isso fica acima da máxima em plano (126 km/h no modelo), então só acontece em descida. A 100 km/h a conta fica no fio: entram 11,76 kW, e o ar tira 11,75 kW com o líquido a 98 °C (equilíbrio em 98,1 °C).
8. **Nenhuma velocidade alcançável.** Com a potência máxima vão ~14,1 kW ao líquido. O vento só tira isso **acima de 134 km/h**, mais que a máxima da moto. Subindo uma serra com tudo aberto e sem a ventoinha, o líquido passaria de 98 °C (a 100 km/h, ~112 °C). Em **estrada plana** (comparação, carga parcial) segura **até 124 km/h**; só perto da máxima, com tudo aberto, chega a ~100 °C.
9. **O tamanho do radiador e quanto vento chega a ele**, depois o calor:
   - **Sensibilidade** (faixa RSS da temperatura de equilíbrio em 6ª a 100 km/h): de **87 a 162 °C**, base 98,1 °C. Ou seja, a resposta é indeterminada com as suposições de hoje.
   - Pesam, nesta ordem: a troca do radiador com a ventoinha (a âncora; de 35 a 100 W/K leva de 149 a 93 °C), a fração do vento no núcleo, a razão calor ÷ potência, a velocidade do ar da ventoinha e a temperatura do ar.
   - **Nas pontas:**
     - com a ventoinha a 100 W/K, ou o calor a 0,6 da potência, ou 60 % do vento no núcleo, a 6ª segura em qualquer velocidade;
     - com 35 W/K, só até 52 km/h;
     - com 40 °C de ar, até 83 km/h.
   - **Expectativa escrita antes:** "não segura em nenhuma velocidade em plena carga; em plano, até perto de 100 km/h". Acertou na potência máxima e errou na 6ª, que segura até 100 km/h porque o motor dá pouca potência em rotação baixa. Em plano, errou por baixo: segura até 124 km/h.
   - **Conflito com a prática, relatado e não usado como validação:** motos de rua não costumam ferver na estrada nem subindo serra. Isso indica que o radiador suposto, ancorado nos 60 W/K da ventoinha (E017), está fraco, ou que o calor ao líquido está alto. Esse fato da ventoinha já empurrava a E017 para o lado frio, e agora os dois puxam para lados opostos: um radiador mais forte ajudaria aqui e deixaria a E017 ainda mais fria, longe do relato dos donos de que a ventoinha liga no trânsito. Falta uma cota de dissipação do radiador (kW por ΔT e vazão) para fechar os dois.

</details>
