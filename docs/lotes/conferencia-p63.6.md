# P63.6 · Arrefecimento no molde (26/12/2026)

Só verificação: nenhum dado publicado é previsto. Plano em `p63-migracao-pecas.md`; regra, perguntas e gabarito em `docs/margens.md` (P63).
Página nova: `#F5-ARREF` (e `#F5-ARREF/dentro`). Antiga: `#F5-ARREF/legada` e `#F5-ARREF/legada/dentro` (`lab/src/ui/f5arref.ts`, sem mudança).

**Ordem do trabalho:** a coluna da esquerda foi escrita antes do código, a partir de `f5arref.ts`, `arref-viva.ts` e `arrefecimento.ts`; a da direita, no fim.

## O que a antiga tem, e onde está na nova

### Página geral (`F5-ARREF`)

| Na antiga | Na nova |
|---|---|
| Tempo parado em marcha lenta, de 0 a 60 min, desde o motor frio; passa sozinho, 1 minuto por segundo | Mexer: "Moto parada em" escolhe o dia, e aparece o controle do tempo, de 0 a 60 min; 1 min por segundo, e dez vezes mais devagar com a ventoinha ligada |
| Calor de marcha lenta, de 0,5 a 2 vezes o da E017 | Mexer: "Calor da marcha lenta", com um dia escolhido |
| Ligar a ventoinha à mão (só a animação; a conta segue a E017) | Mexer: "Ligar a ventoinha à mão"; frase, leitura e cartão avisam que a conta não muda |
| Vista explodida, 0 a 100 % | barra da cena: "Quanto separar" |
| Nomes das peças, ligar e desligar | Mexer: "Nomes das peças" |
| De onde olhar: lado direito, radiador pela frente, termostato de perto, bomba de perto, de cima | "De onde olhar": de lado, lado direito por trás, radiador pela frente, por cima. Termostato e bomba de perto estão em "O que ver" |
| O que ver: tudo; só o caminho do líquido; radiador, tampa, ventoinha e reservatório; termostato, sensor e derivação | "O que ver": o conjunto; só o caminho do líquido; bomba; termostato; radiador e ventoinha; tampa e reservatório. Sensor e derivação, no conjunto |
| Oito leituras: tempo, temperatura (com alerta), termostato em %, ventoinha (ECU ou à mão), calor que entra, sai pelo radiador, sai pelo motor, equilíbrio sem ventoinha | Mexer e "Os números de agora", juntas com as da outra tela, 12 ao todo; o alerta continua |
| Quatro frases do momento: frio, aberto, ventoinha ligada, ventoinha à mão | Mexer, a frase no alto do painel |
| Ficha de cada peça, com o valor de agora | clique na peça ou no nome |
| Procedimentos do manual: retirar o radiador e a ventoinha; retirar o termostato | Desmontar, os dois |
| Peças simples (L1), com o sensor de temperatura, que só aparece aqui | **saíram**: ficam as peças detalhadas. O sensor simples ficou, no lugar dele, com ficha |
| Cilindro, carcaça, roda dianteira e garfo translúcidos em volta; grade no chão | moto translúcida nos passos que começam de longe; motor translúcido com pistão, biela e virabrequim que giram; roda dianteira nos passos 6 e 7. Sem carcaça, garfo e grade |
| Bolinhas que correm nas mangueiras, vermelhas e azuis | pontas chatas viradas para quem olha, com a cor do líquido e borda clara |
| Cor das mangueiras pela temperatura; pás que aceleram e desaceleram; válvula com o curso três vezes maior | cor no líquido, dentro da mangueira; as pás aceleram e desaceleram; a válvula anda o curso de verdade, sem exagero |
| Três perguntas do caderno (E017), aviso do que é suposto, ligação com a E017 | embaixo da página |
| Quatro imagens: fluxograma do manual, pranchas 15, 3 e 13 | embaixo da página, com as outras quatro (oito ao todo) |
| Botão para a página de dentro | não precisa: é uma página só; `F5-ARREF/dentro` abre no passo 2 |
| Arrastar, aproximar, clicar; duplo clique centraliza | igual |

### Por dentro (`F5-ARREF/dentro`)

