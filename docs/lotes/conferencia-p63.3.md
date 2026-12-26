# P63.3 · Trem de força e embreagem no molde (26/12/2026)

Só verificação: nenhum dado publicado é previsto. Plano em `p63-migracao-pecas.md`; regra, perguntas e gabarito em `docs/margens.md` (P63).
Página nova: `#F5-TREM` (e `#F5-TREM/embreagem`, a mesma, que começa na segunda pergunta). Antiga: `#F5-TREM/legada` e `#F5-TREM/legada/embreagem`.
`#F5-TREM/cambio` e `#F5-TREM/valvulas` são os módulos 4 e 5 e continuam nas páginas de antes.

**Ordem do trabalho:** esta lista foi escrita depois do código, e não antes, como o plano pede. Foi conferida contra `lab/src/ui/f5trem.ts`.

## O que a antiga tem, e onde está na nova

| Na antiga | Na nova |
|---|---|
| Manete da embreagem, de 0 a 1 | sob a cena, nos três modos, com marcos: solta, onde ela pega, toda puxada |
| Cortar um quarto da embreagem | Desmontar e passos 6 e 7. **A mais:** embreagem cortada ao meio, com o motor parado (passos 3 e 4) |
| Rotação do motor, de 1500 a 10500 rpm; marcha, de neutro a 6ª; câmera lenta de 20, 100 ou 500 vezes | modo Mexer, com as mesmas faixas |
| Vista explodida | "Separar", da embreagem ou do trem de força. **Diferença:** cada peça sai na sua vez, por um caminho que não atravessa as outras |
| Mostrar a carcaça e o cilindro | modo Mexer. **Diferença:** o cilindro translúcido aparece sempre, e a carcaça só quando ligada, porque cobria as peças |
| Nomes das peças, ligar e desligar | igual, no modo Mexer; em tela estreita ficam os principais |
| De onde olhar: corrente, embreagem, pistão e biela, câmbio, corrente com pinhão e coroa | igual, e mais "De lado, a moto inteira" e "De cima" |
| O que ver: tudo, só a embreagem, só o motor, a transmissão, a roda, o caminho do torque | igual; no caminho, o amarelo anda pelas peças |
| Cartões do lado do motor e do lado do câmbio | Mexer, em "Os números de agora" e no painel da cena, com barras |
| Frase da situação, aperto e folga | modo Mexer; mesmos textos |
| Seis leituras, e as variantes de manete puxada e de neutro | Mexer, e em "Os números de agora"; mesmas contas |
| Quatro legendas sob a cena | legenda de cores da cena e nota do modo Mexer |
| Valor de agora por peça | na ficha da peça |
| Setas de força, quando aperta e quando solta | **diferença:** a força tinge a peça por onde passa, na ordem em que chega; ficaram duas setas pequenas no passo 3 |
| Marcas rosa na cesta e no cubo | **diferença:** tinta que segue a forma da peça, na cesta inteira, no cubo, na placa e no eixo do câmbio; **a mais:** no pinhão e no pneu. São repintadas, escondidas, no começo do passo, para começarem alinhadas |
| Par engatado em destaque | passo 1 e "Só o caminho do torque" |
| Platô e cubo detalhados (GLB) | os mesmos arquivos |
| Passeio de 6 passos da embreagem | perguntas 2 a 7; os textos antigos estão em "Saiba mais" |
| Procedimentos: folga da corrente (6 passos) e troca da embreagem (4 passos) | modo Desmontar |
| Ficha da peça; duplo clique centraliza; arrastar e aproximar | igual |
| Tabela de medidas da embreagem com origem; nota da embreagem deslizante | embaixo da cena |
| Quatro pranchas do catálogo de peças; três perguntas do caderno; o aviso do que é estimado | embaixo da cena |
| Links para o câmbio e as válvulas | embaixo da cena. **A mais:** E004, E013 e E015 |
| Grade do chão | **de fora:** no lugar dela, chão com sombra |

## O que mudou de propósito, além das linhas acima

- **Peças do motor, do câmbio, da roda e da balança:** eram formas simples; agora são os GLB já usados nas páginas das válvulas, do câmbio e da suspensão traseira. O câmbio fica 1,5 mm mais para dentro, para a ponta do eixo caber na embreagem.
- **Coroa, pinhão e corrente:** forma simples nova, com os mesmos dentes, raios e número de elos. A corrente anda elo por elo.
- **Giro desenhado:** o fato da relação primária é arredondado (3,272), e os dentes dão 72 ÷ 22. Para os dois lados andarem juntos na tela, o giro usa os dentes; os números mostrados usam o fato, como antes.
- **Moto translúcida:** a roda e a balança do modelo do artista saem da cena, para não aparecerem duas vezes.

## Supostos que aparecem na cena

Posição do motor e do câmbio, inclinação do cilindro e lado da corrente (estimados, como antes). A folga dos discos é desenhada 6 vezes maior, e o desgaste, 2,5 vezes. No passo 7, quanto a embreagem gasta escorrega é ilustração. O amarelo e o vermelho não são medida. Todos ditos na página.

