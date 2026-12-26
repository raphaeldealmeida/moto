# P58 · Uma página só para a elétrica: plano

Esboço aprovado pelo dono em 25/12/2026. Junta `#F5-ELET`, `#F5-ELET/dentro` e `#F5-ELET/partida`. As oito etapas foram feitas em 25/12/2026; o dono escolheu a página nova, que agora é `#F5-ELET`.

## Propósito

| Página de hoje | Serve para |
|---|---|
| **E** · Elétrica no lugar (`f5elet.ts`) | mexer e ver o balanço da corrente, achar cada peça, seguir os procedimentos do manual |
| **A** · Alternador por dentro (`f5alternador.ts`) | entender como o giro vira corrente e como ela é controlada |
| **P** · Partida por dentro (`f5partida.ts`) | entender como o motor de partida gira o motor da moto e depois se solta |

**A página nova:** acompanhar a energia num ciclo inteiro (a bateria dá a partida, o motor gira o alternador, e ele repõe a bateria) e poder parar, mexer ou desmontar em qualquer ponto. O rotor liga as duas metades: recebe a força na partida e gera a corrente depois. Nenhuma das três mostra isso hoje.

## Como fica

```
+--------------------------------------------------------------------------+
| Elétrica da moto                        [Entender] [Mexer] [Desmontar]   |
+----------------------------------------------+---------------------------+
| De onde olhar v | O que ver v | Separar --o--|  PAINEL DO MODO           |
|                                              |  Entender: capítulo,      |
|     cena única: moto translúcida,            |    passo, pergunta,       |
|     peças no lugar, fio aceso                |    resposta, gráfico      |
|                                              |  Mexer: controles,        |
| rotação | legenda              [Tela cheia]  |    balanço, gráfico       |
+----------------------------------------------+  Desmontar: procedimento, |
| Pausar --o------  marcos   [E se…?]          |    corte, ficha           |
+----------------------------------------------+---------------------------+
| recolhidos: números de agora, perguntas do caderno, medidas, fotos       |
+--------------------------------------------------------------------------+
```

- A disposição é a da P57: painel ao lado, tela cheia com o assunto no centro, painel que recolhe. Abaixo de 1.100 px, tudo empilhado.
- **Trocar de modo não reinicia nada:** a câmera desliza, e rotação, farol, ventoinha e peça escolhida continuam. Voltar a "Entender" retoma o passo em que a pessoa estava, com os valores do passo.
- Clicar numa peça abre a ficha dela em qualquer modo, no painel, com um botão de voltar.

### Entender: as 12 perguntas, em três capítulos

| Capítulo | Passos |
|---|---|
| 1 Partida | P1 a P6 |
| 2 Alternador | A1 a A4 |
| 3 Regulador e bateria | A5 e A6 |

Pergunta, opções, resposta, trecho da animação, marcos, câmera e "e se" de cada passo ficam **como estão**. "Próximo" no fim de um capítulo leva ao seguinte.

### Endereços

| Endereço | Abre |
|---|---|
| `#F5-ELET` | Entender, capítulo 1 |
| `#F5-ELET/partida` | Entender, capítulo 1 |
| `#F5-ELET/dentro` | Entender, capítulo 2 |
| `#F5-ELET/mexer` e `#F5-ELET/desmontar` | o modo |

Os links das aulas, fichas e guias continuam valendo. Durante a construção, a página nova fica em `#F5-ELET/nova`.

## Ajustes ao esboço, achados no levantamento

1. O esboço mostra gráfico e "Saiba mais" em todos os passos. **Os seis da partida não têm nenhum dos dois**, e os passos A1 e A2 não têm gráfico. O painel só mostra o que existe. Na partida, giro e força continuam nos medidores presos às peças. Não se escreve texto novo nesta pendência.
2. A câmera lenta escolhida vale em "Mexer" e "Desmontar". Cada passo de "Entender" mantém a lentidão dele (80 a 1.500 vezes).

## Decisões de projeto

