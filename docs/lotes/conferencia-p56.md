# P56 · Alternador por dentro refeito no padrão da partida (25/12/2026)

> As seções até "Custo" são da **primeira** versão nova, já substituída. A que está no ar é a segunda, no fim deste arquivo.

Só verificação. A regra, as perguntas e o gabarito foram escritos antes (`docs/margens.md`, P56). As duas versões estão no ar, para o dono escolher:
`#F5-ELET/dentro` (atual) e `#F5-ELET/dentro-nova` (nova). A forma das peças, os GLB e as contas não mudaram.

## O que a nova tem

Palco de estúdio; linha do tempo arrastável com marcos (`lab/src/pecas/elet-viva2.ts`, função pura de `t`); passeio em seis perguntas, com o texto
longo da atual em "Saiba mais"; o alternador se fecha até a folga entre ímã e bobina; uma bobina de perto, com seta que cresce, some e inverte;
medidor de tensão com a rotação subindo; barras de alternador, consumo e bateria; dois "e se falhar?" (o regulador não limita; o alternador para
de mandar corrente), só com números da conta da E012; troca de passo contínua, agora em módulo comum (`lab/src/ui/deslize.ts`), usado também pela partida.

## Resultado

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas só pelas tiras | **passou**: 5, 5 e 5 (na atual: 4, 4 e 3; ninguém via a tensão) |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6 preferem a nova, nas duas ordens |
| 390 px sem erro e ao menos metade dos quadros/s | **passou**: 390 px, 22,7 contra 18,4; 1280 px, 13,6 contra 15 |
| Teste de colisão | **passou**, também com o alternador abrindo e fechando |

A Q1 foi a menos segura: os juízes acertaram que as partes não se encostam com 65 a 75 % de certeza, porque o nome "Folga" e a legenda da faixa
amarela foram escondidos deles. Na página os dois aparecem.
O teste de colisão ignora a tampa abaixo de 20 % de abertura, quando ela tocaria a capa dos fios; na tela ela já sumiu abaixo de 60 %.

## Mudado depois do julgamento (sem novo julgamento)

- **Passo 5**, a crítica dos seis juízes da comparação (painéis demais, diodos minúsculos): tensão grande em cima, diodos maiores, ondas menores. A barra
  da saída diz "14,4" como a linha, e "alternador solto" virou "alternador sozinho".
- **Passo 6:** a nota explica o verde-claro (a sobra).
- **Tablet:** o gráfico cobria a peça em palcos de 560 a 760 px; agora fica ao lado.

## Defeito achado na partida, que já estava no ar

Se o palco tivesse largura zero por um instante ao abrir, a conta da câmera dava infinito, o desenho ficava em branco e a animação parava com um
erro no passo do corte. Reproduzido na versão publicada antes desta mudança e corrigido em `f5partida.ts` (e, por garantia, na página nova).

## Críticas que ficaram

- Vermelho é cor de fio e também "corrente da bateria"; laranja é cobre num passo e sentido da corrente noutro.
- O passo 4 tem muitos números, setas e curvas ao mesmo tempo. No passo 1 as setas são miúdas.
- No celular, o esquema dos diodos e as ondas do passo 5 continuam pequenos, e as notas dos gráficos somem.
- No "e se" do passo 5, a saída usa a tensão em vazio da conta; com carga seria menor.
- Continuam supostos, e escritos assim na tela: os 12 ímãs, a ligação das bobinas, a corrente máxima bem na troca do ímã, como o regulador limita a
  tensão, e o consumo da ventoinha e da central.

## Como foi conferido, e limites

- Trocas de passo: fotografadas a 25, 50 e 75 % do caminho, com o relógio da página seis vezes mais lento, nas duas páginas. Na nova, nada salta.
- Testes: 719 de 719 rodando sozinhos. Numa rodada junto com três navegadores, 2 falharam; não guardei quais, e a causa provável (tempo esgotado)
  não foi confirmada. Navegação (179), assuntos (731), tema e Python (16) sem problema.
