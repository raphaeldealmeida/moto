# P63.5 · Válvulas no molde (26/12/2026)

Só verificação: nenhum dado publicado é previsto. Plano em `p63-migracao-pecas.md`; regra, perguntas e gabarito em `docs/margens.md` (P63).
Página nova: `#F5-TREM/valvulas`. Antiga: `#F5-TREM/legada/valvulas` (`lab/src/ui/f5valv.ts`, sem mudança).

**Ordem do trabalho:** a coluna da esquerda foi escrita antes do código, a partir de `f5valv.ts` e `valv-viva.ts`; a da direita, no fim.

## O que a antiga tem, e onde está na nova

| Na antiga | Na nova |
|---|---|
| Momento do ciclo, de 0° a 720°, com o ângulo e o nome do tempo (e "fim do escape", "fim da admissão"… nas viradas) | linha "Ciclo do motor", de 0° a 720°, com pausa; o nome do tempo na barra da cena e no visor |
| "Motor girando", 100 vezes mais devagar | o motor gira sozinho; "Câmera lenta" escolhe quantas vezes mais devagar |
| Rotação do motor, de 1000 rpm até a rotação limite; começa na marcha lenta | "Rotação do motor", em Mexer; mesma faixa e mesmo começo |
| Botões da válvula de escape: fechada, abrindo, toda aberta, fechando | os mesmos quatro, sob a linha do tempo, quando se vê o ressalto |
| Botões da folga: motor frio, quente com folga certa, quente sem folga, folga grande demais | Frio; Quente; Quente, sem folga; Folga demais: sob a linha, na vista da folga |
| Dentes que a corrente pulou, de 0 a 3 | "Dentes que a corrente pulou", em Mexer |
| Botões "Pistão no alto, conferir as marcas" e "Girar o motor até o fim do escape" (para quando a válvula bate no pistão) | "Pistão no alto" e "Girar o motor", na vista das marcas; e o "E se a corrente pular 3 dentes?" do passo 8 |
| Vista explodida, de 0 a 100 %; sem corrente, guias, tensor, tampa, cilindro e pistão, e com o cabeçote translúcido | "Quanto separar". Mesmo lugar final; o caminho é novo, na ordem da oficina. O motor para em 360° enquanto está separado |
| Nomes das peças, ligar e desligar | "Nomes das peças", em Mexer |
| O que ver: conjunto, desmontado, ressalto e válvula de escape de perto, os quatro tempos em corte, a folga ampliada, marcas da roda e tensor | "O que ver", com cinco entradas; o desmontado virou o "Quanto separar" |
| Corte no plano das válvulas da frente, com a face hachurada | igual, com o cilindro em pé na tela; em Desmontar, dois cortes |
| Cabeçote, tampa, cilindro e torres translúcidos no conjunto | igual, com a moto em volta no passo 1 |
| Três lentes: a válvula e a sede; a folga; as marcas da roda | duas: o espaço entre parafuso e haste (100 vezes) e a válvula com a sede. A das marcas saiu: a roda aparece maior na cena |
| Linha "haste fria", para comparar com a haste quente | saiu: a haste estica à vista, muda de cor e o passo mostra a fria e a quente em seguida |
| Folga desenhada 60 vezes maior; haste quente 3,1 mm mais comprida (ilustração) | igual, com o aviso na legenda |
| Cartões do conjunto: voltas do virabrequim e do comando, dentes das duas rodas | cartões de Mexer |
| Cartões do ressalto: válvula fechada, abrindo, aberta, fechando, quantos mm longe da sede; quem move agora (ressalto ou mola) | cartões de Mexer |
| Cartões das marcas: marcas no lugar ou fora por tantos dentes; válvula e pistão encostaram ou não | cartões de Mexer |
| Frases do momento: conjunto, vista explodida, ressalto, quatro tempos (oito), folga (quatro), marcas (cinco) | frase de Mexer; as mesmas contas |
| Gráfico: quanto cada válvula abre ao longo do ciclo, com os quatro tempos e a linha de agora | em Mexer, embaixo dos cartões |
| Quatro quadrinhos da folga, lado a lado | em Mexer, na vista da folga |
| Sete leituras: rotação do motor e do comando, tempo do ciclo, válvulas de admissão e de escape, pistão, quantas vezes cada válvula abre por segundo | em Mexer, embaixo do gráfico |
| Setas de ar e gases que andam, azuis e laranja; gás que vaza com a válvula sem folga | iguais, mais grossas no passo 5 |
| Setas de força vermelhas no rolete e no parafuso; verde na mola e no tensor | a força do motor virou uma fita amarela, do ressalto à válvula; na mola, a peça acende e tem seta verde. A seta do tensor saiu: a haste dele é verde |
| Setas laranja do sentido do giro; seta roxa de para onde o pistão vai, com as linhas "mais alto" e "mais baixo" | arcos finos escuros nas duas rodas e no comando; seta escura no pistão. As linhas "mais alto" e "mais baixo" saíram: no corte o cilindro inteiro aparece |
| Contorno dos dois ressaltos por cima das peças; faísca e brilho da queima (ilustração) | os ressaltos têm a cor do par de válvulas; faísca e brilho iguais, com "ilustração" na legenda |
| Trecho rosa da corrente (três elos), para seguir com os olhos | igual, com o nome "tinta, para seguir o giro" |
| Traço azul no alto do cabeçote; letra T e dois riscos da roda | o traço é escuro, porque o azul é da admissão; T e riscos em rosa, com o aviso de que na moto são gravados |
| Molas que encurtam (geometria em código); haste que estica | iguais |
| Pistão e válvula vermelhos quando encostam | iguais |
| Passeio de 6 passos, com os textos | 8 perguntas; o texto longo está nos "Saiba mais" |
| Três perguntas do caderno; aviso do que é suposto e de que versão são os números | embaixo da página |
| Tabela de 26 medidas com origem; nota das cores | embaixo da página |
| Links: trem de força; fichas p05.1, p05.8 e p05.9; como conferir a folga (`MAN/motor/como`) | embaixo da página; a ficha de cada peça abre com um clique |
| Arrastar para girar, rolar para aproximar | igual |