- **Um rotor só.** `copo_rotor` (elet-alternador) e `rotor` (partida-rotor) têm a mesma caixa externa (Ø120 × 42,5 mm), e a origem dos dois sistemas é a mesma. Fica o do alternador, com os ímãs coloridos, e a ponta do virabrequim dele; saem da cena `rotor`, `imas`, `virabrequim`, `arruela_rotor` e `parafuso_rotor` da partida, **se** a etapa 1 confirmar que servem ao corte e à vista explodida. A carcaça da partida só aparece nos passos dela.
- **Dois relógios, um diretor.** `partida-viva2.ts` (16 s, com começo e fim) e `elet-viva2.ts` (ciclo) não mudam. Um módulo sem tela decide qual manda em cada capítulo e entrega o ângulo do rotor na passagem, sem salto.
- **Cores com um só sentido.** Laranja: corrente do alternador e força do motor de partida (energia chegando). Azul: só corrente da bateria. O giro do motor da moto, hoje azul na partida, passa a **verde-água**. Roxo: magnetismo; por isso a barra "giro" dos medidores, hoje roxa, também passa a verde-água, e as agulhas (roxas) ficam cinza. Vermelho: aperto e falha. A cor final passa pelo dono na etapa 3.
- **Os pulsos da página E viram fio aceso** (`fio-aceso.ts`), com o sentido pelo clarão, como o dono pediu na P56. A cor dos fios de verdade fica escrita na ficha.
- **"Separar peças" abre só o conjunto em foco:** sistema inteiro, alternador ou partida. Os outros ficam translúcidos no lugar. Dois conjuntos abertos ao mesmo tempo se atravessariam no eixo do virabrequim.
- **Peças que só existem em L1** entram com a forma simples e o rótulo L1: painel, chicote com a caixa de fusíveis, cabos de partida e de terra, caixa da bateria. Relé, fusível de 30 A e central já estão modelados (`elet-caixas`, `elet-cargas`); falta dar o lugar deles na moto (o relé, em `refEletrica()`; a central não tem lugar em nenhum modelo: fica suposta ou de fora, dito na tela).
- **Motor parado e chave ligada** (rotação 0): a página A começa em 1.000. A conta `agora()` da E, com `consumoChave` e farol apagado, sai da tela e vira função com teste. A rotação vai de 0 a 10.000.
- **Peso:** alternador, caixas, cargas e moto somam cerca de 10,6 MB; a partida, mais 3,6 MB, só carrega quando o capítulo, a vista ou o botão pedir. A peça que ainda não chegou aparece na forma L1.

**Duas novidades aprovadas no esboço**, e só elas:
- **Botão de partida em "Mexer":** com o motor parado, toca a história da partida e entrega o rotor girando em marcha lenta.
- **Caminho da corrente na partida:** bateria → relé → motor de partida, com o cabo aceso, no começo do passo P1. O número (40 a 45 A) é do manual e fica só na ficha.

## O que não pode se perder

Marcado na etapa 6 (25/12/2026): ✓ = está na página nova. Perguntas, opções, respostas, marcos, controles, medidas, imagens, links e números: `tests/eletrica-unica.mjs` (no commit `76bce91`; saiu com as páginas antigas); o resto, visto na tela. Laudo: `conferencia-p58.md`.

### Controles

| Item | De | Vai para |
|---|---|---|
| ✓ Rotação do motor (E: 0 a 10.000; A: 1.000 a 9.500) | E A | Mexer |
| ✓ Farol e luzes de posição, com a nota de que na moto acendem sozinhos | E A | Mexer |
| ✓ Ventoinha, com a nota dos 98 °C e o link da E017 | E A | Mexer |
| ✓ Motor girando (liga e para o giro) | A | Mexer |
| ✓ Nomes das peças | E A | Mexer |
| ✓ Câmera lenta: 20, 100, 500 (E) e 400 (A, fixa) | E A | Mexer |
| ✓ De onde olhar: lado esquerdo, lado direito, magneto, sob o banco, farol e painel | E | barra da cena |
| ✓ O que ver: tudo / o caminho na moto; o caminho da carga; a partida; bateria e consumidores; o alternador, de perto; o regulador e a bateria; dentro do regulador | E A | barra da cena |
| ✓ Vista explodida: 15 peças do sistema (E), do alternador (A), "Tudo separado" (P) | E A P | barra da cena |
| ✓ Embreagem em corte | P | Desmontar |
| ✓ Procedimentos: tirar a bateria; tirar a tampa do magneto, o rotor e o estator (precedência, "recomeçar", montagem, fonte) | E | Desmontar |
| ✓ Girar, aproximar no cursor, clicar na peça, duplo clique centraliza | E | cena, todos os modos |
| ✓ Linha do tempo arrastável, Pausar/Tocar | A P | barra da cena |
| ✓ Marcos: 3 + 3 + 4 + 3 + 3 + 3 (A) e os 4 da bobina fora do passeio; 6 (P): dedo no botão, prende, tranco, o motor pega, solta, botão solto | A P | barra da cena |
| ✓ "E se": a embreagem não soltar; ela não escorregar; ele não limitar a tensão; o alternador parar | A P | passos P4, P5, A5, A6 |
| ✓ Tela cheia (botão, F, Esc), painel que recolhe, botão "Controles", forma sem a API (iPhone) | A | todos os modos |
| ✓ Anterior, Próximo, números, sair do passeio, "Fazer o passeio" | A P | Entender |

