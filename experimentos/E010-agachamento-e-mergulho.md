# E010 · Agachamento e mergulho: a suspensão ao acelerar e frear (D3 plano)

Página: aba **E010** do laboratório. O modelo é [`ref/modelos/arfagem.py`](../ref/modelos/arfagem.py), com o espelho em [`lab/src/modelos/arfagem.ts`](../lab/src/modelos/arfagem.ts). Os casos Python × TypeScript estão em `dados/casos/e010-arfagem.json`.

**Por que este experimento existe.** É a pergunta de estudo que justifica o D3 do plano. A F5 mediu o pivô da balança na foto do manual BR, 15 cm atrás de onde o modelo o punha. Isso levantou a pergunta: o que a balança e a corrente fazem com a moto quando ela acelera?

**Modelo (D3 plano, não linear).**
- **Corpos e coordenadas:** são três corpos e cinco coordenadas:
  - o corpo suspenso (quadro, motor e piloto) anda em x e z e gira em arfagem;
  - a balança gira no pivô e carrega a roda traseira;
  - o garfo desliza ao longo dos tubos e carrega a roda dianteira.
- **Pneus:** são molas que só empurram, então a roda pode sair do chão, e o modelo mostra empinar e stoppie.
- **Corrente:** puxa a roda na linha do trecho de cima e o quadro no pinhão. É isso que cria o anti-agachamento.
- **Freio dianteiro:** reage no garfo.
- **Molas:** são lineares. A traseira é a taxa de roda, sem o link do monoshock. Os batentes ficam no fim do curso.
- **Integração:** RK4 de passo fixo, 0,5 ms.

## Suas previsões (antes de abrir a aba)

1. **Largando forte em 1ª, a traseira da NS200 abaixa ou levanta? Por quê?**
   - Previsão: ___ · por quê: ___
2. **Numa freada forte só com o dianteiro (150 N nos dedos), quantos milímetros o garfo afunda?**
   - Previsão: ___ mm · conta à mão: carga que passa para a frente × cos(cáster) ÷ mola do garfo = ___
3. **O que decide se a traseira abaixa ou levanta: a mola, o amortecedor ou a geometria?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

## Verificações (o que os testes cobram)

| Verificação | Resultado |
|---|---|
| Parada, a moto fica em equilíbrio, resolvido por Newton | a soma das cargas é o peso (10⁻⁹); a divisão fica a menos de 0,1 % da E001. A diferença é física: os pneus afundam e a moto gira um pouco |
| Sem amortecimento e sem entrada, a energia se conserva | variação < 10⁻⁷ em 1 s |
| Acelerando constante, a transferência de carga é a da E001 (m · a · h / L) | entre 97 % e 106 % do previsto, qualquer que seja a suspensão |
| Torque da corrente: T · r_coroa = Fx · altura do eixo | dentro de 1 % |
| Sinal do agachamento × anti-agachamento geométrico | acima de 100 %, a traseira estende; abaixo, comprime. Vale nos quatro casos testados |
| Python × TypeScript | 8 casos com séries no tempo, dentro de 10⁻⁶ |
| Conta à mão do mergulho (pergunta 2) | ~100 mm × 92 mm do modelo: mesma ordem de grandeza |

## Atualização de 01/01/2027: lugar novo do pinhão e do pivô (P121 e P111)

A conta não mudou. Mudaram três fatos, que passaram a vir das oito fotos do giro da UG2 (seguem estimados, com faixa menor; `docs/lotes/cambio-corrente-p121.md`): altura do pinhão (`trans.angulo_balanca`) de 0,06 para 0,155 rad, comprimento da balança de 553 para 571 mm e altura do pivô de 0,134 para 0,166 rad.

| Saída | Antes | Agora |
|---|---|---|
| Anti-agachamento geométrico | 130 % | **99 %** |
| Traseira na largada | sobe 9,2 mm | **quase parada: abaixa 0,7 mm** |
| Arfagem na largada | 1,45° | 1,86° |
| Faixa RSS do agachamento | de −23,8 a +10,1 mm | de −5,6 a +7,8 mm |
| Monte Carlo pela fonte (90 %) | de −20,4 a +8,4 mm, mediana −6,1 | de −3,5 a +7,4 mm, mediana +1,4 |
| Freada de 150 N: garfo no fim | 81,9 mm | 81,1 mm |