| Na antiga | Na nova |
|---|---|
| Temperatura do líquido, de 30 a 115 °C | controle sob a cena, nos três modos |
| Botões: esquentar o motor; dia muito quente, 42 °C; dia ameno, 30 °C; tampa de pressão | marcos Frio, Abrindo, Quente e Quente demais; os dias, em "Moto parada em"; a tampa, em "O que ver" e no passo 8 |
| Tempo parado no dia escolhido, de 0 a 60 min; devagar enquanto a ventoinha trabalha | Mexer; e passo 7, com o tempo da ventoinha esticado |
| Vista explodida; ver o líquido (mangueiras transparentes); nomes das peças | "Quanto separar", as marcas "Ver o líquido" e "Nomes das peças" |
| O que olhar: conjunto, bomba, termostato cortado ao meio, radiador e ventoinha, tampa e reservatório | "O que ver" |
| Peças dos GLB: radiador, ventoinha, tampa, reservatório, termostato, bomba, mangueiras, tubo em T | todas; formas sem mudança |
| Mola do termostato que encolhe (geometria em código); válvula que anda o que o modelo manda, sem exagero | igual, em verde; na face do corte, a câmara da cera (ilustração) |
| Corte do termostato, com a face hachurada | passos 4 e 5, "O que ver" e corte em Desmontar |
| Rotor que gira (110 vezes mais devagar que a marcha lenta), com a seta laranja do sentido | passo 2, com a tampa quase apagada; a seta agora é escura |
| Ventoinha que liga em 98 °C e desliga em 92 °C | igual; passo 7 |
| Líquido colorido em cada trecho, com pontas que andam; azul frio, vermelho quente, cinza parado; esquenta ao longo da camisa do motor | igual, com o tubo inteiro colorido; e, nos passos 1 a 3, um clarão que percorre a volta antes de tudo correr |
| Caminhos dentro da bomba (três), da câmara do termostato (três) e do núcleo do radiador (cinco) | todos, nos passos 2, 4, 5, 6 e 7 |
| Setas de ar pelo núcleo, com a ventoinha ligada | passos 6 e 7, brancas; com a moto andando, é o vento que as empurra; com ela parada, só aparecem quando a ventoinha gira |
| Líquido que passa pela tampa e vai ao reservatório | passo 8, ida e volta, com o nível do reservatório |
| Cartões: temperatura; termostato e quanto a válvula andou; bomba; ventoinha; tampa de pressão | Mexer; a temperatura também fica sobre a cena |
| Gráfico dos dois dias, com as linhas de ligar e desligar, as faixas da ventoinha e o instante da cena | passo 7, depois da resposta, e Mexer; no "e se?", ganha a curva sem ventoinha |
| Quatro frases do momento; seis leituras, com a divisão suposta entre radiador e derivação | juntas com as da outra tela: quatro frases mais a da ventoinha à mão, e 12 leituras; a divisão segue dita suposta |
| Nomes: 29, com o segundo prato, o pino, o arco, o anel, a cápsula de cera | na cena; saiu o do arco. Os que respondiam ("Líquido entra pelo centro") viraram desenho |
| Passeio de 6 passos, com os textos | 8 perguntas; os textos estão em "Saiba mais" e em "O que tem dentro" |
| Três perguntas para tentar antes; aviso do que é suposto | embaixo da página |
| Tabela de 18 medidas com origem; nota das cores; sensor e fios que não aparecem | embaixo da página, as 18; o sensor agora aparece, os fios não |
| Quatro fotos e pranchas: JL601200, ventoinha 99rpm, pranchas 14 e 12 da UG2 | embaixo da página |
| Fichas do radiador, termostato, bomba e ventoinha | embaixo da página |
| Motor em blocos transparentes | peças do motor de `valv-motor.glb`, translúcidas |

## O que mudou de propósito

- **Motor frio em dois passos** (3 e 4): por onde o líquido passa é uma coisa, o que fecha a outra passagem é outra.
- **A tampa de pressão** ganhou um passo só dela (8), e o vento com a moto andando também (6): antes entravam no fim do último passo.
- **Uma cor, um papel:** vermelho, roxo e azul, só o líquido quente, morno e frio; cinza, só o parado; branco, só o ar; amarelo, só a cera; verde, só a mola. Por isso a mola deixou de ser vermelha, as pás e a tampa da bomba deixaram de ser azuis, e o tubo em T, roxo. A régua da cor agora vai de 40 a 97 °C (era de 30 a 100), para o frio ser azul e o quente ser vermelho.
- **O que sai do radiador** é desenhado azul; na antiga, roxo. É suposto nas duas: a conta tem uma temperatura só.
- **Vista explodida:** mesmo lugar final; o caminho agora é na ordem da oficina, e a mangueira quente sobe por trás do radiador antes de sair.
- **Procedimentos:** o termostato e a tampa dele saem pelo eixo em que estão montados, não na vertical, para não atravessar o cabeçote; o motor aparece parado.

- **Moto andando e moto parada** (6 e 7, refeitos depois da primeira rodada): a mesma câmera nos dois, com roda, radiador e ventoinha; estrada com traços, que passa ou fica parada; tinta rosa no pneu e numa pá. O ar do passo 7 nasce na ventoinha. As pontas do líquido, o motor e a derivação não aparecem nesses dois passos; o "Saiba mais" do 7 diz que, abaixo de 97 °C, um pouco volta pela derivação.
- **Corte do termostato:** menos pontas, nenhuma na folga entre a válvula e o anel.

