# P63.4 · Câmbio no molde (26/12/2026)

Só verificação: nenhum dado publicado é previsto. Plano em `p63-migracao-pecas.md`; regra, perguntas e gabarito em `docs/margens.md` (P63).
Página nova: `#F5-TREM/cambio`. Antiga: `#F5-TREM/legada/cambio` (`lab/src/ui/f5cambio.ts`, sem mudança).

**Ordem do trabalho:** a coluna da esquerda foi escrita antes do código, a partir de `f5cambio.ts` e `cambio-viva.ts`; a da direita, no fim.

## O que a antiga tem, e onde está na nova

| Na antiga | Na nova |
|---|---|
| Fila de botões de marcha: 1ª, N, 2ª a 6ª; a troca passa por todas as do meio | Botões 1ª, N, 2ª a 6ª e o controle "Marcha" sob a cena, na ordem do tambor; a troca passa pelas do meio (menos no passo 8, que troca sozinho) |
| Rotação do motor, de 1500 a 9000 | Igual, no modo Mexer |
| "Girando (desmarque para parar a imagem)" | Botão Pausar, do molde: para o giro; uma marcha pedida com a imagem parada ainda se completa |
| Vista explodida, de 0 a 100 %; em tela em pé, tambor, garfos e pedal embaixo | "Quanto separar", 0 a 100 %, do molde. As peças saem em ordem, sem atravessar; o lugar final é o mesmo. Em tela em pé a cena inteira é vista de lado, girada |
| Nomes das peças, ligar e desligar | Caixa no modo Mexer, do molde |
| O que ver: câmbio inteiro, só os dois eixos, corte no par da 4ª, garras da 2ª de perto, pedal com tambor e garfos | "O que ver" (tudo, só os eixos, o caminho, garras da 2ª, pedal com tambor e garfos, estrela e trinco); o corte da 4ª virou caixa em Desmontar e está no passo 2 |
| Frase do momento da troca (cinco frases) e da marcha engatada | Mesmas frases, no modo Mexer |
| Cartões da marcha: par e dentes, voltas para 1, giro dos dois eixos, câmera lenta de 250 vezes | Cartões do modo Mexer, com os mesmos números, e "Os números de agora"; a câmera lenta tem três opções (100, 250, 600) |
| Cartões do corte da 4ª: a de cima gira com o eixo; a de baixo, solta ou presa | "Solta", "presa" e "parado" ao lado do nome da peça, na cena; no passo 2, só depois da resposta. Texto do passo 2 e riscos de tinta; os cartões saíram |
| Cartões das garras: três momentos, distância até a janela, quanto entrou | Sob a cena, com as garras à vista: quanto falta até a janela e quanto entrou, em mm; os três momentos estão no texto do passo 3 |
| Cartões do pedal: de que marcha para que marcha, ângulo do tambor, pedal para cima ou para baixo, quem desliza | Cartões do modo Mexer; ângulo do tambor e troca também sob a cena |
| Cartões de força e velocidade | Cartões do modo Mexer |
| Gráfico: força de giro e voltas da roda nas seis marchas, com a de agora em destaque | Mesmo gráfico, no modo Mexer e no passo 8, depois da resposta |
| Seis leituras: motor, primária, câmbio, corrente, total, velocidade | Mesmas seis, no modo Mexer e em "Os números de agora" |
| Legenda de doze cores | Quinze cores por escrito no modo Mexer; sob a cena, só as que aparecem |
| Quadro "o pino do garfo no sulco", em corte, que troca de garfo | Passo 6 (de baixo, com o pino à vista) e caixa de corte "O pino do garfo no sulco do tambor"; mostra sempre o garfo da 5ª, não troca |
| Quadro "a estrela e o rolete do trinco", sem o tambor | Passo 7 e "Estrela e trinco, de perto" em O que ver |
| Setas do caminho da força; no neutro, param no eixo de entrada | Uma fita amarela com ponta entra pelo eixo de cima, desce no par e sai pelo pinhão (passos 1 e 4, e no modo Mexer). O que as peças cobrem aparece mais fraco. As peças do caminho clareiam, sem perder a cor. No neutro não há fita |
| Peças do caminho em laranja | Fita amarela, a cor da força no molde; a peça guarda a cor dela, e as garras seguem vermelhas |
| Arcos com seta nas duas engrenagens do corte | Arcos finos escuros com ponta nas duas engrenagens do par (passos 1, 2 e 4, e no modo Mexer); no passo 8 os arcos são rosa e crescem com o giro. E riscos de tinta que começam alinhados e se separam, ou se alinham quando a garra prende |
| Setas da troca: pedal, tambor e garfo | As peças que empurram acendem em ordem: pedal, haste, eixo da troca, unha, tambor, garfo, engrenagem, em ciano; no passo 7, um ponto ciano mostra em que pino a unha encosta |
| Mola da garra que encurta (geometria em código) | Igual |
| Passeio de 6 passos, com os textos | Oito perguntas; os textos estão nos "Saiba mais" |
| Três perguntas do caderno; aviso do que é suposto | Embaixo, iguais |
| Tabela de 21 medidas com origem; nota das cores, da duração da troca e da versão das fotos | Embaixo, iguais (a nota da duração diz que o passeio tem ritmo próprio) |
| Três pranchas do catálogo | Embaixo, iguais |
| Links: trem de força; fichas p08.8, p09.1, p09.8, p10.10 | Embaixo, com as válvulas a mais |
| Paredes e rolamentos translúcidos | No modo Mexer, com o câmbio inteiro |
| Arrastar para girar, rolar para aproximar | Do molde, com duplo clique para centralizar |