- **O que isso diz:** a corrente cancela quase sozinha a carga que passa para trás. O sentido continua sem garantia, mas a faixa encolheu para menos da metade.
- **O que mais pesa** ainda é a altura do pinhão (de −3,2 a +5,3 mm) e, logo depois, a do pivô (de +3,4 a −2,5 mm).
- **É só verificação:** não há dado publicado de agachamento desta moto.
- As seções abaixo guardam os números de cada data. Onde elas dizem "130 %" ou "sobe 9 mm", valem os lugares antigos.

## Resultado (base em 20/12/2026)

- **Anti-agachamento geométrico: ~130 %.** A linha do contato traseiro pelo cruzamento da corrente com a balança sobe mais que a linha do contato ao CG.
- **Largada em 1ª, a 6.000 rpm, com 0,2 s de embreagem:** força de 1.313 N, cerca de 0,56 g.
  - A traseira **sobe** ~9 mm e a moto gira ~1,4° para trás.
  - No pico da largada, a frente chega a **sair do chão** por um instante. A transferência estática não basta para isso; o que levanta a frente é a pancada da embreagem.
- **Freada só com o dianteiro, 150 N nos dedos:** força pedida de ~2,0 kN, cerca de 0,84 g.
  - O garfo afunda ~92 mm e chega ao **fim do curso** (pico de 97 mm, contra os 91 mm que sobram depois do sag).
  - A moto mergulha ~5,7°, e a traseira estende até o batente.
  - No baque do batente, a roda traseira **sai do chão por um instante**, mesmo abaixo do limite estático de stoppie (1,08 g).

## Sensibilidade e Monte Carlo (página Sensibilidade)

- **Saída medida:** o agachamento traseiro 1,2 s depois de soltar a embreagem.
- **Base:** −9,6 mm, ou seja, a traseira sobe (−9,4 mm antes do monoshock com geometria).
- **Faixa RSS:** de −23,8 a +10,1 mm.
- **Monte Carlo pela fonte, intervalo de 90 %:** de −20,4 a +8,4 mm, mediana −6,1 mm (com o monoshock; antes, −19,9 a +8,5 mm, mediana −3,9 mm). Desde 20/12/2026, com a coroa conferida na moto (40 dentes), ela não é mais sorteada; antes, de −18,8 a +9,1 mm.

O sinal **não está garantido**. O fato que mais pesa é a altura do pinhão (`trans.angulo_balanca`, estimado), que move o resultado de −21 a +8 mm. Depois vêm a mola traseira e a altura do pivô. A pergunta 1 só fecha com o pinhão localizado de verdade.

## Atualização (20/12/2026): monoshock com a geometria de montagem

- **Montagem direta, sem link: confirmada no catálogo oficial.** A prancha 28 do catálogo de peças ("Swing Arm / Rear Shock Absorber", `manuais/img/pecas/p28-balanca-amortecedor.jpg`) mostra o amortecedor (JL 1220 06) preso por dois parafusos M10 × 55, direto num suporte da balança. Não há link, balancim nem biela na lista.
- **Geometria:**
  - o amortecedor passa pelo ponto da mola vermelha que aparece na foto lateral do manual BR (marca `mola-traseira`, retroprojetada no plano do meio);
  - o olhal de baixo fica na balança a b do pivô: **~0,12 m**, medido na proporção do desenho em perspectiva da prancha 28 (faixa de 0,08 a 0,25 m).
- **Calibração:** a mola é ajustada para a taxa de roda na posição parada continuar a mesma (22 N/mm). **Só a progressividade vem da geometria.**
- **O que a geometria dá:**

  | b (olhal de baixo) | Taxa de roda, do estendido ao comprimido | Curso do amortecedor | Mola |
  |---|---|---|---|
  | **0,12 m (base, prancha 28)** | **amolece 28 %** | **26 mm** | **~460 N/mm** |
  | 0,17 m | quase linear | 38 mm | ~225 N/mm |
  | 0,22 m | endurece 14 % | 45 mm | ~160 N/mm |
  | 0,27 m | endurece 17 % | 48 mm | ~140 N/mm |