## Supostos que aparecem na cena

Como antes: tamanho do radiador, caminho das mangueiras, canais dentro do motor e da câmara do termostato, função do segundo prato, velocidade do líquido e da ventoinha, 42 °C no dia muito quente. Novos, todos ditos na página: a forma da câmara da cera (o quanto ela cresce é o curso da válvula) e a temperatura em que ela acende, de 78 a 87 °C, antes de a válvula andar; o nível do reservatório, que segue a temperatura; o giro da roda e das pás, a estrada, a tinta rosa no pneu e na pá; o clarão que percorre a volta.

## Medidas de quem construiu (26/12/2026)

| Conferência | Resultado |
|---|---|
| Números iguais aos da antiga | `lab/test/arref-nova.test.ts`: os dois dias, com e sem ventoinha, com três valores do calor da marcha lenta |
| Colisão | separar: nenhuma em 41 pontos do caminho, com a válvula fechada (30 °C) e aberta (97 °C), e a colisão forçada é acusada. **Fora da conta:** a mangueira e a braçadeira de borracha no próprio bico, e o encaixe da tampa de pressão no começo da saída |
| Duração do estado que responde | ao menos metade do passo, conferida no teste |
| Molde e comuns | nenhum arquivo do molde mudou; o `estilo.css` só ganhou três linhas, com classes que só esta página usa. Por isso as outras páginas não foram recomparadas com `igual.mjs` |
| Tela cheia | `tela-cheia.mjs` certa nos cinco tamanhos, no claro; no escuro, só vista em imagem |
| 390 px, quadros/s sem placa de vídeo | nova: média de 20,5 nos oito passos (o pior, 13,3, na tampa); antiga por dentro: 20,6 nos seis (o pior, 6,6); antiga geral: 30,1, ou seja, a nova fica em 68 % dela. Outra medição, minutos antes, com quase o mesmo código: 16,7, 18,1 e 30,2 (55 %) |

## Resultado (26/12/2026)

| Critério | 1ª rodada | 2ª rodada |
|---|---|---|
| Três juízes acertam as cinco perguntas | falhou: 14 de 15 | **falhou: 14 de 15** |
| Comparação às cegas, ao menos 5 de 6 | passou: 6 de 6 | passou: 6 de 6 |
| Acabamento, no máximo 0,3 abaixo da elétrica | passou: 4,17 contra 3,08 | passou: 4,00 contra 3,17 |
| 390 px, ao menos metade dos quadros/s | passou | passou, medido por quem construiu: 20,5 contra 20,6 (por dentro) e 30,1 (geral), sem placa de vídeo; outra medição deu 16,7 contra 30,2 |
| Colisão, números iguais, inventário | passou | passou |

**O que falhou.** A quinta pergunta, sobre a ventoinha. Na 1ª rodada, um juiz não soube dizer se ela só gira com a moto parada. Entraram a estrada que passa ou fica parada, a pá marcada, a mesma câmera nos dois passos e menos setas. Na 2ª, com nove juízes novos, um respondeu que ela gira com o líquido muito quente e para que serve, sem dizer "moto parada": meia resposta, que a regra escrita antes conta como erro. Ele separou o vento do passo 6 da ventoinha do passo 7, e o gabarito talvez peça mais do que a máquina faz (quem liga a ventoinha é a temperatura), mas o gabarito não foi mudado depois de ver o resultado. Pela regra, depois de uma correção, a página é publicada como principal com a falha registrada.

**Linha de base.** Três juízes sobre a página antiga: nenhum soube dizer quando a ventoinha gira, e nenhum viu como a cera empurra a válvula.

**Como foi julgado.** Nove juízes sem contexto por rodada, nenhum repetido. Legenda, textos, estado e nomes que respondem escondidos nas duas páginas; a temperatura fica.

**Críticas que ficaram:** a entrada do líquido no centro do rotor não se vê bem; o corte do termostato tem peças demais juntas, e a dilatação da cera se lê mais pela seta que pelo volume; no passo 5 aberto, as setas para o radiador parecem ambíguas; no passo 7, algumas setas de ar passam sobre a mangueira e o miolo; no passo 8 não se vê a tampa abrindo; o motor translúcido fica leitoso, sem sombra de contato.

## P67: a moto parada no desenho (01/01/2027)

O passo 7 mudou: a moto vem andando, um sinal de trânsito fecha, ela freia e para na faixa; o vento some, o líquido esquenta e a ventoinha liga. A conta, a câmera e os outros passos não mudaram. A chegada, o sinal e a faixa são ilustração, dito na página. Três juízes novos, sem contexto, com as tiras dos passos 6 e 7 sem textos nem nomes (fica o termômetro), responderam a Q5: **três de três** citam a moto parada e o líquido quente, e que ela puxa ar pelo radiador.
