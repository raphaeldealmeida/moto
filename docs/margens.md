# Margens de aceitação

Fixadas na F0, em 19/12/2026, **antes de qualquer resultado**. Os números ficam em código ([`lab/src/margens.ts`](../lab/src/margens.ts)), e os testes usam esse arquivo; esta página explica cada um. Mudar uma margem exige uma linha no histórico abaixo, com o motivo. Afrouxar uma margem para um resultado passar não é motivo.

| Frente | Margem | Onde é conferida |
|---|---|---|
| Python × TypeScript, modelos ativos | diferença relativa ≤ 10⁻⁶ (absoluta ≤ 10⁻⁹ perto de zero) | `lab/test/*.test.ts`, contra `dados/casos/*.json` |
| Referência Python não mudou sem querer | o arquivo de casos versionado é idêntico ao gerado | CI: `ref/gerar_casos.py` e `git diff --exit-code` |
| Verificação à mão | simulação e conta do caderno com a mesma ordem de grandeza (razão até ≈ 3,2) | caderno de cada experimento |
| Geometria L1 | erro de reprojeção ≤ 2% do comprimento da peça | F5, por peça: `lab/src/pecas/reprojecao.ts`, `lab/test/reprojecao.test.ts`, marcas em `dados/fotos.json`, página F5 · Foto |
| D2, benchmark de Whipple | matrizes, autovalores e velocidades de weave e capsize com diferença relativa ≤ 10⁻⁹ dos publicados (obtido: ~10⁻¹⁴) | `lab/test/fisica.test.ts`, E008 |
| Validação de desempenho | o valor publicado cai dentro da faixa de sensibilidade do modelo: cada fato usado vai às pontas da sua faixa, um de cada vez, e os desvios para cima e para baixo se juntam pela raiz da soma dos quadrados; dado de calibração não conta e é recalibrado a cada variação | `lab/src/sensibilidade.ts`, `lab/test/sensibilidade.test.ts`, página Sensibilidade. Situação em 20/12/2026: E003 **passou** (30,11 m dentro de 26,1 a 32,3 m); E005, na moto do teste, **passou** (9,83 s dentro de 9,57 a 13,67 s). Antes da configuração do teste a E005 falhava por 0,05 s |
| Comportamento lateral da NS200 | só qualitativa: modos presentes e faixa de velocidade plausível | E008 |

## Por que estes números

