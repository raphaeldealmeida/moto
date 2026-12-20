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
- **D3 em 3D (E011), conferência contra Whipple:** o critério de pronto foi dito antes de rodar o primeiro benchmark: com pneus quase rígidos e a suspensão travada, os autovalores laterais têm de ser os do modelo linear de Whipple (E008, Meijaard et al. 2007). A margem numérica (10⁻³ relativo, com piso de 1/s) foi fixada **depois** de ver o resultado (3×10⁻⁴), olhando o erro esperado pela rigidez finita dos pneus. Não há dado publicado de weave ou wobble da NS200 para validar; a E011 só tem verificação, não validação.
- **Regra contra validação de fachada (F7, aprovada em 20/12/2026):**
  1. Antes de construir um modelo novo (N2), procuro um dado publicado (manuais, testes de revista, catálogo) que o modelo **prevê** sem tê-lo usado para ser montado.
  2. A regra de comparação e o dado são escritos aqui **antes** de rodar, e o dado nunca entra na calibração.
  3. Especificação usada para montar o modelo não valida nada.
  4. Sem dado assim, o experimento é rotulado **só verificação** na página, no caderno e na tabela de cobertura do plano.
- **Leva 1 da F7 (escrito antes de rodar, 20/12/2026):**
  - **E012 · elétrica (validação):**
    - O alternador é calibrado com dois dados de calibração: tensão em vazio (≥ 55 V a 4000 rpm, manual da carburada, outra variante) e corrente de carga (17,2 A a 4000 rpm em 14 V, nota de treinamento da FI USD).
    - O dado de validação é o manual dizer que a tensão de carga já é 14,4 ± 0,3 V a 1500 rpm, no teste com o farol ligado.
    - A previsão comparada é a rotação em que a carga começa (corrente disponível igual ao consumo, com farol e sem ventoinha).
    - **Passa** se toda a faixa RSS dessa rotação ficar abaixo de 1500 rpm. **Falha** se toda ela ficar acima. **Inconclusivo** se a faixa cruzar 1500 rpm.
    - Ressalva escrita antes: o dado de 1500 rpm e os 55 V são da carburada (estator de 0,8 Ω); a nota da FI dá 0,4 a 0,6 Ω.
  - **E014 · motor (validação):**
    - Um modelo do ciclo (diâmetro, curso, taxa 11:1; rendimento, enchimento e atrito tirados da literatura, não desta moto) prevê a potência máxima e o torque máximo.
    - Os valores comparados são os 24 CV a 9750 rpm e os 18,6 N·m a 8000 rpm da ficha BR, com a regra RSS das outras validações.
    - A curva de torque usada na E004 e na E005 não entra.
    - Expectativa escrita antes: uma conta de cabeça com o atrito de Heywood para motores de carro deu ~20 % abaixo do publicado. Espero que o modelo **falhe por baixo**, e não vou ajustar nada depois de ver o resultado.
  - **E013 · embreagem e E015 · corrente:** só verificação, porque não há dado publicado que o modelo preveja.
    - A E013 confere se a embreagem no limite de desgaste ainda transmite o torque do motor (margem > 1).
    - A E015 confere se a folga de 15 mm medida no cavalete continua positiva em todo o curso da suspensão.
