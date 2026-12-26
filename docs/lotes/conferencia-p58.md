# P58 · Uma página só para a elétrica (25/12/2026)

Só verificação: nenhum dado publicado é previsto. Regra, perguntas e gabarito foram escritos antes (`docs/margens.md`, P58). A página nova está em
`#F5-ELET`. Ela foi medida e julgada em `#F5-ELET/nova`, ao lado das três; veja "Escolha do dono", no fim.

## Resultado

| Critério | Resultado |
|---|---|
| 1. Nada se perdeu | **passou**: 38 de 38 conferências (`tests/eletrica-unica.mjs`). "E se", duplo clique, procedimentos e horas da bateria, acionados à parte |
| 2. Três juízes sem contexto acertam as onze perguntas | 1ª rodada **não passou** (10, 10 e 10); 2ª rodada, juízes novos, **passou** (11, 11 e 11). Veja abaixo |
| 3. Mesmos números | **passou**: 16 situações iguais às da elétrica no lugar, lidas na tela; as do alternador, em `elet-balanco.test.ts` |
| 4. Colisão | **passou** (`elet-unica.test.ts`), com as peças que a página esconde; o teste acusa uma colisão forçada |
| 5. Sem salto | **passou**: sete trocas de passo, capítulo e modo fotografadas no caminho; rotor contínuo por teste |
| 6. Disposição | **passou**: 1440 × 900 e 1280 × 720 sem rolar; na tela cheia, a até 2 % do centro nos 12 passos, em 1440, 1280, 1024 e 390 px |
| 7. Desempenho | **passou em parte**: os 12 passos sim, o modo Mexer não. Veja abaixo |
| 8. Telas | **passou**: 1920, 1440, 1280, 1024, 700 e 390 px, cada tamanho num dos temas ou nos dois; teclado; sem erro no console |
| 9. Estética | quem decide é o dono |

**Juízes.** Na 1ª rodada os três erraram a mesma pergunta, a da tensão: a tira do passo 11 acabava aos 13 s, e a rotação só sobe depois dos 12 s, numa
volta de 22 s. Era a filmagem, e não a página. A regra dizia 2 s entre quadros; na 2ª rodada esse passo usou 3,7 s. Também mudou a cor da gaiola das travas, que era
verde e se confundia com o verde-água do giro. São dois Opus e um Sonnet em cada rodada, em processos separados, sem ver o projeto. São modelos, não pessoas.

**Quadros por segundo, sem placa de vídeo** (atual → nova). As medidas curtas oscilam com o momento da animação.

| | 1280 px | 390 px |
|---|---|---|
| Partida, passos 1 a 6 | 6,2 11,4 4,2 4,1 13 11,4 → 7,3 14,7 5 6 15,4 14,9 | 13,4 29,4 11,6 12,6 26,9 27,2 → 17,2 29,5 12,6 13 27,2 29,4 |
| Alternador, passos 1 a 6 | 10,8 7,7 6,4 6,8 14,2 8,9 → 11 8,5 6,9 6,4 12,6 9,9 | 17,5 16,6 14,1 14,8 30,1 17,3 → 18,1 16,3 13,7 14,5 30,1 17,4 |
| Elétrica no lugar → Mexer | 21 → 8,2 (**39 %**) | 27,4 → 13,8 (**50 %**) |

O passo 5 do alternador a 1280 px é a média de duas medidas de 14 s em cada página (89 %). O Mexer mostra as peças detalhadas do alternador (618 mil triângulos, contra
74 mil das formas simples), e por isso anda como o alternador de hoje, não como a elétrica no lugar. Com placa de vídeo não foi comparado.
A partida só é baixada quando pedida: abrir em `/nova/dentro` não a baixa.

## Divergências do plano

- **Um rotor só, com ajustes:** a ponta do virabrequim do alternador atravessaria as agulhas, então na partida vale a da partida; bobinas e tampa não aparecem junto
  com o trem de engrenagens. Os furos da embreagem ficam a 0,2 mm do copo.
- **Relé** 28 mm mais para fora do que no modelo simples, para não entrar na bateria.
- **Três commits, não cinco**, nas etapas 2 a 6: os três modos são um arquivo só (`f5unica.ts`) e entraram juntos.
- **"Motor girando" desmarcado** agora é rotação zero, com a chave ligada: a bateria cede 1,5 A.
- **Dar a partida** no modo Mexer mostra a corrente da bateria no cabo, sem número: o consumo do motor de partida não está na conta.

## Críticas que ficaram

- O tranco do passo 5 não tem seta nem aviso de sentido (os seis juízes).
- Laranja é força na partida e corrente no alternador; o fio 1 dos gráficos é verde-petróleo, perto do verde-água do giro.
- A mesma peça tem três nomes: pista de fora, corpo da embreagem, corpo preso ao rotor. Os textos dos passos não podiam mudar nesta pendência.
- Nada mostra como o regulador segura a tensão: não é publicado.

## Mudado depois do julgamento

Nada na página.

## Testes

Vitest: 754 de 755 na rodada completa; o que falhou (`inj3d.test.ts`, limite de 5 s, com a máquina ocupada) passou sozinho, 15 de 15. Tipos, build, navegação (183), assuntos (726), tema e
Python (16) sem problema. As páginas da partida e do alternador ficaram iguais às de antes, imagem a imagem (diferença de até 0,01 %).

**Sem conferir:** iPhone de verdade, leitor de tela e a API de tela cheia, que o Chrome sem interface recusa (foi medida a janela inteira).

## Custo

Sessão principal, em Opus 5.6: cerca de uma hora, 0,9 milhão de tokens gravados no cache, 17 milhões lidos e 200 mil gerados. Seis juízes e uma sondagem fora dessa conta.

# Escolha do dono (25/12/2026)

Fica a nova. Ela é `#F5-ELET`; `/partida` e `/dentro` abrem nos capítulos 1 e 2, `/mexer` e `/desmontar` nos outros modos, e `/nova` segue valendo. Saíram `f5elet.ts`, `f5alternador.ts`,
`f5partida.ts`, `eletrica/apoio-alt.ts` e o teste que comparava as páginas (`tests/eletrica-unica.mjs`); a última versão com as quatro é o commit `76bce91`. A faixa de assuntos cita a
elétrica uma vez só. Peças, textos dos passos e contas não mudaram, e por isso não houve novo julgamento.

Testes: vitest 755 de 755, depois de dar mais tempo ao teste da borboleta (`inj3d.test.ts`), que passava do limite de 5 s na rodada completa; navegação (185), assuntos (726), tema e Python (16)
sem problema. A navegação quebrou uma vez, rodando junto com outros dois testes de navegador, e passou sozinha; a causa não foi vista.