- **10⁻⁶ entre Python e TypeScript:** os dois fazem as mesmas contas em ponto flutuante de 64 bits; diferenças acima disso indicam fórmula diferente, não arredondamento. Quando houver integração numérica, a margem pode precisar de outra justificativa, que será escrita aqui antes.
- **Ordem de grandeza na conta à mão:** a conta à mão simplifica de propósito. Ela serve para pegar erro de unidade, de sinal ou de fator 10, não para conferir a terceira casa.
- **Caso bem condicionado:** um caso só entra na comparação Python × TypeScript se mudar a entrada em 10⁻¹² muda a saída em menos de 10⁻⁸. O ABS decide por limiares: perto de um limiar, o ruído de arredondamento troca o número de ciclos e a distância muda 0,3 %. A margem de 10⁻⁶ continua a mesma; o gerador de casos (`ref/casos_novos.py`, `bem_condicionado`) descarta os casos caóticos e escolhe outra força.
- **Configuração do teste (20/12/2026):** calibração e validação rodam o modelo com os fatos da moto que foi testada, não da Dominar BR. Os testes de 0 a 100 e de velocidade máxima são da Pulsar 200NS carburada indiana (145 kg, 18,3 N·m, coroa 39/14). Regra decidida ao achar o descompasso de variante, antes de rodar a validação de novo; já se sabia, pela sensibilidade, que 13 kg a menos encurtam ~0,5 s. O piloto continua o da base (80 kg), porque o do teste é desconhecido.
- **Monte Carlo (escrito antes de rodar, 20/12/2026):** cada fato que entra na sensibilidade vira uma distribuição triangular com mínimo e máximo nas pontas da faixa e moda no valor de base; fatos inteiros (número de pistões, dentes) são arredondados depois do sorteio. Todos os fatos são sorteados juntos e independentes. Gerador com semente fixa (mulberry32, semente 2026), para o resultado ser reproduzível. N = 2000 nos modelos rápidos e 300 nos que simulam no tempo. Lê-se o intervalo de 90 % (percentis 5 e 95). A regra de validação **continua sendo a faixa RSS**; o intervalo do Monte Carlo aparece ao lado só como comparação, e não muda veredito nenhum.
- **Erro de reprojeção (escrito antes de rodar a comparação, 20/12/2026):**
  - **Foto:** a única foto de lado da variante BR, a página "Localização das peças" do manual do proprietário (`manuais/img/om-br/localizacao-pecas.jpg`, 1063 × 675 px, lado direito, fundo branco).
  - **Marcas:**
    - Os contornos dos dois pneus e a borda do disco dianteiro são tirados por programa: um raio a cada 3°, a borda onde o cinza cruza o limiar contra o fundo branco. O arco de cima do pneu traseiro fica de fora, porque o para-lama o cobre.
    - Ponto de contorno a mais de 1,5 px da elipse ajustada livremente sai da conta; são pontos que encostam em raio, letreiro ou linha de chamada.
    - Os outros pontos são marcados à mão, cada um com a sua incerteza σ em pixels: 0,5 px nos contornos, 1,5 px no eixo do garfo, 3 px no pivô, 4 px na tampa da embreagem e 6 px no centro da pinça.
    - Duas marcas dependem de uma suposição escrita junto delas: que a porca grande na chapa do quadro é o pivô da balança, e que o emblema redondo fica no centro da tampa da embreagem, sobre o eixo de entrada.
  - **Câmera:** perspectiva fraca, ou seja, ortográfica com escala. Tem 6 parâmetros: escala, três ângulos e duas translações, ajustados por mínimos quadrados com peso 1/σ.
    - Para avaliar uma peça, a câmera é ajustada com todas as marcas **menos as dela** (deixa uma peça fora). Assim, nenhuma peça calibra a câmera que a julga.
    - A perspectiva fraca se justifica pela própria foto: o pneu dianteiro sai só ~1 % maior do que a razão dos raios prevê, então a câmera está longe.
    - O esterço é suposto zero.
  - **Erro da peça:** a raiz da média dos quadrados das distâncias na foto entre a marca e a peça projetada, convertida em metros pela escala, dividida pelo comprimento característico da peça. O comprimento é a maior extensão da peça no plano lateral do modelo: o diâmetro, no pneu e no disco.
  - **Veredito:**
    - **passa** se o erro for ≤ 2 %;
    - **a foto não resolve** se passar de 2 % mas ficar dentro de 2σ da marca, em metros;
    - **falha** nos outros casos.
  - **O que pode mudar:** fato não é mexido para passar. Um fato que a foto mostra diretamente, como o lado do disco, pode ser corrigido, e a rodada anterior fica registrada.
  - **O que eu já sabia antes de escrever:** ao marcar os pontos, vi que o disco fica do lado direito, o contrário do fato `freio.d.lado`, e que a pinça fica atrás do garfo, um pouco acima do eixo, perto do ângulo estimado.
  - **Revista depois da rodada 1** (veja o histórico): a câmera passa a sair só das **âncoras**, os pneus e o disco, que têm medida oficial. As âncoras mostram o erro do próprio ajuste e provam que a foto serve, mas não são validadas por ela. Peça calibrada na foto (`calibra` na marca) não é julgada por ela. As demais seguem o veredito acima. Os vereditos com a regra revista não são cegos.