### Informação na cena e no painel

| Item | De |
|---|---|
| ✓ Legenda que muda com o que está na tela; frase do balanço da corrente | E A |
| ✓ Medidores presos às peças: alternador, consumo, bateria; com e sem regulador; vaivém da bobina, dos três fios e da saída | A |
| ✓ Medidores de giro e força nos quatro eixos; giro dos dois lados da embreagem; indicador do botão de partida; giros do motor de partida e do virabrequim | P |
| ✓ Gráficos: corrente na bobina; três ondas e barras por fio; tensão, seis diodos, entrada e saída; corrente e curva por rotação | A |
| ✓ Moto translúcida, dente da cor do ímã, clarão no fio, regulador aberto com seis diodos | A |
| ✓ Travas que deitam e levantam, brilho nos contatos, riscos cor-de-rosa do limitador, corte que avança | P |
| ✓ Troca de passo contínua (`deslize.ts`) | A P |
| ✓ Nomes: 15 peças (E), 23 etiquetas (A) e 18 (P) | E A P |
| ✓ Ficha da peça: função, "Agora", sistema, medidas com fonte, ligações, link do catálogo | E |
| ✓ "Agora" próprio de 11 peças (`valorDaPeca`): rotor, estator, fios, regulador, cabo de carga, relé, bateria, chicote, farol, cabo e motor de partida | E |
| ✓ Bateria verde ou vermelha conforme o saldo (vira laranja ou azul), farol aceso, ventoinha destacada | E |

### Textos de apoio

| Item | De |
|---|---|
| ✓ Números de agora: os 6 da E e os 11 da A, sem repetir | E A |
| ✓ Horas até a bateria não dar partida (motor parado ou descarregando) | E |
| ✓ Três perguntas do caderno da E012 e as três da página do alternador | E A |
| ✓ Aviso de origem da geometria e de que nada foi medido na moto; "e se" é ilustração | E A P |
| ✓ Tabelas de medidas: `COTAS_ELET` (A) e `COTAS` (P), com manual, foto ou suposto | A P |
| ✓ Imagens: 6 da E e 5 da A; o circuito de carga e o chicote se repetem: 9 diferentes | E A |
| ✓ Fichas: estator, rotor, regulador, bateria, motor de partida, `p23.6` e `p23.9` | A P |
| ✓ Links: aula 13, E012, E017; crédito da moto translúcida (CC BY-NC) | E A |

## Etapas

Cada uma termina com testes, tipos e build passando, e um commit. As três páginas de hoje não mudam até a etapa 8.

1. **Regra e sondagem.** Escrever em `docs/margens.md`, antes de construir, as perguntas, o gabarito e os critérios abaixo. Num teste, pôr alternador e partida juntos no lugar da moto: um rotor só, colisões (fechado, no corte e em cada vista explodida), o motor de partida contra o lugar do L1 (cerca de 9 mm de diferença hoje) e contra o cilindro. Medir os quadros por segundo das três páginas. **Se o rotor único não servir**, ficam os dois, um visível por vez, e isto vai ao laudo.
2. **Cena única.** Página `#F5-ELET/nova` com a cena da A, a partida, o relé e as peças L1; escolha de vista, "o que ver" e "separar". Tirar de `f5alternador.ts` e `f5partida.ts` o que for comum, sem mudar o que elas mostram. Nada de um arquivo só: cena, diretor, passos, gráficos e modos separados.
3. **Entender.** Os 12 passos, a passagem de capítulo, o caminho da corrente na partida e as cores novas. **Mostrar ao dono uma imagem de cada capítulo.**
4. **Mexer.** Controles, balanço, gráficos, botão de partida e motor parado.
5. **Desmontar.** Os dois procedimentos com as peças detalhadas, o corte e a ficha. Uma tabela liga cada peça dos GLB ao id dela no grafo; peça sem id abre a ficha da peça-mãe.
6. **Apoio e conferência.** Textos de apoio; marcar "O que não pode se perder", item por item, com um teste que confira perguntas, opções, respostas, controles e imagens contra as páginas de hoje.
7. **Julgar e publicar ao lado das atuais**, com laudo em `docs/lotes/conferencia-p58.md`. O dono compara e escolhe.
8. **Só depois da escolha:** trocar as rotas, apagar as três páginas (ficam no git) e atualizar `main.ts`, `comum/assuntos.js`, `lab/test/assuntos.test.ts`, `tests/navegacao.mjs`, `ref/navegador/tela-cheia.mjs`, `modulos.ts` e a skill `mecanismo-vivo` (cita `f5partida.ts` e `f5alternador.ts` como exemplo).