- **Leva 2 da F7 (escrito antes de rodar, 20/12/2026): tudo só verificação.** Os manuais só trazem limites e condições de teste, nenhum número que um modelo preveja.
  - **E016 · freio traseiro:** desaceleração em que a roda traseira trava só com o pedal (física da E001 e da E003) e a força no pé que isso pede (cilindro mestre, pinça e alavanca do pedal supostos). Confere se a força fica na faixa que um pé aplica sem esforço extremo (100 a 400 N, literatura de ergonomia de freio).
  - **E017 · arrefecimento:** temperatura de equilíbrio parado em marcha lenta, a 30 °C de ar, sem a ventoinha. Compara com os limiares publicados: termostato (86 a 90 °C), ventoinha (98 °C) e alerta (115 °C). Responde se a ventoinha liga e se dá conta.
  - **E018 · lubrificação:** pressão do óleo a 110 °C em marcha lenta, partindo dos 60 a 100 kPa do manual a 50 °C (calibração), com a viscosidade do 20W-50 pela literatura. Compara com o limite suposto do interruptor de pressão baixa.
  - Expectativa escrita antes: a pressão quente deve cair para menos de um terço da fria, perto do limite do interruptor.
  - **E018, revisão da P07 (escrito antes de rodar, 20/12/2026; validação fraca):**
    - **Dado:** o manual de serviço da FI ABS de 2014 (PDF p. 140) diz que o interruptor dá continuidade com 0,9 a 1,1 bar e que o ícone pisca se a rotação passa de 3500 rpm, o líquido está entre 50 e 60 °C e a pressão fica abaixo de 0,9 bar por mais de 20 s. O Service Station Manual da carburada (p. 215) dá a mesma lógica com 1 bar e 55 a 65 °C.
    - **Leitura:** a Bajaj escolheu a janela para um motor saudável não piscar. Então, num motor saudável, a pressão a 3500 rpm e no topo da janela (60 °C) fica acima de 0,9 bar. Nenhum desses números entrou na calibração (60 a 100 kPa a 50 °C e 1300–1500 rpm).
    - **Previsão comparada:** a pressão do modelo a 60 °C e 3500 rpm.
    - **Passa** se toda a faixa RSS ficar acima de 90 kPa. **Falha** se toda ela ficar abaixo. **Inconclusivo** se cruzar 90 kPa. O Monte Carlo entra só como comparação (fração dos sorteios abaixo de 90 kPa).
    - **Suposição escrita antes:** a janela é da temperatura do líquido de arrefecimento, e o modelo usa a do óleo; tomo as duas como iguais (logo depois da partida o óleo costuma estar um pouco mais frio que o líquido, o que só aumentaria a pressão prevista).
    - **Por que é fraca:** o dado é um limite (uma desigualdade), não um valor medido, e a leitura "motor saudável não pisca" é inferência. A calibração é da carburada e o dado é da FI de 2014.
    - **Expectativa escrita antes:** pela conta de cabeça (o óleo a 60 °C tem ~75 % da viscosidade a 50 °C; 3500/1400 = 2,5), a base fica perto de 80 kPa × 0,75 × 2,5 ≈ 150 kPa, então deve passar, mas a ponta de baixo da faixa pode chegar perto de 90 kPa.
    - **Mudança de regra do alerta:** a E018 passa a acender o alerta só dentro da janela do painel (rotação, temperatura do líquido e pressão), com o interruptor em ~1 bar (documento), no lugar dos 30 kPa supostos. O alerta no quente em marcha lenta deixa de acender por estar fora da janela, não por mudança de pressão.