## O que mudou de propósito, além das linhas acima

- **Onde está o câmbio:** a antiga mostra só as peças; a nova começa na moto inteira, translúcida, com o câmbio no lugar dele.
- **Os dentes de fora** ganharam um passo só deles (o 4), da 2ª para a 3ª; e a conta das voltas, também (o 8), com uma volta exata do eixo de entrada em 1ª e em 6ª.
- **"E se as garras gastarem?"** é novo, rotulado como ilustração: não há número nem fonte para o desgaste.
- **Cores:** o tambor era dourado e passou a cobre, porque o amarelo é da força; a unha era rosa e passou a cinza-azulado escuro, porque o rosa é da tinta. O pedal, a haste e o eixo da troca também são cinza-azulados, para o ciano ser só do empurrão do pé.
- **Vista explodida:** o lugar final é o mesmo; o caminho até ele é novo. Antes as peças iam em linha reta, umas por dentro das outras.
- **Saíram:** os cones das setas (no lugar deles, fita e arcos finos), os cartões do corte da 4ª e a seta que, no neutro, parava no eixo de entrada.

## Depois da primeira rodada (26/12/2026)

- **Sentido:** a fita da força e os arcos de giro (`lab/src/ui/cambio/sentido.ts`); os arcos do passo 8 crescem com o giro.
- **Uma cor, um papel:** amarelo, só a força do motor; ciano, só o empurrão do pé.
- **A tinta deixa ver a peça:** opção nova `deixa` em `estudio.ts`; sem ela, o programa da placa de vídeo é o de antes.
- **Estado na cena:** solta, presa e parado, ao lado do nome.
- **Passo 1:** começa numa marcha só, a 2ª, na moto; a força percorre o caminho ali e outra vez de perto, e só então vem a 3ª.
- **Passo 5:** visto do lado da estrela, com o trinco quase transparente e sem a moto em volta, cujos contornos riscavam as peças.
- **Menores:** "Garras" e "Janela" apontam para a garra e para o furo; o aço das engrenagens brilha menos.

## Supostos que aparecem na cena

Tamanhos, folgas, desenho dos sulcos e posição do câmbio na moto (como antes). Os milímetros da garra e da janela levam "suposto" ao lado. O amarelo e o ciano avançam devagar para se ver a ordem; não são medida. As setas, os arcos e os riscos são do desenho. No passo 3, a troca só começa no instante em que os riscos vão terminar alinhados; o câmbio não muda por isso. No passo 8, o motor para entre uma marcha e outra, só no desenho.

## Medidas de quem construiu (26/12/2026)

| Conferência | Resultado |
|---|---|
| Números iguais aos da antiga | `lab/test/cambio-novo.test.ts`: leituras, frase e cartões em 1500, 4000 e 9000 rpm, nas seis marchas e no neutro, contra os fatos e os dentes |
| Colisão | separar: nenhuma em 41 pontos do caminho, e a colisão forçada é acusada. As trocas, para cima e para baixo, já são conferidas em `cambio3d.test.ts`, com as mesmas peças e a mesma conta. **Fora da conta:** as travas e o anel de borracha ao sair do canal do próprio eixo (na moto, abrem e esticam) |
| Molde e comuns | freio traseiro (56 instantes) e trem de força (65), contra a versão publicada: diferença zero. Elétrica: 113 de 114 iguais; num deles, 321 pontos (0,0163 %) no serrilhado do texto de um gráfico, fora do 3D. A versão publicada, sem mudança, deu a mesma diferença numa de três capturas: é da captura |
| 390 px, quadros/s sem placa de vídeo | nova: média de 23,3 nos oito passos (o pior, 16,2, no passo do pedal); antiga: 18,8 nos seis (o pior, 10,0). Uma medição, depois da correção |

## Resultado (26/12/2026)

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas | **passou** nas duas rodadas: 15 de 15 em cada |
| Comparação às cegas, ao menos 5 de 6 | **falhou na 1ª rodada** (4 de 6) e **passou na 2ª**, com seis juízes novos (6 de 6, nas duas ordens) |
| Acabamento, no máximo 0,3 abaixo da elétrica | **passou**: 3,58 contra 3,25 na 1ª rodada; 3,83 contra 3,17 na 2ª |
| 390 px, ao menos metade dos quadros/s da antiga | **passou**, medido por quem construiu: 23,3 contra 18,8, sem placa de vídeo, uma medição |
| Colisão, números iguais, inventário | **passou**, por quem construiu e pelo teste próprio |

**Como foi julgado.** Nove juízes sem contexto por rodada, nenhum repetido. O mesmo comando e os mesmos intervalos nas duas páginas, com a legenda e a contagem de voltas escondidas nas duas. Os nomes da antiga que respondem ("solta no eixo", "que desliza") ficaram, porque são parte do desenho dela. Na 2ª rodada a nova também escreve "solta", "presa" e "parado" ao lado de alguns nomes, o que ajuda na Q2 e na Q3; na 1ª, sem isso, as respostas já tinham sido certas.

**O que a 1ª rodada criticou:** sem setas, não se via o sentido da força nem do giro; o amarelo era força do motor e empurrão do pé; a tinta apagava a cor da peça.

**Críticas que ficaram:** a força ainda clareia o material das peças acesas; no passo 5 o garfo quase some atrás do tambor; a câmera muda de lado entre os passos 4, 5 e 6; "5ª da saída" é a peça que engata a 2ª e a 3ª, e só o texto explica isso; unha, trinco e rolete se sobrepõem no passo 7; em 6ª, os dois arcos do passo 8 se cruzam.