- A linha de base foi filmada antes do ajuste do passo 6 (`margens.md`) e não pegou a marcha lenta: parte da vantagem na Q5 vem disso. Na comparação
  às cegas, as duas versões foram filmadas com o ajuste.
- Quem julga são modelos de linguagem, não pessoas. Quadros por segundo medidos por software, sem placa de vídeo.

## Custo (do início ao fim dos testes, cerca de 51 minutos)

| Quem | Modelo | Turnos | Minutos | Gravado no cache | Lido do cache | Saída |
|---|---|---|---|---|---|---|
| Sessão principal | Opus 5.6 | 33 | 49 | 233.785 | 7.032.493 | 37.563 |
| Construtor | Opus 5.6 | 20 | 33 | 711.958 | 3.817.977 | 96.670 |
| Sondagem | Sonnet 5.6 | 1 | menos de 1 | 30.346 | 0 | 399 |
| 3 juízes da linha de base | 2 Opus, 1 Sonnet | 9 | menos de 1 | 120.253 | 213.302 | 7.057 |
| 3 juízes de entendimento da nova | 2 Opus, 1 Sonnet | 9 | menos de 1 | 130.048 | 197.876 | 6.831 |
| 6 juízes da comparação | 4 Opus, 2 Sonnet | 18 | menos de 1 | 322.398 | 394.374 | 10.341 |
| **Total** | | 90 | **51** | **1.548.788** | **11.656.022** | **158.861** |

O laudo, o commit e a resposta final não estão na conta.

# Segunda versão (25/12/2026): dentro da moto

Só verificação. O dono não gostou da primeira ("dispostos em um quadro ou uma mesa"; eletricidade "grosseira") e aprovou esboços
(`esbocos-alternador/esbocos.html`). A regra foi escrita antes (`docs/margens.md`). Substitui a primeira em `#F5-ELET/dentro-nova`; a original não mudou.

## O que mudou

Seis cenas dentro da moto translúcida; fios no lugar deles (`lab/src/pecas/elet-moto.ts`), que acendem por inteiro, com um clarão que mostra o sentido
(`lab/src/ui/fio-aceso.ts`); três cores, uma para cada coisa; etiquetas presas às peças; gráficos fechados em "Ver em gráfico", abaixo da cena.
A casca é uma versão leve da de terceiros (`ref/casca_fantasma.py`: de 9 para 4,4 MB). Peças, GLB e contas não mudaram.

## Resultado

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas | 1ª rodada **não passou** (4, 4 e 4: ninguém viu o regulador pôr a corrente num sentido só); corrigido; 2ª rodada, juízes novos, **passou** (5, 5 e 5) |
| Comparação às cegas com a original, ao menos 5 de 6 | **não passou: 2 de 6** (0 de 3 com a nova primeiro, 2 de 3 com ela depois) |
| 390 px sem erro e ao menos metade dos quadros/s | **passou**: 20,1 contra 19,2 no passo 1; 18,0 contra 30,2 no 4; 22,9 contra 30,1 no 6 |
| Colisão, também dos fios no lugar da moto | **passou** (`lab/test/elet-moto.test.ts`) |

A correção foi: etiqueta "volta / vai" na bobina, num dos três fios e na saída do regulador, e cauda no clarão. A comparação só foi feita depois dela.
A regra permitia uma correção; por isso não houve outra rodada.

**Por que os quatro preferiram a original:** ela explica mais o regulador (diodos, três ondas virando uma) e o sentido da corrente (setas), que são
os elementos que o dono pediu para tirar da cena. Os mesmos juízes apontam nela "excesso de informação técnica". A favor da nova: o close da bobina, o lugar
das peças na moto e a leitura da bateria.

## Mudado depois do julgamento (sem novo julgamento)