## Medidas de quem construiu (26/12/2026)

| Conferência | Resultado |
|---|---|
| Números iguais aos da antiga | mesmas funções; `lab/test/embreagem-nova.test.ts` confere as leituras em 1500, 3000, 8000 e 10500 rpm, em 1ª, 3ª e 6ª, e a embreagem em seis posições da manete |
| Colisão | embreagem: nenhuma em três posições da manete, com três ângulos entre os dois lados, e em 24 pontos do separar; a colisão forçada é acusada. Trem de força: 20 pontos do separar, sem par novo além dos que já se tocam montados. **Fora da conta:** a faixa do disco de fora contra a mola anti-trepidação (uma parede sem espessura que já vem do desenho antigo), a mola comprimida e, no trem, o cilindro e a balança |
| 390 px, quadros/s sem placa de vídeo, passo a passo | nova: média de 10,9 nos oito passos (o pior, 6,5, no passo da manete); antiga: 10,3 nos seis passos (o pior, 8,2). Uma medição; numa segunda, com outros testes rodando, 5,4 contra 6,8. Depois da rodada de correção: 9,3 (o pior, 6,0) contra 10,0 |
| Teste inteiro do site | 830 de 830; navegação 207 e assuntos 726 conferências, sem problema; tema sem erro |

## O que ficou por resolver

- No molde, em 390 px e tela cheia, o botão "Recolher" passa 11 px da borda nas páginas de oito passos: também nos módulos 1 e 2. O molde não foi mudado aqui.

## Rodada de correção (26/12/2026)

Os juízes preferiram a nova em 6 de 6, mas um dos três não respondeu à Q4 (manete puxada, moto parada). Mudou:

- **Passo 5:** embreagem perto e roda traseira ao fundo, com a balança quase transparente. As marcas giram alinhadas, a manete é puxada, e o cubo, a corrente e a roda param por mais da metade do passo, enquanto a cesta segue. A câmera lenta é de 60 vezes, para a roda se mexer à vista; o câmbio leva 0,8 s da tela para parar (ilustrativo).
- **Passo 6:** começa com o cubo parado, e a manete só é solta no instante em que as marcas vão se alinhar ao prender. O escorregão previsto sai da mesma conta que move o cubo (`escorregao`, com teste).
- **Passo 7:** discos novos e presos, com as molas amarelas; depois eles afinam e o amarelo enfraquece; só então escorregam, em vermelho. Não há folga desenhada entre os discos gastos, porque as molas a fecham.
- **Visor:** "Puxando a manete" e "Soltando a manete"; a alavanca anda o dobro; as barras têm caixa própria.

## Resultado (26/12/2026)

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas | **falhou na 1ª rodada** (14 de 15: um juiz não soube dizer se o lado do câmbio para) e **passou na 2ª**, com três juízes novos (15 de 15; na Q4, certeza de 90 a 92 %) |
| Linha de base: três juízes na página antiga | Q1 a Q3 respondidas; um não respondeu à Q4 nem à Q5, e os outros dois acertaram o sentido da Q5 pela metade (não souberam que lado arrasta o outro). Dizem que a manete não aparece |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6 para a nova, nas duas ordens, sobre a versão da 1ª rodada |
| Acabamento, no máximo 0,3 abaixo da elétrica | **passou**: 3,58 contra 3,08, sobre a versão da 1ª rodada |
| 390 px, ao menos metade dos quadros/s da antiga | **passou**, medido por quem construiu: 9,3 contra 10,0, sem placa de vídeo |
| Colisão, números iguais, inventário | **passou**, por quem construiu e pelo teste próprio; o inventário foi escrito depois do código, fora da ordem do plano |

**Como foi julgado.** A legenda de cores foi escondida nas duas rodadas, porque diz "gira com o motor" e "gira com o câmbio", a resposta da Q1. O aviso da manete ("solta", "puxada") ficou visível: é estado do controle, e a antiga não o mostra. Os juízes recebem a mensagem do dono que pediu a migração; ela não diz qual versão é qual.

**Da 1ª para a 2ª rodada:** no passo 5 as marcas começam alinhadas, a roda traseira aparece ao fundo e para junto com o cubo; o passo 6 termina com as marcas juntas; o passo 7 mostra primeiro os discos novos; o aviso da manete diz o sentido; as marcas viraram tinta na superfície da peça. A comparação e o acabamento não foram repetidos.

**Achado, não consertado:** o fato da redução primária é 3,272 e os dentes desenhados dão 72 ÷ 22 = 3,273. O giro desenhado usa os dentes; os números usam o fato.

**Críticas que ficaram:** o vermelho com a manete solta, no passo do desgaste, ainda pede explicação (ela está no texto, que os juízes não leem); o amarelo tem papéis demais (força, caminho, manete); as marcas somem ao passar pelo corte; "Eixo de entrada" num passo e "Eixo do câmbio" noutro; coroa e balança lisas; no passo 5 a embreagem ficou menor.