## O que mudou de propósito

- **A metade do giro** ganhou um passo só dela (o 2): riscos de tinta que partem alinhados e arcos que crescem com o giro.
- **Abrir e fechar** são dois passos (3 e 4): quem empurra é uma coisa, quem devolve é outra.
- **Uma cor, um papel:** amarelo, só a força do motor; rosa, só a tinta; vermelho, só a haste quente e o que encosta.
- **A folga de verdade** (passo 6) aparece numa lente 100 vezes maior, sem exagero nas peças; a de 60 vezes, exagerada, só no passo 7.
- **Vista explodida:** a roda sobe por cima da parede do cabeçote antes de sair; as travas saem com a mola apertada, cada metade para o lado dela (na antiga as duas trocavam de lado); as válvulas saem por baixo, uma de cada lado por vez.
- **Comuns:** `ui/cambio/sentido.ts` foi para `ui/sentido.ts`; o lugar do motor na moto saiu da embreagem para `ui/cambio-no-lugar.ts`; no molde, `margem.dir` e o terceiro número de `up`.

## Supostos que aparecem na cena

Quanto a válvula abre (6,5 mm) e a posição e a inclinação do motor na moto, como antes; a origem de cada medida está na tabela da página. Os ângulos, a altura dos ressaltos e a folga são do manual da versão a carburador, e a página diz isso. A haste quente 3,1 mm mais comprida é ilustração, dita na legenda. A ponta do parafuso é redonda só na lente. O aperto da mola ao separar (9 mm) é do desenho, para as travas saírem. O amarelo avança devagar para se ver a ordem; não é medida.

## Medidas de quem construiu (26/12/2026)

| Conferência | Resultado |
|---|---|
| Números iguais aos da antiga | `lab/test/valvulas-nova.test.ts`: leituras, frases e cartões em 1000, 4000 e 9000 rpm e dez ângulos, contra as mesmas contas de `valv-viva.ts`; a corrente fora do dente, com 0 a 3 dentes |
| Colisão | separar: nenhuma em 41 pontos do caminho, com a mola apertada e solta, e a colisão forçada é acusada. **Fora da conta:** o que some ao separar (corrente, guias, tensor, tampa, cilindro, pistão). O movimento do ciclo já é conferido em `valv3d.test.ts`, com as mesmas peças e a mesma conta |
| Duração do estado que responde | ao menos metade do passo, nos passos 3 a 7, conferida no teste |
| Molde e comuns | câmbio (68 instantes), trem de força (65) e freio traseiro (56), antes e depois: diferença zero. Elétrica: 113 de 114 iguais; num deles, 321 pontos (0,0163 %), a mesma oscilação do texto do gráfico já anotada em P63.4. Depois disso, o molde só ganhou `margem` no objeto de depuração |
| Tela cheia | `tela-cheia.mjs` certa a 1440, 1024 e 390, clara e escura; ele passou a descontar a faixa reservada à lente (`margem.dir`) |
| 390 px, quadros/s sem placa de vídeo | nova: média de 14,5 nos oito passos (o pior, 10,7, nos quatro tempos); antiga: 10,9 nos seis (o pior, 5,5). Uma medição, com a cena à vista nas duas |

## Resultado (26/12/2026)

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas | **passou** na primeira rodada: 15 de 15 |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6, nas duas ordens |
| Acabamento, no máximo 0,3 abaixo da elétrica | **passou**: 3,75 contra 3,08 |
| 390 px, ao menos metade dos quadros/s da antiga | **passou**, medido por quem construiu: 14,5 contra 10,9, sem placa de vídeo, uma medição com janelas de tempo diferentes nas duas |
| Colisão, números iguais, inventário | **passou**, por quem construiu e pelo teste próprio |

**Como foi julgado.** Nove juízes sem contexto. Legenda, contagem de voltas, nome do tempo e legenda da lente escondidos nas duas páginas. Na antiga, os casos da folga só mudam por botão, e a filmagem saía parada; a tira dela foi refeita com os quatro casos clicados, para mostrar o melhor que ela tem. A imagem de acabamento da nova mostra só o motor; a da elétrica, a moto inteira.

**Mudou depois do julgamento, e não foi julgado de novo:** os seis da comparação acharam a lente da folga (passo 6) abstrata. Ela ganhou "parafuso" e "haste" escritos dentro.

**Onde a antiga foi elogiada:** a linha "haste fria", que mostra quanto a haste cresceu; as marcas "mais alto" e "mais baixo" do pistão; a vista ampliada da sede ao abrir.

**Críticas que ficaram:** o amarelo da força achata o metal do virabrequim; bloco e pistão translúcidos quase somem no fundo; no passo 7, a volta ao motor frio entre um caso e outro confunde; no passo 5, a subida da compressão caiu entre dois quadros da tira, e a abertura das válvulas é pequena; no passo 8, a letra T e os riscos são miúdos e só o texto diz para que servem.