Cena 4: uma etiqueta "volta / vai" para cada um dos três fios, porque vários juízes acharam a cena igual à 1; ordem dos fios igual à das etiquetas.

## Limites

- O regulador continua uma caixa fechada na cena: os diodos estão só em "Ver em gráfico".
- As tiras não mostram o começo da cena 1 (a corrente saindo do alternador até acender o farol): a filmagem começa depois.
- Mais lenta que a original no computador sem placa de vídeo: 7 a 13 quadros/s contra 15 a 25, a 1280 px. Com placa de vídeo, não medido.
- O lugar das peças é o do modelo L1, aproximado, e o caminho dos fios é do desenho. O desenho exagera a diferença entre bobina acesa e apagada
  (corrente elevada à quarta); a página diz isso.
- Dois Opus e um Sonnet em cada grupo de três; são modelos de linguagem, não pessoas.

## Custo da segunda versão

Da implementação ao julgamento: cerca de 28 minutos de trabalho em Opus 5.6, com 12 juízes; 679 mil tokens gravados no cache, 5,8 milhões lidos e
105 mil gerados. Não inclui os esboços nem este laudo.

# Escolha do dono e diodos na cena 5 (25/12/2026)

O dono escolheu a nova, com os diodos na cena 5. Ela ficou sozinha em `#F5-ELET/dentro`; a original (P46) e a rota `dentro-nova` saíram e estão no git
(última versão com as duas: commit `e243f3c`). Só verificação.

**O que mudou.** A cena 5 começa dentro do regulador: a caixa fica translúcida e mostra seis diodos em 3D, dois por fio; acende o que conduz, com o caminho
dele, e fica escuro o que barra. Depois a câmera se afasta e a rotação sobe de 2.000 a 6.000 voltas, com a tensão sem e com regulador. A bateria some
enquanto se olha dentro, porque taparia a vista. Também em "O que ver", "Dentro do regulador". Código: `FIOS_DENTRO`, `DIODOS` e `conduz` em `elet-moto.ts`.

| Critério (escrito antes, `docs/margens.md`) | Resultado |
|---|---|
| Três juízes novos acertam as cinco perguntas | **passou**: 5, 5 e 5 |
| Cena 5 contra a da original, às cegas, ao menos 5 de 6 | **passou: 5 de 6** (2 de 3 com a nova primeiro, 3 de 3 com ela depois) |
| 390 px sem erro e ao menos metade dos quadros/s, no passo 5 | **passou**: 30,0 contra 30,1 (a 1280 px, 19,2 contra 30,1) |
| Nada se atravessa fora das emendas; o que sai por uns diodos volta pelos outros | **passou** (`lab/test/elet-moto.test.ts`) |

**Uma rodada de comparação foi descartada.** A sondagem mostrou que os agentes `Explore` recebiam a última mensagem do dono ("Fica a nova, com diodos na cena 5"),
que entrega a preferência. Deu também 5 de 6, mas não conta. A que vale rodou em processos separados (`claude -p`, pasta fora do projeto), e a sondagem deles não viu
nada. Os três do entendimento foram `Explore`: a frase não responde a nenhuma pergunta, mas cita os diodos.

**O que os juízes ainda criticam.** Quase todos dizem que a vantagem vem da tensão e que, só no "vai e volta vira um sentido", as setas coloridas da original
eram mais claras: na nova tudo é laranja, os fios se cruzam e o sentido depende do clarão e das etiquetas. O papel da ligação com o metal só está no "Saiba mais".

**Suposto.** Que são seis diodos (o comum para três fios) e o arranjo deles na caixa: nenhum manual mostra o regulador por dentro. Está dito na legenda, no
"Saiba mais" e na tabela de medidas. Como ele limita a tensão continua não publicado e não é desenhado.

**Mudado depois do julgamento, sem novo julgamento:** o texto do alto da página e a tabela de medidas.