- **Monte Carlo com distribuições pela fonte (F6, escrito antes de rodar, 20/12/2026):**
  - A forma da distribuição sai do **método** do fato, não do gosto:
    - `documento`, `norma` e `calculo` continuam **triangulares** (moda no valor de base, pontas na faixa). O documento dá um valor, e a faixa é a tolerância em volta dele.
    - `literatura` e `foto-calibrada` viram **normal em duas metades**, com moda no valor de base. Cada ponta da faixa fica a 2σ do valor (σ de baixo e σ de cima podem diferir), e a curva é cortada nas pontas. Uma medida publicada ou uma marcação na foto tem um valor central e um erro, e a faixa é lida como o intervalo de ~95 %.
    - `suposicao` vira **uniforme** na faixa. Quem supôs não sabe dizer qual valor da faixa é mais provável, então dar moda ao valor de base seria inventar informação.
  - Um fato pode trocar isso pelo campo `distribuicao` (`triangular`, `normal` ou `uniforme`), com o motivo na nota.
  - Semente, N e leitura (intervalo de 90 %) são os do Monte Carlo triangular, que segue calculado ao lado, para comparação. A regra de validação continua sendo a faixa RSS.
  - **O que se espera antes de rodar:** com 22 suposições virando uniformes, os intervalos devem **alargar** nos experimentos que dependem delas (E005, E008, E009) e quase não mudar nos que dependem de documento (E004).
- **E005, segundo dado de validação (escrito antes de rodar, 20/12/2026):** o 0 a 60 km/h da Autocar India (4,11 s, Pulsar 200NS carburada de 2012; o mesmo teste dos 11,28 s de 0 a 100) passa pela mesma regra: a configuração do teste, o CdA recalibrado a cada variação e a faixa RSS do tempo de 0 a 60. É dado só de validação; nada é ajustado com ele. Antes de rodar, eu esperava que o modelo ficasse **lento** também no 0 a 60, como no 0 a 100. Os dois tempos da Autocar são mais lentos que os da Motorbeam, então o 0 a 60 deve ficar mais perto do modelo.
- **E005, Monte Carlo do 0 a 60 (escrito antes de rodar, 20/12/2026):** usa os mesmos sorteios pela fonte do 0 a 100 (semente 2026, 300 sorteios) e serve só de comparação; o veredito continua o da faixa RSS. A expectativa, escrita antes: com a base em 4,18 s, os 4,11 s publicados ficam **dentro** do intervalo de 90 %, perto da mediana. O 0 a 100 fica abaixo do percentil 5 por causa da parte de cima da curva, que não entra no 0 a 60.
- **Raiz da soma dos quadrados na validação:** as incertezas dos fatos vêm de fontes diferentes (fotos, literatura, manuais de outras versões), então tratá-las como independentes é o mais honesto antes de ter um Monte Carlo. A soma direta (pior caso) aparece ao lado, só para referência: com ela quase tudo "passaria".
- **10⁻⁹ no benchmark:** o artigo publica os autovalores com muitos algarismos significativos, e várias implementações independentes os reproduzem bem abaixo disso.

## Histórico