- **Conflito (em aberto):** com a medida do desenho, o curso do amortecedor e a mola ficam fora do comum para uma moto dessa classe, onde o típico é 40 a 60 mm de curso e 100 a 200 N/mm. Valores comuns pedem b ≥ ~0,2 m, e aí a suspensão endurece em vez de amolecer. Ou a perspectiva do desenho engana, ou o eixo do amortecedor não passa onde a foto sugere. O que fecharia a dúvida: o curso do amortecedor (a nota de treinamento e os manuais locais não trazem) ou uma foto lateral da balança sem carenagem.
- **Efeito nos resultados:** pequeno. Na largada, a traseira sobe 9,6 mm (antes 9,4 mm com mola linear).
- **Curso traseiro:** 120 mm no manual de serviço da carburada, na nota de treinamento 200NS e no blog da Bajaj. Os 90 mm da Motorrad & Reisen ficaram como discordância isolada, e a faixa voltou a 110–130 mm.
- **Correção:** os "301,6 ∼ 302,1 mm" que eu tinha citado como possível comprimento do amortecedor são o comprimento de 20 pinos da corrente, na tabela de desgaste do manual de serviço FI ABS.

## Achado da E015 (20/12/2026)

A folga da corrente do manual só fecha se o pinhão estiver na linha eixo–pivô (~7,8°), e não nos 3,4° estimados aqui. Com o pinhão nessa altura:
- o anti-agachamento cai para **85 %**;
- a traseira **abaixa 5,6 mm** na largada em vez de subir.

A resposta da pergunta 1 pode estar invertida. Veja o caderno da E015: o achado depende do modelo de fio da folga e do pivô medido na foto.

## Limites

- Plano: sem rolagem nem esterço.
- Rodas sem inércia de giro: o torque de reação do motor e o giro das rodas não entram.
- Mola traseira linear, sem a progressividade do link do monoshock.
- Amortecimento linear e igual nos dois sentidos.
- Sem arrasto aerodinâmico; a largada é curta.
- A força de tração é a da E004 a 6.000 rpm, limitada pelo atrito. O motor não perde giro na largada, ao contrário da E005.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Com os lugares de 01/01/2027, ela quase não se mexe** (abaixa 0,7 mm), e o sentido tem dúvida. Com os lugares estimados antes, ela levantava 9 mm.
   - Ao acelerar, a carga passa para trás (E001), e isso sozinho comprimiria a mola traseira.
   - Só que a corrente puxa a coroa para a frente, por cima do eixo, e o pinhão fica acima da linha da balança. A tensão da corrente gira a balança no sentido de estender.
   - Quando a reta "contato traseiro → cruzamento corrente/balança" fica acima da reta "contato → CG", o efeito da corrente vence: é o anti-agachamento acima de 100 %.
   - Com as faixas de hoje, o resultado vai de levantar 5,6 mm a abaixar 7,8 mm.
2. **~90 mm: o garfo vai ao fim do curso.**
   - Conta à mão: a 0,84 g passam ~600 N para a frente. Ao longo do garfo, isso dá 600 × cos 26° ≈ 540 N.
   - A componente da própria força de frenagem ao longo do garfo é ~2.000 × sen 26° ≈ 870 N. O total, ~1.400 N, dividido pela mola de 14 N/mm, dá ~100 mm. O curso que sobra depois do sag é de 91 mm, então ele bate.
   - O modelo dá 92 mm no fim e 97 mm no pico, já no batente.
   - A conta mostra a lição: num garfo telescópico, **a própria força de frenagem comprime o garfo**, porque o garfo está inclinado. É o contrário de anti-mergulho.
   - Com a mola estimada de 14 N/mm, uma freada de 0,84 g usa o curso inteiro. Ou a mola real é mais dura, ou o garfo tem progressividade de ar e óleo, que o modelo não tem. É um bom número para conferir na moto (fato `garfo.rigidez`).
3. **A geometria decide o sinal; a mola decide o tamanho.** Mude a mola e a traseira sobe mais ou menos, mas o sentido continua o mesmo, enquanto o anti-agachamento não cruza 100 %. O amortecedor só muda como ela chega lá (pancada e oscilação), não onde ela para.

</details>