## Critérios de pronto

Só verificação: nenhum dado publicado é previsto.

1. **Nada se perdeu:** todos os itens das tabelas acima marcados, e o teste da etapa 6 passa.
2. **Entendimento:** três juízes sem contexto, só com as tiras, acertam as cinco perguntas da P55 e as cinco da P56 (mesmos gabaritos) e uma nova: "que peça liga a partida ao alternador, e o que ela faz em cada um?".
3. **Mesmos números:** em 0, 1.400, 4.000 e 10.000 rpm, com e sem farol e ventoinha, a página nova dá os valores da E, e os da A na faixa dela.
4. **Colisão:** nenhuma peça atravessa outra, fechada, no corte e em cada vista explodida; o teste também acusa uma colisão forçada.
5. **Sem salto:** trocas de passo, capítulo e modo fotografadas no meio do caminho.
6. **Disposição:** a 1440 × 900 e 1280 × 720, cena, pergunta e gráfico juntos sem rolar; na tela cheia, assunto a até 2 % do centro da área livre.
7. **Desempenho:** sem placa de vídeo, a 1280 e a 390 px, ao menos 80 % dos quadros por segundo da página de hoje no mesmo passo. A partida não carrega antes de ser pedida.
8. **Telas:** 1920, 1440, 1280, 1024, 700 e 390 px, claro e escuro, teclado, sem erro no console; as outras páginas com passeio iguais.
9. **Estética:** quem decide é o dono, não o juiz.

## Riscos

| Risco | O que fazer |
|---|---|
| Ficar mais lenta que o alternador (7 a 13 quadros/s sem placa de vídeo) | medir na etapa 1; esconder o que está fora do foco; moto mais leve nas vistas de perto |
| Três modos confundirem | abrir em Entender; cada modo diz numa linha para que serve |
| Celular: três modos, três capítulos e seis passos empilhados | modos numa barra fixa; capítulo e passo numa linha só |
| Partida desenhada "deitada" (câmera inclinada) dentro da moto | manter o enquadramento da P e esmaecer a moto na chegada |
| Trabalho grande demais para uma sessão | cada etapa é um commit que se sustenta sozinho; a próxima sessão continua daqui |

Referência de custo: a P56 levou cerca de 51 minutos na primeira versão e 28 na segunda; esta junta mais peças e modos.

## Divergências achadas, corrigidas em 25/12/2026

- **Aula 13:** saíram os números da carburada (14,5 A a 8.000 rpm, 0,8 Ω, fusível de 20 A) e a partida estimada em 90 A. Agora usa 17,2 A a 4.000 rpm, 0,4 a 0,6 Ω, 14,4 ± 0,2 V e 30 A (nota de treinamento da FI ABS USD) e 40 a 45 A na partida (manual de serviço FI ABS da América Latina). O desenho punha o fusível entre o regulador e as cargas; agora ele fica entre a emenda e a bateria, como no diagrama de carga (p. 131).
- **Caderno da E012, pergunta 7:** usa a mesma pergunta da página, e a resposta diz que pelo fusível só passa o que entra na bateria ou sai dela.
- **Ainda diferente:** a aula usa 1,5 s de partida (estimativa); os 3 s da página são a duração do teste do manual. O farol de LED da UG2 ficou para a P59.

## Não fazer

Modelar peça nova, mudar contas ou textos dos passos, chamar de "validado", apagar as páginas de hoje antes da escolha do dono, levar os três modos a outros sistemas.