| Data | Margem | Mudança | Motivo |
|---|---|---|---|
| 19/12/2026 | todas | criação | F0 |
| 19/12/2026 | Python × TypeScript | nenhuma; registro | Os modelos com integração no tempo e decisões discretas (arrancada com trocas, roda, ABS) também ficaram dentro de 10⁻⁶ (na prática, iguais a 10⁻¹²). Uma margem mais folgada para eles chegou a ser escrita e foi retirada, por não ser necessária |
| 19/12/2026 | Validação de desempenho | definição da "faixa de sensibilidade" (um fator por vez, RSS) | A regra existia só em palavras; virou código e teste antes de olhar o veredito de cada experimento. A E005 continua falhando com ela |
| 20/12/2026 | Python × TypeScript | casos caóticos do ABS fora da comparação; margem inalterada | Com o pneu novo, o caso "ABS 250 N molhado" passou a divergir 0,1 %. Mudar a velocidade em 10⁻¹² trocava 108 por 113 ciclos. A margem não foi afrouxada; o caso foi trocado pelo primeiro bem condicionado (200 N) |
| 20/12/2026 | Monte Carlo | regra escrita antes de rodar (triangular, semente 2026, N = 2000/300, intervalo de 90 %, só comparação) | Primeira rodada: E003 com o publicado dentro do intervalo; E005 com o publicado abaixo do percentil 5 (9,83 s contra 10,72 s) |
| 20/12/2026 | Validação de desempenho | calibração e validação na moto testada (configuração do teste) | Os testes eram da carburada de 145 kg e o modelo rodava a BR de 158 kg. Com a moto certa: CdA 0,565, 0 a 100 de 11,25 s, e a E005 passa pela regra (9,83 s dentro de 9,57 a 13,67 s); no Monte Carlo o 9,83 s segue abaixo do percentil 5 (10,48 s) |
| 20/12/2026 | Geometria L1 (reprojeção) | regra escrita antes de rodar: câmera ajustada com todas as marcas menos as da peça julgada | Rodada 1: quase tudo falhou. O pivô da balança, 10 cm fora, entrava na câmera que julgava as outras peças e contaminava todas, inclusive os pneus de medida oficial |
| 20/12/2026 | Geometria L1 (reprojeção) | regra revista **depois da rodada 1**: a câmera sai só das âncoras (pneus e disco, de medida oficial); as âncoras mostram o erro do ajuste; peça calibrada na foto não é julgada por ela; margem de 2 % inalterada | Contaminação pela peça errada. Os vereditos com a regra revista não são cegos. Resultado: as âncoras fecham (0,6 %, 1,4 %, 1,6 %); a pinça a foto não resolve; o garfo (2,8 %) e a tampa da embreagem (0,5 mm além de 2σ) falham; o pivô foi calibrado na foto (15 cm mais para trás) e o disco passou para o lado direito pela oclusão |
| 20/12/2026 | Monte Carlo | distribuições pela fonte (suposição uniforme, literatura e foto normal em duas metades, documento triangular); a triangular segue como comparação | Os intervalos de 90 % alargaram de 1,03× (E006) a 1,47× (E005). A previsão escrita antes errou na E004, que alargou 1,25× porque a biela e a curva de torque são suposições. E005: 10,12 a 14,00 s, e o 9,83 s publicado segue abaixo do percentil 5. E003: 25,9 a 31,8 m, com o publicado (30,11 m) dentro |
| 20/12/2026 | Validação de desempenho (E005, 2º dado) | regra escrita antes: o 0 a 60 da Autocar (4,11 s) pela mesma faixa RSS, na moto do teste | Passou: base 4,18 s, faixa 3,49 a 5,14 s. A previsão escrita antes ("o modelo fica lento também no 0 a 60") errou: no 0 a 60 o modelo fica no ponto, e a folga do 0 a 100 vem da parte de cima da curva (aerodinâmica e marchas altas) |
| 20/12/2026 | E010 (D3 plano) | sem dado publicado de agachamento; só verificações físicas (equilíbrio, energia, transferência de carga, sinal × anti-agachamento) | Agachamento traseiro na largada: base −9,4 mm (sobe), faixa RSS de −23,5 a +9,7 mm. O sinal depende da altura do pinhão, que é estimada |
| 20/12/2026 | Monte Carlo (E005, 0 a 60) | mesmos 300 sorteios pela fonte do 0 a 100; só comparação | Intervalo de 90 %: 3,70 a 5,37 s, mediana 4,40 s. Os 4,11 s publicados ficam dentro, no percentil 27. A expectativa escrita antes acertou o "dentro" e errou o "perto da mediana": a mediana fica 0,22 s acima da base, porque as suposições sorteadas em uniforme empurram para o lado lento |
| 20/12/2026 | Fatos conferidos na moto | o dono olhou a própria moto, sem desmontar: coroa de 40 dentes e garfo invertido de 33 mm | A coroa sai das variações (faixa fechada em 40). A E010 mal muda: faixa RSS igual a 0,1 mm, Monte Carlo de −19,9 a +8,5 mm (antes −18,8 a +9,1). O garfo já estava em 33 mm; agora tem confiança alta |
