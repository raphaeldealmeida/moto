# P63.2 · Suspensão traseira no molde (26/12/2026)

Só verificação: nenhum dado publicado é previsto. Plano em `p63-migracao-pecas.md`; regra, perguntas e gabarito em `docs/margens.md` (P63).
Página nova: `#F5-SUSPT` (e `#F5-SUSPT/passeio`, a mesma, que já começa no passeio). Antiga: `#F5-SUSPT/legada` e `#F5-SUSPT/legada/passeio`.

## O que a antiga tem, e onde está na nova

| Na antiga | Na nova |
|---|---|
| "Quanto a roda sobe", de 0 a 120 mm | sob a cena, nos três modos, com marcos: roda solta, moto parada, fim do curso |
| Passar na lomba, com óleo e sem óleo | botões no modo Mexer; passos 7 e 8. **Diferença:** a linha embaixo da cena vira o tempo e pode ser arrastada |
| As duas curvas com a bolinha | sobre a cena, nos passos 7 e 8 e na lomba do Mexer; o trecho já percorrido fica forte. Em tela estreita o gráfico é mais baixo |
| Cartões da lomba (traseira, eixo da roda, roda no ar, com ou sem óleo, câmera lenta N vezes) | pé da cena |
| Chão e lomba amarela que passam embaixo | estrada com marcas e lomba. **Diferença:** a moto inteira se inclina em volta da roda da frente, na altura que a conta dá para a traseira; antes, as peças é que subiam |
| Cortar o amortecedor ao meio, por trás | Desmontar, passos 5 e 6. **A mais:** corte visto de lado, usado também na lomba |
| Vista explodida | "Separar", da suspensão inteira ou só do amortecedor. **Diferença:** cada peça sai na sua vez, por um caminho que não atravessa as outras; parafusos com porca, luvas, espaçador e guia da haste somem no lugar e reaparecem fora |
| Nomes das peças, ligar e desligar | igual, no modo Mexer |
| De onde olhar: lado, de trás, amortecedor | igual, e mais uma de lado, de perto |
| De onde olhar: pistão, aberta, por dentro, medidas, lomba | vêm com o passo, o corte, o separar, "O que ver" ou o botão da lomba |
| O que ver: tudo, sem a roda, só o amortecedor | igual, e mais "Quanto cada um anda, com as medidas" |
| Seis leituras | Mexer, e em "Os números de agora"; mesmos textos |
| Frase de cada fase; força da mola | modo Mexer e pé da cena; mesmos textos |
| Cartões da roda e do amortecedor | pé da cena |
| Setas "sobe", "desce", "encurta", "estica" | **de fora:** o movimento se vê; ficaram as medidas (barras) e, no passo do óleo, movimento e força |
| Setas da mola, que crescem com a força | passo 5 e corte por trás; 72 mm no máximo, eram 78 |
| Cor da mola pela força | do vermelho escuro ao laranja, também na seção do corte |
| Barras do quanto cada um andou, arco e raios tracejados | passos 1 e 3 e "O que ver"; **a mais:** os dois setores do giro, com a distância até o eixo |
| Bolhas que mostram o óleo passando | **diferença:** fios claros atravessam os furos, só enquanto há movimento |
| Óleo e gás nas câmaras | igual, nos dois cortes |
| Ficha da peça | clique na peça ou no nome. As que não estão no grafo (amortecedor, eixo da balança, guia da corrente, parafusos, quadro) mostram nome, função, valor de agora e ligação com a ficha do catálogo |
| Passeio de 6 passos | 8 perguntas; os textos antigos estão em "Saiba mais" |
| Aviso do interior suposto, lugar do amortecedor a uns 2 cm, E010 | pé da cena, modos Mexer e Desmontar, e embaixo da cena |
| Três perguntas do caderno; tabela de medidas com origem e nota das cores; três imagens; ligações | embaixo da cena |
| Grade do chão | **de fora:** no lugar dela, a bancada com um prato embaixo de cada roda |

## O que mudou de propósito, além das linhas acima

- **Bancada:** o prato da frente não se mexe e o de trás sobe com a roda. É apresentação: mostra que o quadro é a referência.
- **Moto translúcida:** a roda, a balança e o amortecedor do modelo do artista saem da cena, para não aparecerem duas vezes.
- **Molde:** peça que só existe no catálogo pode ter ficha (`soNoCatalogo`); a lista de procedimentos some quando não há nenhum; a página recebe a moto translúcida para movê-la.

## Supostos que aparecem na cena

Interior do amortecedor, força da mola, lugar do parafuso de baixo (uns 2 cm), forma do quadro. A velocidade da luz nos fios de óleo e o tamanho das setas dele são ilustrativos. Todos ditos na página.

## Medidas de quem construiu (26/12/2026)

| Conferência | Resultado |
|---|---|
| Números iguais aos da antiga | mesmas contas e mesmos textos; `lab/test/suspt-nova.test.ts` prende as seis leituras com a moto parada e a lomba em todos os pontos da tabela |
| Colisão | nenhuma em 5 posições do curso e em 25 pontos de cada separar; a colisão forçada é acusada |
| Elétrica, freio traseiro e freio dianteiro depois da mudança no molde | 228, 112 e 172 instantes. Diferença zero, menos num rótulo do gráfico da elétrica (266 pontos, 1 px), que o código anterior também produz ao repetir a captura |
| 390 px, quadros/s sem placa de vídeo, passeio sem o passo 4 | nova 14,1 (o pior, 8,3, no passo do óleo); antiga de 13 a 30 em cinco passos, e 0,2 no das medidas |

## Resultado (26/12/2026)

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas | **passou**: 5, 5 e 5. A menor certeza foi na Q4, o que faz o óleo (85 a 90 %) |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6 para a nova, nas duas ordens |
| Acabamento, no máximo 0,3 abaixo da elétrica | **passou**: 3,92 contra 3,00 |
| 390 px, ao menos metade dos quadros/s da antiga | **passou**, medido por quem construiu: 14,1 contra 17,9 sem placa de vídeo, fora o passo 4 da nova (não medido) e o passo 3 da antiga (0,2, não investigado) |
| Colisão, números iguais, inventário | **passou**, por quem construiu e pelo teste próprio |

**Limites do julgamento.** Os juízes recebem a mensagem do dono que pediu a migração; ela não diz qual versão é qual. A legenda da cena diz "força da mola", "movimento do tubo" e "força do óleo", o que ajuda na Q4. As imagens de acabamento mostram enquadramentos diferentes:
a suspensão de perto e a elétrica com a moto inteira, o que pesa contra a elétrica.

**Mudou depois do julgamento, sem novo julgamento:** no passo 3 os números passaram a dizer o que medem ("sobe", "encurta", "até o eixo").

**Críticas que ficaram:** os fios do óleo não mostram para que lado ele corre; na lomba o balanço da moto é pequeno e quem conta a história é o gráfico; muita informação junta no passo das medidas; a legenda cobre um pedaço da cena;
quadro cinza liso, com cara de plástico; pouca sombra de contato; granulado na balança; o nome "Balança" cai sobre o eixo; três quadros finais iguais no passo 4; a razão dos percursos (2,5) não é a das distâncias (2,3), e o desenho não explica.