- **Leva 3 da F7 · E019 consumo na estrada (escrito antes de rodar, 20/12/2026, validação fraca):**
  - **Previsão:** km/l em velocidade constante, na moto testada (a configuração da E005).
    - Arrasto pelo CdA recalibrado na velocidade máxima, como na E005; rolamento pelo fato da E005.
    - Consumo específico do motor em cruzeiro tirado da literatura; velocidade de estrada suposta entre 70 e 90 km/h.
  - **Dado de validação:** 41,1 km/l na estrada (Autocar India, 2012, carburada).
  - **Regra:** passa se o publicado cair na faixa RSS.
  - **Por que é fraca:** o teste não diz a velocidade nem o método, e o consumo específico é de livro. Um "passa" aqui vale pouco.
  - **Expectativa escrita antes:** o modelo dá algo entre 35 e 50 km/l a 80 km/h.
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
| 20/12/2026 | E011 (D3 em 3D) | limite de pneu rígido contra Whipple; estática contra a E010; energia | Na primeira rodada, os autovalores em velocidade não bateram: a guinada ψ tinha sido tirada da linearização como se fosse cíclica, e não é (ẋ e ẏ estão nos eixos do mundo). Corrigido, o benchmark bate a 3×10⁻⁴ e a velocidade de weave a 5×10⁻⁵. Sem validação externa: não há medida publicada de weave ou wobble da NS200 |
| 20/12/2026 | E010/E011 (monoshock) | geometria de montagem direta, ponto da mola pela foto, olhal de baixo suposto | Erro meu, corrigido antes do commit: o ponto da foto entrou relativo ao eixo e o pivô em coordenadas do chão (amortecedor 30 cm abaixo). Com a correção, a progressividade vai de −27 % (b = 0,12 m) a +17 % (b = 0,27 m); base +14 % |
| 20/12/2026 | Monoshock (fontes locais) | os PDFs da pasta manuais/ revistos antes de baixar algo | A prancha 28 do catálogo confirma a montagem direta e põe o olhal de baixo a ~12 cm do pivô (antes, suposição de 22 cm): a suspensão passa de endurecer 14 % a amolecer 28 %, mas o curso do amortecedor (26 mm) e a mola (~460 N/mm) ficam implausíveis, e o conflito fica em aberto. Os "301,6–302,1 mm" eram o desgaste da corrente, não o amortecedor. Curso traseiro: 120 mm em três fontes da Bajaj |
| 20/12/2026 | Regra de entrada de sistemas (F7) | dois níveis (N1 manutenção sem física; N2 modelo com pergunta escolhida pelo dono entre opções) e regra contra validação de fachada | Aprovada pelo dono. Levas pela ordem do dado publicado: 1) elétrica, embreagem, motor e corrente, com dados localizados nos manuais; 2) freio traseiro, arrefecimento e lubrificação; 3) alimentação |
| 20/12/2026 | F7 leva 1 (regras escritas antes, commit 17f9c7c) | E012 e E014 com dado publicado; E013 e E015 só verificação | E012: base de 1310 rpm, faixa RSS de 1009 a 1523 rpm, **inconclusivo** pela regra (o Monte Carlo fica todo abaixo de 1500). E014: **passa pela regra**, mas fraco: base 19 % abaixo, faixa de ±33 % e publicado acima do percentil 95 do Monte Carlo; a expectativa escrita antes (falhar por baixo) acertou a direção. E013: margem de 0,60 no limite com as suposições. E015: a geometria da E010 estica a corrente 16 mm; só fecha com o pinhão na linha eixo–pivô, o que inverte a E010 |
| 20/12/2026 | F7 leva 2 (regras escritas antes, commit 4a8ad10; só verificação) | freio traseiro, arrefecimento e lubrificação | E016: trava a 0,35 g com 147 N no pé (78 a 232 N), plausível. E017: equilíbrio sem ventoinha de 89,8 °C (86 a 128 °C); a ventoinha liga em 29 % dos sorteios e dá conta com folga. E018: 11 kPa a 110 °C (14 % da fria; a expectativa acertou); em 100 % dos sorteios abaixo do interruptor suposto, o que contradiz a moto real: o interruptor deve fechar mais baixo |
| 20/12/2026 | F7 leva 3 · E019 (regra escrita antes, commit 6648b97; validação fraca) | consumo na estrada contra os 41,1 km/l da Autocar | Base de 31,7 km/l a 80 km/h; faixa RSS de 23,1 a 42,0: **passa pela regra**, mas na ponta e acima do percentil 95 do Monte Carlo. A expectativa escrita antes (35 a 50 km/l) errou por baixo. Antes do primeiro commit, corrigido um erro de conversão de unidade no consumo específico (era 3,8 × 10⁻⁷ kg/J, o certo é 1,056 × 10⁻⁷) |
