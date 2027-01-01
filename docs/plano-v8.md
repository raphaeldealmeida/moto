<!-- Plano v8, rev. 328 (01/01/2027). Este arquivo é o plano do projeto e a fonte da verdade: edite-o direto.
     Até a rev. 150 o original era um documento no Claude Docs (https://claude.ai/artifact/Kn4ADjwaYupbUjML3x8x12), que não é mais usado.
     As duas figuras (arquitetura e roteiro de fases) foram redesenhadas em Mermaid na rev. 152, a partir do texto do plano e do histórico do Git:
     não são cópia das originais. -->

# Plano v8: gêmeo digital da Dominar NS200

Dec 20, 2026 · @Raphael de Almeida

## Objetivo e perguntas de estudo

**A moto do dono é da geração UG2 (21/12/2026, declaração do dono).** Pulsar/Dominar NS200 UG2 FI: injeção, ABS de dois canais, garfo invertido de 33 mm, painel LCD com Bluetooth, ano-modelo 2027 (o chassi não é registrado no repositório, que é público). O catálogo de peças da Bajaj dessa geração (27/03/2026) é a fonte principal de códigos: `manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf`, extraído em `dados/catalogo-ug2.json`. O catálogo local (carburada BS IV) e os de 2017–2019 (Euro III/IV) ficam como referência, e os códigos deles são de outra geração. Não foi conferida a etiqueta da unidade ABS (`JR131984` ou `JR131983`), que seria a prova física.

O projeto é um laboratório pessoal: uma ferramenta web e uma base de dados da Bajaj Dominar NS200 brasileira para estudar e experimentar. O aprendizado vem de usar a ferramenta e também de construí-la.

Não é um trabalho acadêmico a submeter. O rigor de fontes, incerteza e verificação fica porque faz parte do aprendizado, e não para convencer ninguém.

**Ciclo de estudo:** fazer uma pergunta, prever a resposta, simular, comparar e registrar no caderno de experimentos onde a previsão errou.

**Perguntas de estudo iniciais**

- Como a força na manete vira pressão na pinça, e o que o ABS faz, passo a passo, numa frenagem em piso molhado?
- Quanto a distância de frenagem muda se o CG subir 5 cm?
- Em que marcha e rotação a NS200 acelera mais forte, e quando ela começa a empinar?
- Por que a moto se endireita sozinha acima de certa velocidade, e por que o contraesterço funciona?
- Como a força do pistão chega ao pneu, peça por peça?
- Quanto cada resultado depende dos parâmetros que não conheço bem, como pneu e CG?

Cada resultado sai com a sensibilidade aos parâmetros incertos, e cada parâmetro usado é rastreável até a fonte.

## Premissas e escopo

A moto real não é desmontada, medida nem fotografada: toda informação vem de manuais, catálogo de peças, normas, literatura e imagens públicas da internet.

- **Variante-alvo:** Dominar NS200 brasileira 2026. Motor monocilíndrico SOHC, 4 válvulas, 3 velas, 72 × 49 mm, injeção eletrônica, ABS de 2 canais, garfo invertido Ø33 mm. O documento de oficina mais próximo é o Anexo C (Training Notes FI USD ABS 2 canais).
- **Em loco:** cada peça é estudada no lugar dela, com as vizinhas presentes, e não isolada numa bancada.
- **Precisão:** didática. Cotas exatas onde há âncora (manual ou norma); no resto, cota plausível com incerteza declarada.
- **Dentro do escopo:** grafo de interfaces da moto inteira; geometria; cinemática dos mecanismos; fluxos de óleo, água, ar, combustível, fluido de freio e sinais; dinâmica de aceleração, frenagem e esterçamento.
- **Fora do escopo:** rigidez estrutural por elementos finitos, comportamento térmico, desgaste e folgas de rolamento, e qualquer uso do modelo para fabricar peças.
- **Nada de terceiros:** nenhum modelo 3D, blueprint ou textura de terceiros entra no modelo. Imagens públicas servem só de referência de medida e são citadas.

## Princípio de construção

Só se constrói o que o próximo experimento exige. A física vem antes da geometria detalhada; o 3D entra cedo, mas simples, e ganha detalhe quando um experimento pede.

- Os experimentos começam em gráficos 2D com parâmetros ajustáveis.
- Um esqueleto 3D de nível L0 (rodas, eixos, pivôs e caixas) mostra cada experimento no lugar dele na moto.
- Grafo, parâmetros, fontes e testes crescem por experimento. Nada é inventariado antes de ser usado.
- Uma arquitetura preparada para crescer não precisa estar completa para começar. Desde o primeiro dia ficam só ids persistentes, unidades SI, rastreabilidade e a separação entre dado oficial e estimado.
- Timebox: um experimento que não fecha numa sessão de estudo é simplificado ou dividido.
- Visão 3D explodida sempre que possível (pedido do dono em 20/12/2026). Todo experimento, e toda página de manutenção, leva às peças do sistema no lugar, em 3D, com explosão reversível, reusando as geometrias da F5. Se o sistema ainda não tem peças 3D, as principais entram em L1 com cotas do catálogo e dos fatos. Quando não der, o caderno diz por quê e vira pendência.

## Sequência de experimentos

Os experimentos vão do mais simples ao mais acoplado, e cada um muda uma variável por vez sobre uma base que já funciona. O ABS entra só depois que a roda travando já foi vista sem ele.

| # | Pergunta | Modelo | No esqueleto 3D |
| --- | --- | --- | --- |
| E001 | Como a altura do CG muda a transferência de carga entre os eixos? | Corpo rígido, quase estático: ΔFz = m · a · h / L | Setas de carga nas duas rodas |
| E002 | Como a força na manete vira torque no disco? | Cadeia estática: alavanca, cilindro mestre, pistões da pinça, atrito da pastilha, raio efetivo | Manete, linha, pinça e disco destacados |
| E003 | Qual a distância de frenagem, e quando a traseira levanta (stoppie)? | E001 + E002 com μ constante | Moto inclinando para a frente |
| E004 | Como a força do pistão chega ao pneu, peça por peça? | Cadeia estática de torque: biela-manivela, primária, câmbio, corrente, roda | Caminho do torque destacado |
| E005 | Em que marcha a NS200 acelera mais forte, e quando empina? | Curva de torque, relações, eficiência, raio dinâmico, arrasto, limite de tração e de empinar | Moto levantando a frente |
| E006 | O que acontece quando a roda trava? | μ(κ), dinâmica de rotação da roda, regularização em baixa velocidade | Roda parando de girar |
| E007 | O que o ABS muda no escorregamento? | E006 + controlador didático: velocidade da roda, velocidade de referência, escorregamento, lógica e modulação de pressão | Sensor, modulador e pinça em sequência |
| E008 | Por que a moto se endireita sozinha acima de certa velocidade? | Whipple linear: primeiro o benchmark, depois a NS200 com massas concentradas | Garfo e quadro em modo de oscilação |
| E009 | Como o esterço e a freada mudam o trail? | Rotação vetorial em volta do eixo de direção (roda fina) + mergulho do garfo como mola linear com a carga da E001 | Guidão girando, garfo comprimindo, contato e eixo no chão marcados |

Depois da E008, o D3 e o Monte Carlo já entraram (E010 e E011). Os demais sistemas entram pela fase F7, em dois níveis: N1 · manutenção (peças, procedimentos e valores do manual, sem física e sem pergunta) e N2 · modelo físico (com uma pergunta que o dono escolhe entre opções propostas, cada uma com o dado publicado que a valida).

## Caderno de experimentos

Cada experimento é um arquivo markdown em `experimentos/`, por exemplo `E001-transferencia-de-carga.md`. O mínimo cabe em cinco linhas; o resto é opcional, para o caderno não virar burocracia e ser pulado.

| Campo | Obrigatório | Conteúdo |
| --- | --- | --- |
| Pergunta | Sim | Um fenômeno e uma variável por rodada |
| Previsão | Sim | Número com faixa, com a conta à mão que a sustenta, escrita antes de simular |
| Resultado | Sim | Saída da simulação, com os parâmetros e a versão do código |
| Diagnóstico | Sim | Acertou ou errou; se errou, se foi erro de parâmetro, de modelo ou numérico |
| Próxima pergunta | Sim | O que testar em seguida para confirmar a explicação |
| Critério de falsificação | Não | Escrito antes: se o resultado sair de X, o que está errado |
| Confiança, seed, passo de integração | Não | Quando o experimento for numérico ou estocástico |

Acertos e resultados negativos também são registrados: eles mostram os limites da conclusão, e não só os erros.

## Fontes e protocolo de incerteza

Todo fato usado por um experimento é um registro com os campos abaixo. Os testes exigem os campos só dos fatos que o experimento atual usa; o resto pode existir incompleto.

| Campo | Conteúdo |
| --- | --- |
| Valor e unidade | Número com unidade SI explícita |
| Fonte e página | Documento e página ou seção; URL para fontes da internet |
| Variante e revisão | UG2 ou BR 2026; revisão ou ano do documento |
| Método | Um dos métodos da tabela seguinte |
| Status | Oficial, calculado ou estimado. Nada é “medido”: a moto não é medida |
| Incerteza e confiança | Faixa numérica e nível alto, médio ou baixo |
| Uso (só dados publicados de desempenho) | Calibração ou validação, nunca os dois |

Uma estimativa nunca vira dado oficial, mesmo quando a aplicação precisa dela para funcionar.

| Método | Exemplos | Incerteza típica |
| --- | --- | --- |
| `norma` | rolamentos série 62xx, retentores, parafusos M6 e M8, aro 17", medida do pneu, passo da corrente, vela | exata pela norma |
| `manual` | 72 × 49 mm, entre-eixos 1.363 mm, 158 kg, torques, folgas, relações | exata, se for da variante certa |
| `catalogo` | topologia das vistas explodidas, contagem de dentes, códigos de peça | exata na topologia, sem cota |
| `foto-imprensa-calibrada` | casca externa, posição de componentes visíveis | erro de reprojeção medido por foto |
| `video` | forma de peças internas em vídeos de retífica | estimada, maior que a da foto calibrada |
| `literatura` | pneu, CdA, rigidez do garfo, raios de giração | faixa publicada ou adotada |
| `estimativa` | o que nenhuma fonte dá | declarada e testada por sensibilidade |

**Fontes já no repositório (`manuais/`):**

- `NS200-manual-consolidado.md`: especificações da versão brasileira, torques, folgas e o mapa de variantes.
- `bajaj-pulsar-ns200-parts-manual.pdf`: 103 páginas de vistas explodidas, 25 já recortadas em `img/pecas/`. É da versão carburada.
- `bajaj_pulsar_200_nsServiceManual.pdf`: relações de transmissão, cáster e trail. É da versão Kawasaki carburada.
- Training Notes (Anexo C): injeção, garfo invertido e ABS de 2 canais da versão atual.

**Fontes na internet:** galerias de imprensa da versão brasileira (por exemplo, a [galeria de lançamento da Motoo](https://www.motoo.com.br/galeria/bajaj-dominar-ns200-2026-oficial-lancamento-preco-brasil/)), vídeos de retífica do motor e fóruns como o Team-BHP. Não existe CAD oficial nem galeria de desmontagem da NS200 publicada.

**Regra de variante:** só entram fotos da versão brasileira 2026 ou da UG2. A Pulsar indiana 2026 (1 vela, painel TFT) e a versão carburada ficam fora da casca.

**Hierarquia de fontes.** Quando duas fontes discordam sobre o mesmo atributo, vale a de cima:

1. Manuais da variante brasileira (manual do proprietário BR, ficha de manutenção 2026)
2. Training Notes da versão atual (Anexo C)
3. Catálogo de peças (topologia e códigos)
4. Manuais de outras variantes (carburada, Kawasaki, indiana), só onde a peça não mudou
5. Normas, a partir de um código de peça confirmado
6. Foto de imprensa calibrada
7. Vídeo
8. Literatura
9. Estimativa

Toda divergência vai para um registro com as duas fontes, o valor adotado e o motivo. A tabela de divergências do `NS200-manual-consolidado.md` é o começo desse registro.

**Níveis de representação.** Cada peça tem o nível que algum experimento exige, e nenhum acima disso. Os números são alvos iniciais, fixados na F0.

| Nível | Representação | Serve para | Precisão exigida |
| --- | --- | --- | --- |
| L0 | Caixa, cilindro, eixo ou ponto | Localizar a peça e mostrar o experimento em loco | Âncoras nas cotas de manual ou norma |
| L1 | Forma aproximada reconhecível | Identificar a peça e ver a montagem | Erro de reprojeção até 2% do comprimento, só nas peças usadas |
| L2 | Geometria funcional | Interfaces, movimento e cinemática | Eixos, furos e planos de fixação nas cotas de norma ou manual |

## Arquitetura

Tudo sai de uma base única: o grafo de interfaces e os parâmetros físicos. A geometria e os modelos leem dessa base, e o 3D devolve as posições das âncoras e os referenciais.

**Figura 1 · Uma base única alimenta a geometria e as equações.**

```mermaid
flowchart LR
  subgraph F["Fontes (manuais/)"]
    direction TB
    F1["Manuais BR e Anexo C"]
    F2["Catálogo de peças<br/>(pranchas)"]
    F3["Normas e literatura"]
    F4["Fotos calibradas<br/>e anúncios"]
  end
  subgraph B["Base única (dados/)"]
    direction TB
    B1["fatos.json<br/>valor, unidade SI, faixa, fonte"]
    B2["grafo.json<br/>peças, conexões, procedimentos"]
    B3["catalogo/*.json<br/>fichas das peças"]
  end
  subgraph G["Geometria"]
    G1["lab/src/pecas<br/>L0 · L1 · A · M"]
  end
  subgraph Q["Equações"]
    direction TB
    Q1["ref/ Python<br/>referência"]
    Q2["lab/src/modelos<br/>TypeScript"]
    Q1 <-->|"dados/casos<br/>≤ 1e-6"| Q2
  end
  N["Navegador<br/>Vite + Three.js<br/>experimentos, 3D, catálogo"]
  F --> B
  B --> G
  B --> Q
  G --> N
  Q --> N
  G -.->|"âncoras e referenciais"| B
```

Cada número usado nas equações e na geometria sai da base, com fonte. O 3D devolve à base as posições das âncoras e os referenciais (seta tracejada).

Cada modelo ativo tem uma referência em Python e a execução em TypeScript, e a comparação automática vale só para os modelos ativos. O D2 sai das matrizes em forma fechada do artigo de Meijaard et al. (2007), sem derivação simbólica; sympy só entra se o D3 entrar.

**Grafo de interfaces.** Os nós são as peças. As arestas formam três famílias que não se misturam:

- **Composição:** a que conjunto a peça pertence, por exemplo pinça → freio dianteiro.
- **Conexão:** o que passa entre duas peças: força ou torque, fluido (óleo, água, combustível, fluido de freio), ar, sinal, energia elétrica ou fixação.
- **Precedência:** o que precisa sair antes de cada peça num procedimento. Forma um grafo acíclico por procedimento, e não um número de ordem.

O grafo cresce por experimento. O primeiro caminho é manete → cilindro mestre → linha → pinça → disco → roda → pneu → solo. Os outros sistemas (motor, lubrificação, arrefecimento, admissão e injeção, ignição, embreagem e câmbio, transmissão final, suspensão e direção, elétrica e chassi) entram quando algum experimento precisar deles. Cada aresta tem fonte.

## Ferramenta e stack

O laboratório é um pacote próprio em Vite e TypeScript dentro deste repositório. As 16 aulas continuam sem build e ganham links para os experimentos ligados a elas.

| Parte | Escolha |
| --- | --- |
| Ferramenta web | Vite + TypeScript; gráficos 2D primeiro, Three.js para o esqueleto L0 e o que vier depois |
| Física no navegador | TypeScript escrito à mão |
| Física de referência | Python para os modelos ativos e para scripts de dados; sympy só se o D3 entrar |
| Testes | Locais e no GitHub Actions: unidades SI, Python × TypeScript nos modelos ativos e os campos dos fatos em uso |
| Publicação | GitHub Pages por Actions, no lugar do build “legacy” de hoje |
| Caderno | Markdown em `experimentos/`, como na seção Caderno de experimentos |
| Dispositivos | Desktop primeiro, sem quebrar no celular |

**Cada experimento termina em algo para usar:** controles para mexer no parâmetro estudado e ver o efeito na hora.

## Geometria e visualização em loco

A geometria existe para mostrar cada experimento no lugar dele na moto. Ela começa como um esqueleto L0 e só ganha detalhe nas peças que um experimento usa.

**Construção**

1. Esqueleto L0 com as âncoras exatas: entre-eixos, aro 17", pneus 100/80-17 e 130/70-17, cáster, eixos e pivôs.
2. Peças de cada experimento em L1 ou L2: topologia das vistas explodidas do catálogo, cotas exatas das normas, forma tirada de fotos e vídeos.
3. Casca externa em L1, modelada à mão no Blender sobre fotos de imprensa calibradas com o fSpy, só quando a visualização em loco precisar dela.
4. Peças mecânicas L2 em FreeCAD ou Onshape; o Blender é o ponto único de exportação para GLB.
5. Peças flexíveis (mangueiras, cabos, chicote) como tubos ao longo de curvas; a corrente como elos instanciados.

**Detalhe por necessidade:** uma peça só sobe de nível (L0 → L1 → L2) quando um experimento precisa vê-la ou movê-la.

**Regras de modelo**

- **Referencial global destro, em metros,** com eixos, sentido de rotação e convenção de ângulos documentados. O simulador de câmeras usa x lateral, y longitudinal com negativo para a frente e z para cima, o que forma um referencial canhoto (left-handed); o Three.js usa y para cima. As duas conversões são transformações formais e testadas, nunca trocas de sinal improvisadas.
- **Cada componente tem referencial local** e **referenciais de interface nomeados** (eixo, flange, furo de fixação). A montagem é feita por transformações entre referenciais, nunca por posições soltas.
- **O id persistente fica nos extras do glTF** (`userData` no Three.js), e não no nome da malha. Um componente pode ter várias malhas e materiais.
- **Os arquivos nativos (`.FCStd`, `.blend`) são a fonte da verdade.** STEP é o formato de troca do CAD. Um script exporta o GLB e valida ids, unidades e referenciais.
- **A posição montada é um estado imutável:** explosão e animação são sempre calculadas a partir dela, nunca acumuladas quadro a quadro.

**Visualização em loco (Three.js)**

- **Desde a F1:** esqueleto L0, destaque da peça e do caminho que o experimento estuda, controles do parâmetro e a simulação movendo o modelo.
- **Quando um experimento pedir, nesta ordem:** isolamento de sistemas; transparência controlada; corte por plano; corte com tampa (stencil capping).
- **Explosão local** com keyframes gerados do grafo de precedência, quando houver um procedimento documentado.
- **Navegação de estudo** (busca por nome e código, filtros, ficha da peça, voltar ao conjunto, marcadores) quando houver peças suficientes para precisar dela.
- **Seguir o fluxo:** destacar um caminho do grafo, por exemplo a força do pistão até o pneu (E004).

## Procedimentos de manutenção

Procedimentos completos são uma extensão para depois da E008. Até lá, cada peça mostra só o básico: o que ela é, onde fica, com o que se conecta e a sequência de desmontagem quando o manual a documentar. O esquema abaixo vale quando o primeiro procedimento completo entrar.

| Campo | Conteúdo |
| --- | --- |
| Ferramentas | Ferramentas e consumíveis de cada passo |
| Pré-condições | Estado exigido antes de começar, por exemplo motor frio ou moto no cavalete |
| Passos | Grafo de precedência; cada passo aponta para as peças envolvidas e o torque de aperto |
| Inspeções e critérios | Limites de serviço do manual que aprovam ou reprovam a peça |
| Alertas | Segurança e erros comuns |
| Fontes | Página do manual de cada passo |

Todo procedimento exibe um aviso fixo: é material didático e não substitui as instruções do fabricante nem a oficina autorizada.

## Massas e parâmetros físicos

Identificar parâmetros sem medir a moto é o ponto mais difícil do trabalho. Os manuais dão os valores abaixo; o resto é estimado por duas vias independentes, e a diferença entre elas vira incerteza.

**Parâmetros conhecidos**

| Parâmetro | Valor | Fonte |
| --- | --- | --- |
| Massa em ordem de marcha | 158 kg | Manual BR |
| Entre-eixos | 1.363 mm | Manual BR |
| Potência máxima | 24 CV a 9.750 rpm | Manual BR |
| Torque máximo | 18,6 N·m a 8.000 rpm | Manual BR (só o pico, sem a curva) |
| Pneus | 100/80-17 e 130/70-17 | Manual BR |
| Tanque | 12 L | Manual BR |
| Redução primária | 3,273 (72/22) | Manual de serviço da carburada, PDF p. 18, e a contagem dos dentes; a UG2 não a publica |
| Marchas | 2,833 · 2,067 · 1,556 · 1,238 · 1,045 · 0,917 | Manual Kawasaki carburado, a confirmar |
| Relação final | 2,786 (39/14) | Manual Kawasaki carburado, a confirmar |
| Cáster e trail | 26° e 85 mm | Manual Kawasaki carburado; o garfo invertido pode mudar o trail |
| Disco dianteiro | 280 mm | Training note |

**Massa, CG e inércia**

- **Via principal:** 3 a 5 massas concentradas (conjunto dianteiro, motor e quadro, conjunto traseiro, piloto), com raios de giração de motos parecidas tirados da literatura e calibradas para 158 kg.
- **Propriedades entram por nível de modelo:** o D1 pede massa e posição do CG; o D2 pede as propriedades dos conjuntos do modelo linear; tensor completo, com produtos de inércia e referencial declarado, só nos corpos de um eventual D3.
- **Via de baixo para cima** (modelo 3D com densidades e fluidos): opcional e tardia, só como checagem. Acertar a massa total não garante acertar a distribuição.
- **Os parâmetros mais incertos** são a distribuição de peso por eixo e a altura do CG com o piloto: entram com faixa e análise de sensibilidade.

**Parâmetros sem fonte direta**

| Parâmetro | Método |
| --- | --- |
| Curva de torque | Gráficos de dinamômetro publicados, digitalizados, ou o modelo de motor da aula 10 ajustado aos dois picos |
| Pneu (Magic Formula para moto) | Parâmetros publicados de pneus de tamanho parecido, com análise de sensibilidade |
| Suspensão | Curso do manual, frequência natural típica de naked de baixa cilindrada, taxa de mola de molas de reposição |
| Arrasto (CdA) | Literatura de naked com piloto sentado, calibrado pela velocidade máxima publicada; por isso a velocidade máxima não serve para validar |
| Freio | Diâmetro do disco, área do pistão da pinça pelo catálogo e kits de reparo, atrito típico da pastilha |
| Rigidez lateral do garfo | Literatura, com incerteza declarada |

## Dinâmica: níveis D1 a D4

A dinâmica cresce em quatro níveis, cada um verificado antes do próximo. Todos usam a mesma base de parâmetros e as mesmas equações no Python e no navegador.

| Nível | O que simula | Verificação e validação |
| --- | --- | --- |
| D1. Longitudinal 2D | Em degraus: transferência de carga; frenagem e aceleração com μ constante; μ(κ) e dinâmica da roda; ABS didático (E001 a E007) | Dados publicados marcados como validação, nunca os usados na calibração |
| D2. Lateral linear | Whipple a partir das matrizes em forma fechada de Meijaard et al. (2007): autoestabilidade, contraesterço, capsize, weave e wobble (E008) | Autovalores publicados verificam o código. Passar no benchmark não valida a NS200: o Whipple ignora pneu, suspensão e piloto |
| D3. Multicorpos não linear | Feito: E010 (plano) e E011 (3D), conferido contra Whipple | Qualitativa, sem dados do pneu |
| D4. Incerteza | Primeiro sensibilidade: valor mínimo, nominal e máximo de cada parâmetro, num gráfico tornado. Monte Carlo só com distribuições e correlações justificadas | Mostra que parâmetro domina cada resultado |

**Decisões técnicas**

- **Sem motor de física de jogo:** integrador próprio e equações explícitas.
- **O D1 não é trivial:** curva de torque, relações, eficiência, raio dinâmico, arrasto, resistência ao rolamento, limite de tração e dinâmica da roda entram um de cada vez, na ordem dos experimentos.
- **Pneu em baixa velocidade (E006):** comprimento de relaxação e regularização do escorregamento, com um teste de partir do zero e parar.
- **ABS didático (E007):** representa velocidade da roda, velocidade de referência, escorregamento, lógica de controle e modulação de pressão, e não um simples liga e desliga. É marcado como modelo didático, não como o ABS real.
- **Virabrequim** como termo de inércia giroscópica, não como corpo próprio.
- **Se o D3 entrar:** direção revoluta; garfo telescópico prismático com mola e amortecedor; balança revoluta; monoshock com a geometria real de fixação; contato pneu-solo como força do modelo de pneu.

## Validação

Três coisas ficam separadas: **verificação** (as equações e o código estão certos?), **calibração** (que parâmetros ajusto para chegar perto da realidade?) e **validação** (o modelo representa o fenômeno?). Um dado publicado serve a uma só delas, e a escolha é registrada antes de usar o dado.

| Frente | Como | Margem de aceitação (alvo inicial) |
| --- | --- | --- |
| Verificação numérica | Benchmark de Whipple, conservação de energia sem atrito, convergência com o passo de tempo, Python × TypeScript nos modelos ativos | Autovalores do benchmark até a precisão publicada; diferença relativa Python × TypeScript abaixo de 10⁻⁶ |
| Verificação à mão | Cada experimento compara a simulação com a conta à mão do caderno | Mesma ordem de grandeza; divergência vira diagnóstico |
| Geométrica | Sobrepor as peças L1 e L2 usadas às fotos calibradas | Erro de reprojeção até 2% do comprimento da peça |
| Validação de desempenho | Comparar D1 com testes publicados marcados como validação | O valor publicado cai dentro da faixa de sensibilidade; dado usado na calibração não conta |
| Comportamento lateral | Comparar D2 com a literatura | Só qualitativa: modos presentes e faixa de velocidade plausível |

As margens são escritas antes de qualquer resultado. É uma regra de honestidade consigo mesmo: sem ela, a tentação é ajustar o critério ao que o modelo entrega.

**Regra contra validação de fachada (desde 20/12/2026).** Um modelo que só confere consigo mesmo não conta como validado.

1. Antes de construir um modelo N2, procuro o dado publicado: manuais, testes de revista, catálogo. Cada opção de pergunta vem com o dado que a responde e de onde ele sai.
2. Esse dado é só de validação. Ele é escolhido e escrito com a regra em `docs/margens.md` **antes** de rodar, e nunca entra na calibração.
3. Sem dado publicado, o experimento é rotulado **só verificação** na página, no caderno e na tabela de cobertura. Ele não conta como validado.
4. Um dado que o modelo reproduz por construção (uma especificação usada para montá-lo) não valida nada: precisa ser um número que o modelo **prevê**.

## Engenharia do projeto

Desempenho e testes crescem com os experimentos. Versionamento e backup valem desde o primeiro dia.

**Desempenho no navegador**

- **Medir antes de otimizar:** a cena simples vem primeiro, e nenhuma otimização entra sem um gargalo medido.
- **Referência para quando houver gargalo:** até 300 draw calls; até 500 mil triângulos no desktop e 150 mil no celular; `InstancedMesh` para peças repetidas; LOD e carga por sistema; Draco ou Meshopt, escolhidos por medição.

**Testes (locais e no GitHub Actions)**

- **Contrato por papel:** componente dinâmico pede massa, CG e referencial; componente visual pede geometria e id; interface pede referencial e tipo de conexão; parâmetro pede unidade, fonte e incerteza; procedimento pede precedência sem ciclos.
- **Só o que o experimento atual usa precisa estar completo.** O resto pode existir incompleto no inventário sem quebrar o build.
- Unidades SI em tudo, sempre.
- Python × TypeScript só nos modelos ativos.
- Explosão reversível e isolamento sem sistema inacessível, quando esses recursos existirem.
- Ids persistem nos extras do glTF depois da exportação.

**Versionamento e backup**

- Git para tudo; Git LFS só se os arquivos `.blend`, `.FCStd` e `.glb` crescerem a ponto de pesar no repositório.
- Backup remoto automático, fora da máquina de trabalho.
- Uma versão marcada (tag) ao fim de cada fase, para voltar a qualquer estado estudado e citar no caderno a versão exata de cada experimento.

**Proveniência e direitos**

- Cada recurso de referência (imagem, documento, vídeo) tem registro de origem, autor, licença verificada e uso permitido.
- A ferramenta cita fatos (cotas, torques, relações) com a página de origem, em vez de reproduzir páginas do manual e do catálogo.
- Os manuais da Bajaj continuam no repositório público e no site, por decisão do dono. Os PDFs têm avisos de direitos reservados, e o risco aceito é um pedido de remoção que pode desativar o repositório inteiro.

## Fases e ordem

O trabalho avança em nove fases (F0 a F8), cada uma fechada por experimentos que funcionam. A física vem antes da geometria detalhada, e o esqueleto L0 acompanha os experimentos desde a F1.

**Figura 2 · A física simples vem antes da moto detalhada.**

```mermaid
flowchart TD
  F0["F0 · Base<br/>fatos com contrato, referenciais, margens, caderno, CI"]
  F1["F1 · Carga e esqueleto L0<br/>E001"]
  F2["F2 · Longitudinal (D1)<br/>E002 a E005: freio, frenagem, trem de força, arrancada"]
  F3["F3 · Roda travando e ABS<br/>E006, E007"]
  F4["F4 · Lateral linear (D2)<br/>E008 Whipple, E009 geometria de direção"]
  F5["F5 · Peças no lugar, em 3D<br/>freio, trem de força, direção; reprojeção na foto BR"]
  F6["F6 · Incerteza e multicorpos<br/>sensibilidade, Monte Carlo, D3 (E010, E011)"]
  F7["F7 · Cobertura de sistemas<br/>levas 1 a 3 (E012 a E019); manutenção N1 feita"]
  F8["F8 · Catálogo e moto inteira em 3D<br/>F8.0 base; lotes por sistema"]
  F0 --> F1 --> F2 --> F3 --> F4 --> F5 --> F6 --> F7 --> F8
  classDef feita fill:#d9f2e3,stroke:#2f8f5b,color:#123;
  classDef andamento fill:#fff4d6,stroke:#c99a1e,color:#321;
  class F0,F1,F2,F3,F4,F5,F6,F7 feita;
  class F8 andamento;
```

Critério de pronto de cada fase: deixar algo funcionando para usar e experimentar, com o caderno preenchido e a validação feita ou rotulada "só verificação". Verde: fechada pelo critério (Andamento); amarelo: em andamento. O que entra em F1 a F4 foi reconstruído a partir dos experimentos e do Andamento (o texto original da figura se perdeu); F7 está fechada nas levas de física e na manutenção N1 (P09, 25/12/2026); as peças 3D dos sistemas (P10) foram feitas em 20/12/2026.

Não há prazo. A regra é outra: só se passa para a fase seguinte quando a atual deixou algo funcionando para usar e experimentar.

**F7 · Cobertura de sistemas.** Os sistemas entram em levas, na ordem do dado publicado disponível: primeiro os que podem ser validados de verdade. No começo de cada leva, as perguntas vêm todas de uma vez, cada uma com opções e com o dado de validação na descrição. O dono escolhe em uma rodada e a leva é construída sem parar. Os dados abaixo já foram localizados nos PDFs de `manuais/`, salvo onde diz o contrário.

| Leva | Sistema | Pergunta candidata | Dado publicado |
| --- | --- | --- | --- |
| 1 | Elétrica | Em marcha lenta com farol e ventoinha, a bateria carrega? | carga de 14,4 ± 0,3 V a 1500 rpm; alternador ≥ 55 V a 4000 rpm; bateria 12 V 8 Ah (manual de serviço FI ABS) |
| 1 | Embreagem | Quanto torque a embreagem segura antes de patinar, e qual a folga sobre os 18,3 N·m do motor? | mola de 44,6 mm livre (limite 43,6 mm); disco de 2,92 a 3,08 mm (nota de treinamento); 18,3 N·m a 8000 rpm |
| 1 | Motor | A curva de torque do modelo bate com os 23,5 PS a 9500 rpm publicados? | potência e torque máximos (nota de treinamento e manual) |
| 1 | Corrente | Quantos km até o limite de desgaste? Quanto muda a folga com a suspensão comprimida? | 20 pinos de 301,6 a 302,1 mm, limite 307 mm; folga de 15 a 25 mm (manuais) |
| 2 | Freio traseiro | Desaceleração só com o pedal (como a E002) | disco de 230 mm; o resto a conferir |
| 2 | Arrefecimento | Equilíbrio térmico em marcha lenta, com a ventoinha | não achado: temperaturas do termostato e da ventoinha (fica N1 até achar) |
| 2 | Lubrificação | Pressão e vazão da bomba | não achado: só o interruptor de pressão (fica N1) |
| 3 | Alimentação | Consumo e autonomia a 80 km/h | não achado nos manuais: procurar teste de revista; sem ele, só verificação |

Pronto quando cada modelo N2 estiver validado por dado publicado ou marcado como só verificação, sem lacuna escondida na tabela de cobertura (em Andamento).

**F7 · Páginas de manutenção (N1): aprovado em 20/12/2026, feito em 25/12/2026** (17 guias, um arquivo por guia em `dados/manutencao/`). Todo sistema da moto ganha uma página de estudo de manutenção, ligada à física quando houver.

- **Uma página só, alimentada por dados.** Um arquivo novo, `dados/manutencao.json`, com o mesmo contrato dos fatos: cada valor com unidade SI (e o texto do manual, como “1,0 kgf·m”), fonte (documento e página) e variante. Um teste barra número sem fonte. O grafo ganha os sistemas novos.
- **Blocos de cada página:**
  - para que serve, com as peças do catálogo (prancha e número);
  - valores do manual: capacidades, folgas, limites de serviço e torques;
  - quando fazer: intervalos da ficha BR 2026, comparados entre manuais;
  - como fazer: procedimentos resumidos e citados, nunca copiados;
  - sintomas e diagnóstico, com códigos de falha onde houver;
  - o que a física diz: link para o experimento N2 e uma frase com número.
- **Leva M1, sistemas que já têm física:** elétrica, embreagem, corrente e transmissão final, freio traseiro, arrefecimento, lubrificação e alimentação/injeção. Freio dianteiro e direção completam o que já está na F5.
- **Leva M2, sistemas só de manutenção:** ignição, partida, escape, iluminação e painel, quadro e carenagem, pneus e rodas.
- **Sem 3D novo:** só os sistemas que já têm peças na F5 aparecem em 3D.
- **Fonte principal:** `manuais/NS200-manual-consolidado.md` (§5 a §8 e anexos), mais os PDFs locais.
- **Pronto quando:** cada sistema tem página N1, mais N2 quando houver física. A tabela de cobertura ganha a coluna “Manutenção (N1)”.

**F8 · Catálogo de peças e modelo 3D completo: aprovado em 20/12/2026, a fazer depois.** Um catálogo formal de todas as peças da NS200 BR, cada uma com código, posição na moto, modelo 3D (medido ou aproximado), fotos de referência e onde comprar. O modelo 3D da moto inteira cresce aos poucos, lote a lote, e a vista explodida mostra de onde cada peça sai. A espinha é o catálogo de peças da Bajaj (\~65 pranchas, centenas de itens).

| Campo da ficha | Exemplo |
| --- | --- |
| Código Bajaj e variante | JL402425 · Dominar NS200 2026 (BR) · confirmado por anúncio |
| Nome e sistema | Painel / velocímetro · elétrica e painel |
| Prancha, item e quantidade | do catálogo da Bajaj |
| Ordem de montagem | do catálogo e do manual (base da vista explodida) |
| Modelo 3D | nível, arquivo, cotas usadas e de onde vieram |
| Fotos de referência | baixadas, com proveniência |
| Onde comprar | Mercado Livre, Boodmo, eBay, AliExpress: link, país e data da verificação |
| Troca obrigatória | sim ou não (juntas, contraporcas, anéis), do manual |

- **Níveis do 3D, cada um com selo visível:**
  - **L0 · casca:** o modelo de artista da Pulsar NS200 (CC BY-NC), como contexto;
  - **L1 · paramétrico:** gerado por código a partir dos fatos, como as peças da F5;
  - **A · aproximado (artístico):** forma parecida, medidas estimadas por foto, catálogo ou proporção; nunca se passa por medido;
  - **M · medido:** com cota de fonte.

  Uma peça sobe de A para M quando chega uma cota, e o histórico fica registrado.
- **Como sai o 3D aproximado:**
  - peças de revolução e extrudadas: geradas por script, com perfis da prancha e de fotos, escalados por uma cota conhecida;
  - peças fundidas (carcaça, cabeçote, cilindro): forma aproximada no Blender, por script quando der, ou modelada à mão pelo dono;
  - peças externas: separadas do modelo do artista, com o garfo invertido, o freio de 300 mm com ABS e o painel novo trocados pelas peças da F5.
- **Fotos de anúncio e de loja:** são baixadas e versionadas no repositório, sempre com proveniência num manifesto (URL, loja, vendedor, data e hash). Decisão do dono em 20/12/2026: as fotos são versionadas desde já e aparecem no site, nas fichas do catálogo, com a proveniência ao lado de cada uma. A visibilidade do repositório e do site o dono resolve depois.
- **Crédito do modelo do artista:** a licença CC BY-NC exige atribuição. Vai na forma mínima: uma linha em `CREDITOS.md` e nos metadados do arquivo 3D (autora, link, licença e “modificado”), sem nada na página. Logos e grafismos da Bajaj ficam de fora.
- **Código não confirmado na BR** leva o selo “a confirmar”. Anúncios que citam “Dominar NS 200 2026” servem para confirmar.
- **Página “Catálogo de peças”:** busca por nome, código e sistema; a ficha mostra a peça isolada em 3D, destaca onde ela fica na moto e abre a vista explodida dali; selos de nível e de variante; links de compra com data. As 45 peças do grafo atual migram para o catálogo.
- **Etapas:**
  1. **F8.0 · Base**, antes das levas de manutenção, porque define o formato de tudo: contrato do catálogo, página, migração das 45 peças, casca do artista alinhada (L0), Blender instalado.
  2. **F8.1 em diante · Lotes por sistema**, cada um com 3 a 5 pranchas: fichas, links e fotos, página N1 do sistema (as levas M1 e M2 da manutenção entram aqui) e 3D A ou L1 das peças principais. A ordem segue os sistemas que já têm física: freio, trem de força, suspensão, elétrica, arrefecimento, e depois os outros. São uns 15 a 20 lotes.
  3. **Contínuo · Promoção:** uma peça sobe de A para M quando aparece uma cota.
- **Parafusos e arruelas** entram na lista, mas sem 3D próprio.
- **Cobertura:** tabela por sistema com peças catalogadas, com 3D (A, L1, M) e com link de compra.
- **Pode ser desenvolvido à parte, por outro agente, depois da F8.0.** Com o contrato e os ids das peças definidos aqui, cada lote vira uma sessão separada, no seu próprio ramo do Git, mexendo só em `dados/catalogo/`, nas fotos e no 3D das peças do lote. Fatos, modelos físicos e grafo continuam com a sessão principal, e cada lote entra por merge depois de passar no teste de contrato. A F8.0 não deve ir para outro agente: ela define o formato que todos os lotes seguem.

**F8 · Feito até agora (borracha da coroa e método):**

- [x] Borracha da coroa (JL131232, ficha p36.6), feita em 20 e 21/12/2026:
    - modelo detalhado **v8**: um segmento em V traçado sobre a foto de cima alinhada em milímetros e repetido 6 vezes; os segmentos são soltos e só as linguetas (topo quase quadrado, laterais em trapézio) os ligam (observação do dono);
    - 3 juízes às cegas, ordem trocada: **3,5 contra 1,8** da versão anterior (v4); meta de 3,5 atingida; IoU de silhueta 0,785 (mesma foto do traçado, não valida) e 0,659 (foto independente, inclinada);
    - versões v5, v6 e v7 (montadas de uma vez, de memória) não convergiram: nota 2 contra 3,5; guardadas em `ref/blender/candidatas/`;
    - modelo simples da moto refeito a partir do mesmo contorno (nova forma `prisma`), com as medidas da v8;
    - laudo em `docs/lotes/conferencia-p36.6.md` e lista de melhorias em `docs/lotes/melhorias-p36.6.md`.
- [x] Método de modelagem por **segmento traçado** (anéis, coroas, borrachas): alinhar a foto em mm, ler os vértices de um segmento na grade, conferir por sobreposição, arredondar com raio fixo, dar alturas por região, olhar o segmento sozinho e só então repetir; 3 juízes às cegas (média decide) e uma foto independente. O que o dono observa nas fotos vale mais que a leitura de um juiz.
- [x] Auxiliar `ref/navegador/captura.mjs`: imagem e erros de console de qualquer página do laboratório com o Chrome sem interface, para conferir o site quando as ferramentas de navegador não estão na sessão.
- [ ] Borracha da coroa v9 (pedidos dos 3 juízes): lingueta mais volumosa e alta; furos 1,5 a 2× com cratera; topo abaulado e cantos de borracha (2–3 mm); linha do molde saliente a meia altura e paredes verticais; abertura central menos hexagonal. Fotos que faltam: face de baixo, foto de cima sem inclinação e uma medição com paquímetro.

## Decisões e alternativas rejeitadas

O plano passou por quatro rodadas de crítica externa, a última com três avaliadores. As alternativas abaixo foram consideradas e rejeitadas.

| Alternativa | Decisão | Motivo |
| --- | --- | --- |
| Piloto do freio com ABS como primeiro experimento | Substituído | O ABS é controle antes da planta e mascara erros de modelo; virou a sequência E001 a E007 |
| Inventário dos 11 sistemas antes de experimentar | Substituído | O grafo cresce por experimento |
| Massas pelo 3D como via principal | Rebaixada a checagem opcional | Precisão ilusória; as massas concentradas viraram a via principal |
| Monte Carlo sobre todos os parâmetros desde o início | Invertido | Sensibilidade primeiro; Monte Carlo só com distribuições justificadas |
| Derivação por Kane para o D2 | Trocada | O artigo de Meijaard et al. dá as matrizes em forma fechada |
| Casca 3D completa e otimização gráfica cedo | Adiadas | Níveis L0 a L2 por experimento; otimizar só com gargalo medido |
| Abandonar o 3D e ficar só em gráficos | Rejeitado | Ver as peças no lugar é um dos objetivos originais; o esqueleto L0 entra desde a F1 |
| Fotogrametria de carenagem | Rejeitada | Peças pretas e brilhantes geram malha suja; e a moto real não é fotografada |
| Modelos 3D ou blueprints de terceiros | Rejeitados | Licença incerta e precisão desconhecida; não foi encontrado blueprint da NS200 |
| Veículo por raycast (estilo jogo) | Rejeitado | Não reproduz autoestabilidade, contraesterço, weave nem wobble |
| Motor de física com juntas (Rapier) | Rejeitado | Solver de restrições instável para multicorpos de moto; duas físicas divergiriam |
| Código gerado para WASM | Trocado | TypeScript escrito à mão e conferido contra o Python |
| Explosão global por fórmula linear | Rejeitada | Atravessa peças; trocada por explosão local com keyframes do grafo de precedência |
| Distribuição de peso medida em balança | Fora de alcance | A moto não é medida; o valor vira parâmetro estimado com sensibilidade |
| Retirar os manuais da Bajaj do repositório público | Não adotada | Decisão do dono, com o risco de remoção aceito |
| Avaliação didática com usuários e CEP | Removida | O projeto é de estudo pessoal e não será submetido |

## Andamento

Em 20/12/2026 o laboratório tem os dezenove experimentos, sete páginas de peças em 3D (F5) e a sensibilidade de todos eles, publicados em [raphaeldealmeida.github.io/moto/lab](https://raphaeldealmeida.github.io/moto/lab/). Pelos critérios de pronto do roteiro: F0 a F4 estão fechadas. F2 fecha pela regra desde que a E005 passou a rodar na moto testada, agora com dois dados de validação (0 a 100 e 0 a 60), com uma ressalva: no Monte Carlo o 0 a 100 publicado ainda fica abaixo do percentil 5. F5 cobre freio dianteiro, trem de força, direção, freio traseiro (P10.1), arrefecimento (P10.2), lubrificação (P10.3), elétrica (P10.4) e injeção (P10.5), e já tem erro de reprojeção registrado em 7 peças, na foto lateral do manual BR. Os pneus e o disco fecham dentro de 2 %; o garfo (2,8 %) e a tampa da embreagem falham; a pinça a foto não resolve; a balança foi calibrada nessa foto. F6 está pronta pelo critério: Monte Carlo com distribuições pela fonte, o D3 plano (E010, agachamento e mergulho) e o D3 em 3D (E011: direção revoluta, garfo, balança, monoshock pela foto e pneus como força, conferido contra Whipple no limite de pneu rígido) respondendo a perguntas de estudo, e a versão estável v1.0 marcada no Git.

| Data | Commit | Entrega |
| --- | --- | --- |
| 20/12/2026 | 446e253 | P11.1: pistão e biela no corte de giro, nova seção da E004 (só verificação, regra escrita antes): velocidade média do pistão de 17,2 m/s, acima do típico de série (8 a 15 m/s, Heywood); força de inércia de 10,2 kN (8,0 a 12,7), ~42 % da dos gases; massas e pressão de pico supostas (P28) |
| 20/12/2026 | 0402e39 | P13: olhais do monoshock procurados por script na casca de terceiros: ela não modela os olhais; 3 fatos foto-calibrados (ponta de baixo a 0,19 m do pivô, 9 cm acima da linha, eixo a 61°) pendem para os ~20 cm. Só verificação; a decisão fica na P05 |
| 20/12/2026 | 8f5e2e4 | P11.2: a E017 responde se o vento sozinho segura o líquido abaixo de 98 °C em plena carga sem a ventoinha (só verificação, regra escrita antes em a9ba404): em 6ª segura até 100 km/h, falha de 100 a 132 km/h; com a potência máxima, em nenhuma velocidade alcançável; em plano, até 124 km/h. A incerteza é toda do radiador suposto (P27) |
| 20/12/2026 | fe0c64c | P07: luz de óleo da E018 pela lógica do painel dos manuais (interruptor em ~0,9 a 1,1 bar, ícone só acima de 3500 rpm com o líquido entre 50 e 60 °C); o alerta no quente em marcha lenta deixou de acender. Validação fraca (regra escrita antes): 131 kPa a 60 °C e 3500 rpm, faixa RSS de 90,6 a 163,8 kPa contra 0,9 bar, passa por pouco |
| 20/12/2026 | 44eda1a | P10.5: injeção em 3D (página F5 · Injeção): 16 peças L1 com explosão (bomba Aisan com o regulador e o filtro de sucção, boia, mangueira de alta pressão, injetor, corpo de borboleta com borboleta, TPS, TMAP e motor de passo, luva, caixa do filtro, ECU, cabo do acelerador, cânister e válvula de purga), ligadas à E019 e à moto inteira; a página converte o consumo da E019 em gasolina por ciclo (~14 mm³ a 80 km/h) e enchimento do cilindro (~58 %) e compara com a vazão da bomba (~16 vezes mais). Arranjo pelo manual de serviço da FI (cap. 5) e pela nota de treinamento da FI USD; furo da borboleta e posições são suposições (P26). Só verificação: nada medido |
| 20/12/2026 | 54b708e | P10.4: elétrica em 3D (página F5 · Elétrica): 15 peças L1 com explosão (estator, rotor do magneto e tampa, regulador/retificador, bateria e caixa, relé de partida com o fusível principal, cabos, motor de partida, chicote, farol e painel), ligadas à E012 e à moto inteira; a página mostra a corrente do alternador, o consumo e o saldo da bateria pelo modelo da E012. Arranjo pelo diagrama de carga e pela figura do chicote da nota de treinamento da FI; estator e bateria com cotas de anúncio (confiança baixa), o resto suposição (P25). Só verificação: nada medido |
| 20/12/2026 | f337006 | P10.3: lubrificação em 3D (página F5 · Lubrificação): 14 peças L1 com explosão (tela, bomba trocoidal com válvula de alívio e engrenagem, filtro, galerias, bico do pistão, interruptor de pressão), ligadas à E018 e à moto inteira; a página mostra a pressão e a luz do painel pelo modelo da E018. Arranjo pelo fluxograma do óleo do manual de serviço (p. 7-4 e 7-5); filtro com as cotas do HF155 (anúncio); tela e bomba são suposições (P24). Só verificação: nada medido |
| 20/12/2026 | 4a9bb00 | P10.2: arrefecimento em 3D (página F5 · Arrefecimento): 13 peças L1 com explosão (radiador, ventoinha, termostato, bomba d'água, mangueiras, tubo em T, reservatório), ligadas à E017 e à moto inteira; a página anima o circuito pela simulação da E017. Arranjo pelo fluxograma do líquido do manual de serviço (p. 4-4); tamanho e posição do radiador são suposições (P23). Só verificação: nada medido |
| 20/12/2026 | 90ee644 | P10.1: freio traseiro em 3D (página F5 · Freio traseiro): 15 peças L1 com explosão, ligadas à E016 e à moto inteira; arranjo pela figura de mangueiras do ABS do Anexo C (escala pelo disco de 230 mm) e pela foto BR. Só verificação: nada medido. O link "peças em 3D" volta a aparecer nas páginas E010 a E019 |
| 20/12/2026 | v2.0 (941a2e7) | Versão estável marcada no Git: E001 a E019, F6 e F7 fechadas |
| 20/12/2026 | 941a2e7 | F7 leva 3 (regra escrita antes, commit 6648b97): E019 consumo na estrada, validação fraca. As três levas da F7 estão feitas |
| 20/12/2026 | ab08e78 | F7 leva 2 (regras escritas antes, commit 4a8ad10; só verificação): E016 freio traseiro, E017 arrefecimento, E018 pressão do óleo |
| 20/12/2026 | 71db98f | F7 leva 1 (regras escritas antes, commit 17f9c7c): E012 elétrica inconclusiva; E014 motor pelo ciclo passa fraco; E013 e E015 só verificação. Achado: a folga da corrente pede o pinhão na linha eixo–pivô, o que inverte a E010 |
| 20/12/2026 | 7907239 | Monoshock pelas fontes locais: montagem direta confirmada no catálogo, olhal a \~12 cm do pivô (conflito de plausibilidade registrado); a fonte errada (desgaste da corrente) saiu |
| 20/12/2026 | 9f552ee | D3 em 3D (E011): moto inteira não linear, conferida contra Whipple; wobble instável acima de \~142 km/h na base. Monoshock de montagem direta com o ponto da mola medido na foto |
| 20/12/2026 | aad8eea | Coroa de 40 dentes e garfo invertido de 33 mm conferidos na moto; a coroa sai das variações |
| 20/12/2026 | 30f569c | E005: Monte Carlo do 0 a 60 com os mesmos sorteios do 0 a 100; o publicado (4,11 s) fica dentro, no percentil 27 |
| 20/12/2026 | v1.0 (486f541) | Versão estável marcada no Git. F5: a foto do lado esquerdo foi tentada para achar o pinhão e não resolve (registrado) |
| 20/12/2026 | 9e8cfc4 | E005: segundo dado de validação (0 a 60 da Autocar, 4,11 s) passa pela regra escrita antes; pinça com 2 pistões e garfo de 33 mm confirmados |
| 20/12/2026 | 9e13ca6 | F6/D3: E010 agachamento e mergulho, modelo plano não linear com balança, garfo, corrente e pneus que descolam |
| 20/12/2026 | 4b3fb62 | F6: Monte Carlo com distribuições pela fonte (suposição uniforme, literatura normal, documento triangular), regra escrita antes |
| 20/12/2026 | dde2972 | F5: erro de reprojeção por peça na foto lateral do manual BR (página F5 · Foto); disco do lado direito e pivô da balança 15 cm mais para trás |
| 20/12/2026 | 686d2ae | E005 calibra e valida na moto testada (carburada, 145 kg): CdA 0,565 e o 0 a 100 passa pela regra |
| 20/12/2026 | b03d491 | Corte de giro de 10.500 rpm passa a oficial (estava no manual de serviço FI ABS) |
| 20/12/2026 | 1479d2d | Monte Carlo sobre as faixas dos fatos (regra escrita antes de rodar), com histogramas na página Sensibilidade |
| 20/12/2026 | d91a7c7 | Pneu com dado medido (roda travada com 67 % do pico), limite de stoppie no modelo da roda e ABS que não trava no molhado |
| 19/12/2026 | 0a5a037 | Sensibilidade um fator por vez nos nove experimentos; regra de validação em código (faixa RSS) |
| 19/12/2026 | 5e2a68e | E009: geometria de direção em 3D, trail no esterço e no mergulho do garfo |
| 19/12/2026 | 65a68d1 | F5: trem de força do pistão ao pneu em 3D, com dentes oficiais e corrente animada |
| 19/12/2026 | b9c1254 | F5: freio dianteiro no lugar em 3D, grafo de interfaces e procedimentos do manual |
| 19/12/2026 | 091d1e6 | Páginas, gráficos e cadernos das E002 a E008 |
| 19/12/2026 | 8bf5d7f | Modelos das E002 a E008 em Python e TypeScript, com fatos e testes |
| 19/12/2026 | e331720 | E001: rodadas 1 e 2 com resultado; rodada 3 aberta para previsão cega |
| 19/12/2026 | 5c4b7bb | F0: base de fatos com contratos, modelo de carga, referenciais, margens, caderno e CI |

**Validação (regra de docs/margens.md):** o valor publicado precisa cair dentro da faixa do modelo, montada com cada fato indo às pontas da sua faixa, um de cada vez, e os desvios juntos pela raiz da soma dos quadrados.

| Experimento | Publicado | Faixa do modelo (RSS) | Monte Carlo, 90 % | Veredito |
| --- | --- | --- | --- | --- |
| E003, frenagem de 80 a 0 km/h | 30,11 m | 26,1 a 32,3 m | 25,9 a 31,8 m | passou |
| E005, 0 a 100 km/h, na moto testada | 9,83 s | 9,57 a 13,67 s | 10,1 a 14,0 s (mediana 12,0) | passou; no Monte Carlo o publicado fica abaixo do percentil 5 |
| E005, 0 a 60 km/h, na moto testada | 4,11 s | 3,49 a 5,14 s | 3,7 a 5,4 s (mediana 4,4) | passou (modelo 4,18 s) |

Os testes de 0 a 100 e de velocidade máxima são da Pulsar 200NS carburada indiana (145 kg, 39/14). Calibração e validação rodam nela, não na Dominar BR (158 kg, 40/14).

**Cobertura de sistemas.** Cada sistema da moto, o nível em que está e se algum modelo dele foi validado por dado publicado.

| Sistema | Nível | Experimentos | Estado | Manutenção (N1) |
| --- | --- | --- | --- | --- |
| Carga e CG | N2 | E001 | só verificação (conta à mão) | — |
| Freio dianteiro e ABS | N2 + peças 3D | E002, E003, E006, E007 | validado: frenagem de 80 a 0 (E003) | freio dianteiro |
| Motor e trem de força | N2 + peças 3D | E004, E005, E014 | validado: 0 a 100 e 0 a 60 (E005); o ciclo da E014 passa pela regra, mas fraco | motor, câmbio, ignição, partida, escapamento |
| Direção e estabilidade | N2 + peças 3D | E008, E009, E011 | só verificação (Whipple; sem medida da NS200) | suspensão e direção, rodas |
| Suspensão | N2 | E010, E011 | só verificação | suspensão |
| Elétrica | N2 | E012 | validação inconclusiva: a faixa cruza 1500 rpm por 23 rpm; a base concorda | bateria e carga, luzes e painel |
| Embreagem | N2 + peças 3D | E013 | só verificação: perde 42 % até o limite de serviço; a margem absoluta não se sabe (molas supostas) | embreagem e corrente |
| Corrente | N2 + peças 3D | E015 | só verificação: a geometria da E010 estica a corrente; a folga pede o pinhão na linha eixo–pivô | embreagem e corrente |
| Freio traseiro | N2 | E016 | só verificação: trava a 0,35 g com \~178 N no pé (era 147 N com o mestre suposto de 12,7 mm; o catálogo UG2 dá Ø14 mm); ainda plausível, mas já no alto; a razão do pedal e o Ø do pistão da pinça seguem supostos | freio traseiro |
| Arrefecimento | N2 | E017 | só verificação: parado em marcha lenta, fica no limite de ligar a ventoinha (liga em 28 % dos cenários) e ela dá conta | arrefecimento |
| Lubrificação | N2 | E018 | validação fraca (P07): 11 kPa com o óleo a 110 °C, fora da janela do painel (alerta apagado); 131 kPa a 60 °C e 3500 rpm, acima dos 0,9 bar do ícone por pouco | lubrificação |
| Alimentação | N2 | E019 | validação fraca: 31,7 km/l a 80 km/h; os 41,1 km/l da Autocar ficam na ponta da faixa | alimentação |

Fora da tabela por não terem experimento, só manutenção: quadro e carenagem (tanque e carenagem; cavaletes e pedaleiras).

**Achados na construção:**

- Com a coroa de 40 dentes, a corrente de 108 elos fica cerca de meio elo curta: a relação oficial e a contagem de elos não fecham juntas.
- A pastilha de 42 mm não cabe no disco com raio efetivo de 133 mm; a altura passou a ser derivada (cerca de 33 mm).
- Na freada a 1 g o garfo comprime cerca de 86 mm, o cáster cai de 26,0° para 22,7° e o trail de 85 para 66 mm (rigidez do garfo estimada).
- O número de pistões da pinça, o fato que mais mudava a E002, ficou em 2 com duas fontes (catálogo BS IV e ficha da ZigWheels da versão FI ABS).
- O fator E da fórmula mágica dominava a E006. Agora ele sai de um dado medido ([Lambourn e Wesley, SAE 2010-01-0054](https://saemobilus.sae.org/papers/motorcycle-tire-road-friction-2010-01-0054): no seco, pico \~1,2 e roda travada 0,7 a 0,9). Com ele, a roda travada para 60 % mais longe que no limite (antes 6 %) e o ABS encurta a frenagem em 30 % no seco (antes ficava 1 % mais longo).
- O ABS didático deixava a roda travar 5 s no molhado, porque a velocidade de referência caía sempre a 1,3 g. Agora ela cai na desaceleração estimada pela pressão em que a roda escorregou.
- Com μ alto, o modelo da roda deixava a dianteira carregar mais que o peso da moto. Agora a carga para no peso total e a página avisa o stoppie.
- Um caso do ABS era caótico: mudar a entrada em 10⁻¹² trocava o número de ciclos. Casos assim saíram da comparação Python × TypeScript, sem afrouxar a margem.

## Pendências

### Fila em execução (decisão do dono, 01/01/2027)

Em subagentes, **até dois de cada vez**, cada um na sua worktree. Quando um acaba: conferir, juntar no `main`, testar tudo, publicar e começar o próximo, sem perguntar, só avisando. Pendência nova entra na posição que o efeito, o tamanho e a dependência dela pedirem diante de toda a fila, com o motivo escrito aqui. As paradas por falta de dado publicado ficam de fora.

| Ordem | Pendência | Situação | Não roda junto com |
|---|---|---|---|
| feitas | P99; P95; P60, P66, P65, P64, P67 e P51; P91, lote 2; P82, P102, P104 e P105; P100; P79; P53; P106 e P107; P109; P110; P92, grupo A; P101 e P103; P119; P116; P94; P120; P122; P114 e P118; P126; P127 | 01/01/2027 | |
| 1 | P121 · triângulo do câmbio, P111 · corrente, balança e pivô, e P112 · bomba d'água e cilindro mestre, um agente só. A P121 entra aqui porque o pinhão decide a linha da corrente e o pivô | em andamento, no CLI | P118 |
| 2 | P91, lotes 3 a 6 · o que ainda é da moto antiga | em andamento, por aqui | as que mexem na casca |
| 3 | P130 · cubo e platô, P113 · tensor, e P117 · filtro em linha (com navegador), um agente só. Adiantadas em 01/01/2027: não mexem nos arquivos das que estão rodando | em andamento, por aqui | P124 |
| 4 | P131 · esticador da corrente em caracol. Erro visto pelo dono em três telas, e curto de acertar; mexe no mesmo arquivo da balança que a P111, por isso vem logo depois dela | espera a 1 | P111 |
| 5 | P132 · altura do guidão na moto inteira, pista e fontes da direção. Erro visível, e a busca do batente serve à P128; o cilindro mestre está com a P112 | espera a 1 | P112 |
| 6 | P128 · quadro em 3D. Pedido do dono; espera o pivô da balança (P121 e P111) e a aula. Fica antes da P76, que apoia peças no quadro | etapa 1 (fotos do quadro nu, medidas e regra) em andamento, por aqui; a modelagem espera a 1 e a 2 | as que mexem na casca |
| 7 | P76 · banco, aba, para-lama e máscara, e P129 · acertos da casca vistos na P122, um agente só: mexem nas mesmas peças | espera a 6 | as que mexem na casca |
| 8 | P115 · aba do painel, tampa central e moldura da rabeta | espera a 7 | as que mexem na casca |
| 9 | P124 · dois enquadramentos, P123 · caixa de ar e P125 · traseira do tanque. Acabamentos que não travam nada | espera a 1 | |
| 10 | P133 · mola do garfo, um valor só. Muda pouco o que se vê, e mexe nos fatos e nos casos, que a P121 também refaz | espera a 1 | P121 |
| 11 | P108 · comprimir `detalhado/`. Fica por último porque precisa que ninguém esteja regravando arquivos dali | espera todas | todas as de 3D |

### Próximas tarefas (lista anterior à fila, ordem sugerida em 20/12/2026)

**P30 feita (21/12/2026)**, o catálogo da UG2 como base do catálogo por prancha. As 478 traduções foram reescritas na P31.

Ordem de execução, que não é a mesma da lista abaixo (essa está por efeito). Critério: primeiro o que já tem dado na mão ou destrava outras; depois a rodada de anúncios, que alimenta várias de uma vez; por último o que é longo ou depende de dado raro. Para começar uma sessão, diga ao agente o código ("faça a P05" ou `/pendencia P05`). Ao terminar uma, risque-a aqui e atualize a ordem.

**Plano para destravar (21/12/2026): `docs/plano-destravar.md`.** As pendências de dado travaram porque o dado não é público. O plano mede pela sensibilidade quanto cada dado que falta pesa (a altura do pinhão decide a E010 e a E015; o peso do dono, 88 % da E001), fecha por sensibilidade o que não muda conclusão e pede ao dono só fotos com folha A4, o peso e o consumo de tanque a tanque. Pede 4 decisões do dono (seção 6).

**Decidido em 24/12/2026: P05, cenário C.** Os cenários do monoshock estão prontos em `docs/lotes/p05-cenarios-monoshock.md` (A: olhal a 12 cm, como hoje; B: ~19 cm e 9 cm acima da linha, pela casca da P13). Dono decidiu em 21/12/2026 deixar como está (A) e escolher depois, de preferência com o que a P15 achar. E010 e E011 quase não mudam com a escolha; só a ficha do monoshock (mola ~457 N/mm contra ~154 N/mm). Nenhum fato foi alterado. **24/12/2026:** o desenho da balança, inclusive o da UG2, dá um cenário C (22 cm e 8 cm acima da linha: mola de 139 N/mm e 48 mm de curso). A mola estimada pelas fotos (105 N/mm, 65 a 155) e a inclinação do amortecedor contrariam o A. O dono escolheu o C, e os fatos mudaram.

1. **P18** rigidez e curso do garfo invertido de 33 mm (E009): manuais da FI USD e da UG2 e fichas publicadas. Esforço baixo. Pode correr em paralelo com as outras.
2. **P15** rodada de anúncios, com uma lista única: pinhão e tampa (P04), cilindros mestres e pinças (P02, P08), mesas do garfo com o offset (P19), radiador ou ventoinha com medidas (P27), pistão e biela com peso (P28), injetor e corpo de borboleta (P26), balança ou amortecedor com os olhais (P05). O Mercado Livre bloqueia navegador automático: essa rodada pede você com um navegador de verdade.
3. **P04, depois a P06 · decisão sua.** A altura do pinhão sai da P15; o agente monta os dois cenários da E010 × E015 e você decide.
4. **P08 e P02**: diâmetros dos cilindros e pinças e alavancas, com o que a P15 achar; refazer a E016 e a E002.
6. **P28**: diagrama p × V no modelo do ciclo da E014 (tira a pressão de pico das suposições) e as massas do pistão e da biela, se a P15 achar. Pode correr em paralelo com a 2.
7. **P16, depois a P11.3**: um teste de consumo com velocidade declarada, e a velocidade mais econômica por marcha (usa o p × V da 6).
8. **P19 de novo**: o service manual em inglês da FI USD, da UG2 ou da Kawasaki Rouser NS200 FI, que costuma trazer cáster e trail.

Fora desta lista por ora: P01, P03 e P17 (dado raro), P14 (refinamento artístico), P12 (lotes do catálogo, longa; boa para subagentes em paralelo), P20 a P26 (vão sendo resolvidas pela P15 e pela 10). A P29 foi feita em 21/12/2026 (`www.reddit.com` e `amazon.com.mx` consultados; `amazon.in` e `/dp/` de `amazon.com` com anti-bot, achados só em `docs/fontes-sites.md` sem fato novo).

### Lista por efeito

As pendências estão em ordem de efeito: as primeiras são os fatos que a sensibilidade apontou como os que mais mudam os resultados. Os itens marcados já foram feitos.

Cada pendência tem um código (P01 a P28). O escopo executável, os arquivos a ler e o critério de pronto de cada uma estão em `docs/pendencias.md` do repositório, e as regras para qualquer agente estão em `AGENTS.md`. Para executar uma, aponte o código ao agente: “faça a P10.1” (no Claude Code, `/pendencia P10.1`).

- [ ] P01 · E006 e E007: achar dados medidos do pneu de rua da NS200 (o estudo usado é de pneus esportivos); hoje o atrito de pico no seco e a razão travada/pico são os fatos que mais mudam as duas.
- [ ] P02 · E002: relação da alavanca da manete, diâmetros do cilindro mestre e dos pistões da pinça, atrito típico da pastilha.
- [ ] P03 · E005: reduzir a incerteza do que mais pesa no 0 a 100 (massa do piloto do teste, curva de torque, tempo de troca, inércia do motor, que em 1ª equivale a \~63 kg). Não há curva de dinamômetro publicada da NS200 atual. O corte de giro (10.500 rpm) agora é oficial, do manual de serviço FI ABS; o manual do proprietário indiano de 2026 não traz cáster, trail nem curso do garfo.
- [ ] P04 · E010: achar a altura do pinhão (`trans.angulo_balanca`). Ela decide se a traseira sobe ou abaixa na largada: a faixa vai de −23,5 a +9,7 mm, e o anti-agachamento da base é de 130 %.
- [x] P05 · Feito em 24/12/2026: o dono escolheu o cenário C. O olhal de baixo passa a 0,222 m do pivô e 0,083 m acima da linha, medido no desenho da balança (`ref/olhal_desenho.py`): o amortecedor encurta 48 mm para 120 mm na roda, com mola de 139 N/mm. Só verificação. Texto original: Monoshock: a montagem direta está confirmada (prancha 28 do catálogo), e o desenho põe o olhal de baixo a \~12 cm do pivô, o que faz a suspensão traseira amolecer 28 % ao comprimir. Mas aí o amortecedor só percorreria 26 mm e a mola teria \~460 N/mm, valores incomuns. Falta o curso do amortecedor ou uma foto da balança sem carenagem. O curso traseiro de 120 mm está em três fontes Bajaj. Pista da P13: com a ponta de baixo da casca (0,19 m, 9 cm acima da linha), curso de ≈ 45 mm e mola de ≈ 155 N/mm, perto do comum; falta decidir se a E010 e a E011 passam a usar isso.
- [ ] P06 · E010 × E015: decidir a altura do pinhão. A folga da corrente do manual só fecha com o pinhão na linha eixo–pivô (\~7,8°), não nos 3,4° estimados. Nessa altura, a traseira abaixa na largada em vez de subir. O achado depende do modelo de fio da folga e do pivô medido na foto.
- [x] P07 · E018: achar a pressão em que o interruptor de óleo fecha. Feito em 20/12/2026: o interruptor fica em ~0,9 a 1,1 bar e o painel só pisca acima de 3500 rpm com o líquido entre 50 e 60 °C (manual da FI, PDF p. 140; Service Station Manual, p. 215); a E018 segue essa janela, e o alerta no quente deixou de acender. Validação fraca: 131 kPa a 60 °C e 3500 rpm contra 0,9 bar, faixa RSS de 90,6 a 163,8 kPa (passa por 0,6 kPa). Texto original: Com o limite suposto (30 kPa), o modelo acende o alerta no quente, o que não acontece numa moto saudável. Pista achada na P10.3: o Service Station Manual (Anexo F do manual consolidado, diagnóstico) diz que a luz pisca com pressão abaixo de 1 bar só com o líquido a 55–65 °C e o motor acima de 3500 rpm, ou seja, a luz não é um limite fixo de pressão em marcha lenta.
- [ ] P08 · E016: achar os diâmetros do cilindro mestre e da pinça traseira e a alavanca do pedal (anúncio de peça ou catálogo).
- [ ] P32 e P34 · códigos e lojas: P32 parcial (21/12/2026): 17 códigos da UG2 com loja na Rota Peças (`lote15_rota.py`); o resto é a P34 (parcial: Mercado Livre BR rodado, 3 fichas a mais em `lote16_ml.py`; faltam ML CO/MX, Crosland, 99rpm, BikeAparts, MySpareMarket).
- [x] P51 · Fontes das 17 páginas de manutenção conferidas contra os PDFs: 56 divergências corrigidas em 251 itens, nenhuma de torque (01/01/2027).
- [x] P10 · 3D explodido nos sistemas que ainda não tinham peças em 3D, em L1, com explosão: freio traseiro (P10.1), arrefecimento (P10.2), lubrificação (P10.3), elétrica (P10.4) e injeção (P10.5), feitos em 20/12/2026. O que ficou sem fonte em cada um está na P22 a P26.
- [ ] P11 · F7, outras perguntas das levas (escolhidas para depois em 20/12/2026), cada uma como seção “Outras perguntas” dentro do experimento existente:
  - [x] P11.1 · E004/E014, motor: feito em 20/12/2026 (só verificação), seção nova da E004: no corte, velocidade média do pistão de 17,2 m/s (acima dos 8 a 15 m/s de série, Heywood) e força de inércia de 10,2 kN (8,0 a 12,7), ~42 % da dos gases; massas e pressão de pico supostas (P28). Pergunta original: no corte de 10.500 rpm, a velocidade média do pistão e as forças de inércia na biela ficam no típico de motores de rua? (esforço médio, só verificação)
  - [x] P11.2 · E017, arrefecimento: a partir de que velocidade o vento sozinho segura o motor abaixo de 98 °C em plena carga, sem a ventoinha? Feito em 20/12/2026 (só verificação): em 6ª segura até 100 km/h e falha de 100 a 132 km/h; com a potência máxima, em nenhuma velocidade alcançável; a faixa (75 a 162 °C a 100 km/h) é decidida pelo radiador suposto (P27). **Revisto pela P27 (24/12/2026):** em 6ª segura em qualquer velocidade.
  - P11.3 · E019, consumo: qual a velocidade mais econômica, por marcha? (esforço alto: pede o consumo específico variando com carga e rotação, tirado do modelo do ciclo da E014; validação fraca)
  - Páginas N1 de freio traseiro, lubrificação e alimentação: já estão na leva M1 aprovada.
- [ ] P12 · F8, catálogo de peças e modelo 3D completo: F8.0 (base) feita em 20/12/2026, commit c134439. Faltam 15 a 20 lotes por sistema, que podem ir para outros agentes. O lote 1 (trem de força) e o lote 2 (suspensão e quadro: pranchas 27, 28 e 40; 52 fichas e a página `#MAN/suspensao`, sem 3D novo nem lojas, com pendências) estão feitos, o lote 2 em 21/12/2026. O lote 3 (elétrica: pranchas 17, 23, 24, 56 e 56A; 71 fichas e a página `#MAN/eletrica`, sem 3D novo nem lojas) também, em 21/12/2026. O lote 4 (arrefecimento: pranchas 13 e 15 e itens da 3; 53 fichas e a página `#MAN/arrefecimento`, sem 3D novo nem lojas) idem, em 21/12/2026. O lote 5 (motor: pranchas 3, 4, 5, 6 e 7; 59 fichas e a página `#MAN/motor`, sem 3D novo nem lojas) idem, em 21/12/2026. O lote 6 (tampa do cabeçote, carcaças e lubrificação: pranchas 1, 11, 12 e 14; 62 fichas e a página `#MAN/lubrificacao`, sem 3D novo nem lojas) idem, em 21/12/2026. O lote 7 (alimentação e cabos: pranchas 19, 20 e 48; 45 fichas e a página `#MAN/injecao`, sem 3D novo nem lojas; a prancha 19 é do carburador da carburada) idem, em 21/12/2026. O lote 8 (roda dianteira, freio traseiro, farol e carenagem: pranchas 33, 37, 38 e 51; 78 fichas e a página `#MAN/freio_traseiro`, sem 3D novo nem lojas) idem, em 21/12/2026. O lote 9 (freio dianteiro e EVAP: pranchas 34, 35 e 21; 45 fichas e a página `#MAN/freio_dianteiro`, sem 3D novo nem lojas; o catálogo local é da carburada, sem ABS) idem, em 21/12/2026. O lote 10 (câmbio, escapamento, suportes do motor e protetor da corrente: pranchas 9, 10, 22, 26 e 49; 66 fichas e a página `#MAN/cambio_escape`, sem 3D novo nem lojas) idem, em 21/12/2026. O lote 11 (rodas e pneus, guidão, garfo B e painel: pranchas 32, 39, 40 A e 47; 45 fichas e a página `#MAN/rodas_guidao`, sem 3D novo nem lojas) idem, em 21/12/2026. O lote 12 (tanque, tampas, banco e lanternas: pranchas 42, 43, 44, 53 e 54; 88 fichas e a página `#MAN/tanque_luzes`, sem 3D novo nem lojas; o tanque da prancha 42 é o da carburada) idem, em 21/12/2026. O lote 13 (SAI, banco, pedaleiras, para-lamas, cavaletes, tampas do radiador e protetor inferior: pranchas 2, 25, 29, 30, 31, 41 e 50; 100 fichas e a página `#MAN/cavaletes_banco`) fecha as fichas de todas as pranchas da NS200 do catálogo local (sem 3D novo nem lojas); faltam a rodada de lojas e o 3D das peças principais. O freio dianteiro ficou para depois: o catálogo local é da carburada e não tem ABS, garfo invertido nem disco de 300 mm. Detalhes na seção Fases e ordem. Lote 17 (21/12/2026): das 116 principais com pendência de 3D, 14 já eram cobertas por outra geometria L1 (pendência reescrita) e 5 ganharam L1 novo (rolamentos do cubo e velas, `lab/src/pecas/lote17.ts`); faltam o grupo C (~55 peças simples com medida suposta) e o D (~25 bloqueadas). Lote 18 (grupo C, motor): 14 fichas do cabeçote e comando em L1 com cotas do manual de serviço (válvulas, molas, ressalto, anéis), que as pendências diziam não existir; faltam o resto do grupo C (elétrica, quadro, injeção, freios, direção, câmbio) e o D. Lote 19 (grupo C, elétrica e quadro): 19 fichas em L1 (piscas, lanterna, comandos, chave, CDI, bobinas, pedaleiras, cavaletes), todas com tamanho e posição supostos; o que a casca L0 já representa ficou de fora. Lote 20 (grupo C, injeção e freios): 5 fichas viraram "cobertas por" geometria existente e 2 interruptores de freio ganharam L1; carburador, torneira e filtro em linha ficam sem 3D (carburada). Lote 21 (grupo C, direção e câmbio): 8 fichas em L1 (manete e cabo da embreagem, tambor e garfos seletores, eixo e pedal do câmbio, protetor da corrente), tamanho e posição supostos; pernas do garfo ABS (convencional), tampa da embreagem e garfo convencional ficam sem 3D. Lote 22 (grupo C, resto do motor e pivô): 10 fichas em L1 (escape, silencioso, SAI, balanceador, neutro, trinco, eixo e agulhas do pivô). **Grupo C concluído**; o D (36 fichas, variante errada, carburada, fundidos, casca L0) segue sem 3D por motivo declarado em cada ficha. Lote 23: 17 cotas do manual de serviço (válvulas, molas, ressalto, balancim, cilindro, pistão, anéis, vela) viraram fatos, sem uso em modelo; corrigida a rosca da vela do lote 17 (era torque, não rosca). P34 (parcial): 99rpm, páginas de conjunto da NS200 USD Fork 2023 lidas no Chrome do dono: 52 dos 55 códigos UG2 sem loja confirmados no texto, 56 fichas com compra, imagem (vista explodida em 3D da loja, não foto da peça) e código "confirmado"; restam 96 principais sem compra. P34 rodada 2: Mercado Libre MX/CO achou os 3 códigos UG2 restantes (biela JF531007, chave JL401403, kit da pinça YJL04005); as 93 fichas sem compra só têm código da carburada/garfo convencional. Lote 24 (grupo D): roda livre da partida e tampa do tanque em L1 (suposição declarada); sensor de nível coberto pela boia; o resto do D segue sem 3D com motivo na ficha. P33 rodada 2: 1 fato novo (resistência do injetor, 12 ± 0,6 Ω); nenhuma cota de geometria achada para monoshock, injetor (vazão), borboleta, ventoinha, núcleo, pistão, biela e pinças.
- [x] P13 · Feito em 20/12/2026: a casca não modela os olhais nem a balança junto do pivô; a ponta de baixo do amortecedor fica a 0,19 m do pivô (0,16 a 0,22), 9 cm acima da linha pivô–eixo, eixo a 61° (3 fatos foto-calibrados, confiança baixa). Pende para os ~20 cm; a decisão fica na P05. Texto original: Medir os olhais do monoshock na casca de terceiros: o amortecedor aparece inteiro, com a mola vermelha. Isso pode resolver o conflito do olhal de baixo (12 cm pelo catálogo contra \~20 cm pela plausibilidade). Antes, conferir a fidelidade da casca contra a foto do manual BR.
- [ ] P14 · Borracha da coroa v9: lingueta mais volumosa e alta; furos 1,5 a 2 vezes maiores, com cratera; topo abaulado e cantos de borracha (2 a 3 mm); linha do molde saliente a meia altura e paredes verticais; abertura central menos hexagonal. Faltam fotos da face de baixo e de cima sem inclinação, e uma medição com paquímetro. Detalhes em docs/lotes/melhorias-p36.6.md.
- [ ] P15 · Rodada 9 em 21/12/2026: tampa do pinhão só tem códigos nos catálogos locais, sem cota; segue aberta. Rodada 1 em 21/12/2026 (5 buscas paralelas na web, ~130 leituras): sem cota nova; só códigos de peça e pistas (detalhe em `docs/pendencias.md`). Mercado Livre, eBay e Scribd bloqueiam o agente; a rodada 2 pede você com navegador de verdade. Escopo original: buscar em marketplaces (Mercado Livre, eBay, AliExpress, Boodmo, Amazon) anúncios com peças isoladas da NS200 que tragam cotas ou fotos com escala:
  - amortecedor traseiro: comprimento olho a olho e curso;
  - balança: foto lateral, para ver onde prende o olhal de baixo;
  - pinhão com a tampa;
  - tubos do garfo invertido de 33 mm.

  Cada cota achada entra como fato com o link do anúncio e confiança média. É o que resolve o conflito do monoshock e a altura do pinhão (E010).
- [ ] P16 · F7, alimentação: consumo publicado achado (Autocar India 2012: 41,1 km/l na estrada, 35,9 km/l na cidade) e usado na E019. Falta um teste com a velocidade declarada, para a validação deixar de ser fraca.
- [ ] P17 · E011: o wobble depende quase só do amortecimento da direção, que é suposto. A faixa dele leva o limite de 125 a 235 km/h.
- [ ] P18 · E009: rigidez do garfo invertido e curso real dele (hoje: 14 N/mm estimado e 130 mm do garfo convencional). Procurado em 21/12/2026 nos manuais locais e na web: sem constante nem curso do USD; só mola de 370 mm livres e 210 ml de óleo por perna (fatos novos, sem uso em modelo).
- [ ] P19 · E008 e E009: confirmar cáster e trail da versão com garfo invertido. Procurado em 20/12/2026 nos manuais locais e em ~20 fontes na web, sem achar; os 26° e 85 mm seguem da carburada. Nova busca em 21/12/2026, também sem achar. Próximo: service manual em inglês da FI USD, da UG2 ou da Rouser NS200 FI, ou o offset das mesas do garfo (P15).
- [ ] P20 · F5: reprojeção feita em 7 peças visíveis do lado direito; 21/12/2026: fotos do dono (rodada 3b: lado direito fecha, garfo passa, pinça e anel do ABS "a foto não resolve"; lado esquerdo reprova nas âncoras, mesmo com perspectiva (rodada 4, pneu dianteiro 2,7 %): foto esquerda encerrada, falta foto melhor); segunda foto independente (manual da Índia): garfo passa, pinça, tampa e anel do ABS "a foto não resolve"; as duas fotos do lado esquerdo do manual BR são em 3/4 e não servem. A foto do lado esquerdo (manual da Colômbia) foi tentada e não resolve: o pneu traseiro fica sob o para-lama e a sombra, e a corrente sob o protetor. Faltam uma foto melhor, para separar as duas explicações do garfo e conferir a tampa da embreagem, e as peças que a foto direita não mostra (coroa, pinhão, câmbio, ABS).
- [ ] P21 · Depois: páginas do catálogo carburado que valem para a versão injetada, vídeos de retífica.
- [ ] P22 · Freio traseiro: o eixo do pedal fica 6 cm mais alto na figura do Anexo C que na foto BR; pinça, mestre e reservatório só têm a figura como fonte. Faltam uma foto do lado direito com a pinça visível e os códigos da versão com ABS (2 mangueiras, roda fônica e sensor traseiros).
- [ ] P23 · Arrefecimento: o tamanho do radiador e da ventoinha e a posição do radiador e do reservatório são suposições (nenhum manual dá cota; nenhum anúncio com medidas achado). Faltam um anúncio com medidas ou escala, uma foto do lado direito sem a carenagem e os códigos da versão FI (o termostato e a ventoinha quase coincidem na leitura das pranchas).
- [ ] P24 · Lubrificação: a tela, os rotores e a engrenagem da bomba não têm cota (suposições); a posição do filtro e o lado do interruptor no cabeçote são supostos; a equivalência do filtro JG571014 com o HF155 (Ø41 × 69 mm) vem de anúncios, não da Bajaj; a válvula de alívio não tem pressão de abertura publicada.
- [ ] P25 · Elétrica: o catálogo local é da carburada (estator de 0,8 Ω); faltam os códigos da FI (estator, regulador, fusível de 30 A, chicote) e cotas de peça original do rotor, do regulador e do motor de partida; o comprimento da bateria (105 ou 150 mm) e as posições sob o banco são incertos. A E012 trata o estator como ligado em estrela, e o diagrama de carga da nota de treinamento da FI desenha um triângulo: conferir se muda a calibração.
- [ ] P26 · Injeção: o furo da borboleta (suposto igual aos 33 mm do carburador), a flange da bomba e as posições da bomba e da caixa do filtro são suposições; só a bomba tem código (JL171856, de anúncio, sem medidas). Faltam o código e a vazão do injetor (para converter a gasolina por ciclo em tempo de abertura), os códigos da FI das outras peças e confirmar se a bomba entra pelo fundo do tanque e se há filtro na linha. Pressão e vazão da bomba discordam entre o manual de 2014 e a nota de 2023.
- [x] P27 · Arrefecimento: radiador por ensaio publicado de uma moto de 175 cm³ (24/12/2026, só verificação). O vento passa a segurar o motor em 6ª em qualquer velocidade; a moto parada não mudou.
- [ ] P28 · Motor: massas do pistão e da biela (anúncio com balança ou catálogo) e a pressão de pico por um diagrama p × V no modelo do ciclo; hoje as três são suposições na P11.1.
- [x] P30 · feito (21/12/2026): `#CAT` abre o catálogo da UG2 FI ABS (55 pranchas, 969 itens, figuras `ug2-NN.jpg`), com seletor para a carburada; campo `catalogoUg2` nas fichas e 478 fichas novas (`u<prancha>.<item>`, nomes traduzidos por glossário, todos com `traduzir: revisar`). Traduções reescritas na P31 (sem a marca `traduzir: revisar`).
- [ ] P32 · Rodada de lojas com a lista da UG2: as fichas principais ainda sem loja (cerca de 80), começando pela Rota Peças (Brasil), que escreve "Dominar NS200" nos anúncios; foto e compra verificadas, `confirmado` só com anúncio que cita a variante. Roteiro em `docs/pendencias.md`.
- [ ] P33 (parcial: busca na web sem cota nova, nenhum fato mudou; falta o Chrome do dono) · Cotas pelos códigos da UG2 das peças que alimentam modelos: monoshock e balança (P05), furo da borboleta e vazão do injetor (P26), radiador e ventoinha (P27), peso de pistão e biela (P28), Ø dos pistões das pinças (P02, P08). Roteiro em `docs/pendencias.md`.
- [x] P35 · Navegação do site, com foco em quem visita (pedido do dono, 24/12/2026): página inicial em `/moto/` e a mesma barra em todas as telas, com Aulas (entender), Peças (ver), Manutenção (cuidar), Laboratório (testar a física) e Simuladores (planejar; câmeras é o primeiro de muitos). Catálogo e manutenção saem do laboratório. P35.1 (início, módulos e barra) e P35.2 (Simuladores, com o início em `/moto/`) e P35.4 (tema claro/escuro no site todo e desenhos animados no início) feitas em 24/12/2026. P35.3 feita no mesmo dia: 17 assuntos ligados entre aula, peça, manutenção e experimento (`comum/assuntos.js`). Roteiro em `docs/pendencias.md`.
- [x] P36 · Embreagem em 3D movida pela manete, teste do padrão "mecanismo vivo" (24/12/2026): no ar em `#F5-TREM/embreagem`, com corte, vista explodida e passeio. Platô e cubo refeitos no Blender; passou nos cinco critérios, com a forma em 3,67 de 5 por três juízes às cegas (mínimo 3,5). O platô sozinho ficou em 3,17. O padrão pode ser repetido nos outros sistemas quando o dono mandar. Só verificação.
- [x] P38 · Freio dianteiro como mecanismo vivo (24/12/2026): no ar em `#F5/pinca`. Forma em 3,67 de 5 por três juízes às cegas, na segunda rodada; a manete com cilindro mestre ficou em 3,00. Custo medido para decidir o trabalho em paralelo: cerca de 34 minutos e 7 agentes. Só verificação. Laudo em `docs/lotes/conferencia-p38-freio.md`.
- [x] P39 e P40 · Freio traseiro e suspensão traseira como mecanismos vivos (24/12/2026): no ar em `#F5-FREIOT/pinca` e `#F5-SUSPT`, feitos ao mesmo tempo por dois agentes e julgados por outros. Forma em 3,79 e 3,56 de 5 por três juízes às cegas. O encurtamento do amortecedor foi corrigido pela P05 no mesmo dia. Só verificação. Laudo e custo em `docs/lotes/conferencia-p39-p40.md`.
- [x] P41 e P42 · Lubrificação e arrefecimento como mecanismos vivos (24/12/2026): no ar em `#F5-OLEO/dentro` e `#F5-ARREF/dentro`, por dois agentes ao mesmo tempo. Forma em 3,75 e 3,60 de 5 por três juízes às cegas. Só verificação. Laudo e custo em `docs/lotes/conferencia-p41-p42.md`.
- [x] P43 · Termostato da E017 pelo manual (24/12/2026, só verificação): abre de 88 a 96 °C. O equilíbrio parado subiu de 89,8 para 94,6 °C; se a ventoinha liga, em quantos sorteios e as faixas da P11.2 não mudaram.
- [x] P44 · Moto parada na E017 (25/12/2026, busca sem resultado): nenhuma medida de moto parecida; os fatos ficam. A ventoinha só ligaria parada a 30 °C acima de ~340 g/h de gasolina ou com o radiador sem vento abaixo de ~7,4 W/K.
- [x] P48 e P49 · Câmbio e comando de válvulas como mecanismos vivos (24/12/2026): no ar em `#F5-TREM/cambio` e `#F5-TREM/valvulas`, por dois agentes ao mesmo tempo. Forma em 3,78 e 3,69 de 5 por três juízes às cegas, na terceira e na segunda rodada. Só verificação. Laudo e custo em `docs/lotes/conferencia-p48-p49.md`.
- [x] P50 · Divergências do câmbio e das válvulas (25/12/2026): ordem das marchas, corrente do comando (34/17 dentes, lado direito) e números da injeção corrigidos pelas fontes; distância entre os eixos e parafusos da placa seguem supostos e anotados.
- [x] P45 e P46 · Injeção e elétrica como mecanismos vivos (24/12/2026): no ar em `#F5-INJ/dentro` e `#F5-ELET/dentro`, por dois agentes ao mesmo tempo. Forma em 3,67 e 3,58 de 5 por três juízes às cegas. Só verificação. Corrigiram também erros das páginas antigas (estator, fusível, injetor e polia). Laudo e custo em `docs/lotes/conferencia-p45-p46.md`.
- [x] P47 · Fatos em que os manuais divergem (25/12/2026): estator sem efeito na conta, bateria de 150 mm pela ficha da Exide, pressão da bomba de 2,5 a 2,9 bar (aula 4 corrigida). A E012 segue com os 55 V da carburada: só com o farol, carregar em marcha lenta depende deles.
- [x] P37 · Raio dos discos da embreagem (25/12/2026): 55 mm por fora, de anúncio de disco paralelo; E013 revista, a margem absoluta não se sabe.
- [x] P52 · E013 e a embreagem da UG2 (25/12/2026): sem força de mola nem ângulo de rampa publicados, a UG2 não é modelada; a página diz por quê e mostra a força mínima de aperto (~840 N).
- [x] P54 · Partida elétrica como mecanismo vivo, o primeiro feito pela skill (25/12/2026): `#F5-ELET/partida`, só verificação.
- [x] P55 · Piloto de passeio melhor na partida (25/12/2026): passou nos quatro critérios; o dono compara as duas versões antes de repetir nos outros sistemas.
- [x] P56 · Alternador por dentro refeito no padrão da partida (25/12/2026): a primeira nova passou nos quatro critérios, mas o dono não gostou da estética. A segunda, dentro da moto translúcida e com o fio aceso (esboços aprovados por ele), não passou na comparação às cegas (2 de 6). O dono ficou com ela, com os seis diodos do regulador em 3D na cena 5: passou no entendimento e na comparação da cena 5 (5 de 6). Está sozinha em `#F5-ELET/dentro`.
- [x] P57 · Alternador por dentro (25/12/2026): painel do passo e gráfico ao lado da cena, e tela cheia com o assunto no centro e painel que recolhe. O dono decide se leva o arranjo às outras páginas.
- [x] P58 · Uma página só para a elétrica (25/12/2026): `#F5-ELET`, com três modos (Entender, Mexer, Desmontar), no lugar das três páginas, que saíram por escolha do dono. Laudo em `docs/lotes/conferencia-p58.md`. Em aberto: o Mexer é mais lento que a página antiga sem placa de vídeo.
- [x] P59 · Farol de LED da UG2 (25/12/2026): potência não publicada; a E012 segue com a H4 de 55 W e compara com LED suposto de 15 a 36 W. Em marcha lenta com tudo ainda descarrega, mas a ventoinha passa a pesar mais que o farol. Só verificação.
- [x] P60 · Marcha lenta da UG2 em 1500 ± 100 rpm; a E012 com farol de LED suposto passa a empate. Só verificação (01/01/2027).
- [x] P61 · A bateria no lugar dela (25/12/2026): sob o banco do piloto, inclinada, à frente do cânister; regulador, relé, ECU, fusíveis e cânister também reposicionados pelas figuras da nota de treinamento da FI e, na segunda volta, pelas fotos do dono: tudo atrás da carenagem, com teste. Só verificação: lugar lido em figura, sem medida na moto.
- [x] P62 · Molde das páginas de Peças (25/12/2026): `lab/src/ui/sistema/`, guia em `docs/molde-pecas.md`, laudo em `docs/lotes/conferencia-p62.md`. O dono escolheu a página nova do freio traseiro, que é a `#F5-FREIOT` (a antiga está no git, `7f24ded`). As outras páginas ainda não migraram.
- [x] P63 · Todas as páginas de Peças no molde (26/12/2026): freio dianteiro, suspensão traseira, trem de força, câmbio, válvulas, arrefecimento, lubrificação e injeção; as antigas ficam em `<rota>/legada`. Cada uma foi julgada às cegas (laudos `docs/lotes/conferencia-p63.1.md` a `p63.8.md`); no arrefecimento o entendimento falhou por uma resposta. Só verificação.
- [x] P64 · Óleo da válvula de alívio: nenhum manual diz o destino; um texto só em todo lugar, com a dúvida escrita (01/01/2027).
- [x] P65 · Bomba de gasolina com o código da UG2 (AA201375); filtro em linha com um texto só, desenho na P103 (01/01/2027).
- [x] P66 · Redução primária em 72/22; saídas mudam até 0,03 % (01/01/2027).
- [x] P67 · Ventoinha com a moto parada: três de três juízes entendem. Só verificação (01/01/2027).
- [x] P68 · Casca da moto como a UG2 (27/12/2026): modelo novo em `#MOTO`, com as quatro cores da Bajaj e a comparação com 14 fotos, e translúcido nas páginas de Peças. Passou na 2ª rodada de juízes, no limite. Só verificação; laudo `docs/lotes/conferencia-p68.md`.
- [x] P69 · Casca UG2, pedidos do dono (27/12/2026): farol numa peça só, tampa do tanque, setas, tampas laterais, escape, esticador, amortecedor, peças do raio X e tela cheia em `#MOTO`. A nota de forma ficou em 3,50 e a regra pedia mais: não cumprido. Só verificação; laudo `docs/lotes/conferencia-p69.md`.
- [x] P70 · Casca UG2, mecânica (28/12/2026): viga do quadro, motor, radiador, quilha, silencioso com torre, corrente, espelhos e tampa do tanque refeitos, com 74 fotos de anúncio nas fichas. Nota de forma 3,50 e dois de sete itens reprovados: não cumprido. Só verificação; laudo `docs/lotes/conferencia-p70.md`.
- [x] P71 · Casca UG2, corpo (28/12/2026): tanque, abas, máscara, grade, bancos e rabeta refeitos, mas **reprovados pela regra e fora do site** (um juiz empatou, nota 3,25, três de oito itens). O site segue com a casca da P70. Só verificação; laudo `docs/lotes/conferencia-p71.md`.
- [x] P72 · Casca UG2, seis correções (28/12/2026): rabeta com as lanternas na ponta, aba, almofada, grade, vão da bateria e bordas. Os três juízes preferiram a nova (12 a 0; nota 3,67), sete de oito itens; as costas do espelho reprovaram. Está no site, com a falha escrita. Só verificação; laudo `docs/lotes/conferencia-p72.md`.
- [x] P73.1 · Casca UG2, costas do espelho (28/12/2026): braço trapezoidal numa cava com sulco. Três sins em três e os três juízes preferem a nova; no site. Só verificação; laudo `docs/lotes/conferencia-p73-1.md`.
- [x] P73 · Casca UG2: para-lama, banco do garupa, aba, máscara e peso do arquivo (28/12/2026). Os três juízes preferiram as quatro peças novas; três passaram na forma, o para-lama reprovou (1 de 3). Arquivo de 12,3 para 8,7 MB, com os mesmos triângulos. No site, com a falha escrita. Só verificação; laudo `docs/lotes/conferencia-p73.md`.
- [x] P74 · Casca UG2: perna e braço do para-lama, queixo da máscara, bolha, aba e frente do banco (28/12/2026). Os três juízes preferiram as quatro peças novas, mas nenhum deu a forma como igual à real (0 em 12). No site, com a falha escrita. Só verificação; laudo `docs/lotes/conferencia-p74.md`.
- [x] P75 · Casca UG2: régua de julgamento no mesmo ângulo da foto, com nota (testada: serve), e quatro peças (28/12/2026). Para-lama (3,3) e bolha (3,0) novos, abaixo da meta de 3,5; banco e aba voltaram à forma da P74. Banco com trama procedural e luz de estúdio. Só verificação; laudo `docs/lotes/conferencia-p75.md`.
- [x] P77 · Tensor da corrente do comando por dentro (31/12/2026): é de rosca com fita de mola, pelas fotos do JC101034 e pelos manuais; em corte, com movimento, e separado em `#F5-TREM/valvulas`. Forma 3,83 na segunda rodada; interior suposto. Só verificação; laudo `docs/lotes/conferencia-p77.md`.
- [x] P78 · Tensor, anel O e junta na ficha do catálogo (31/12/2026): as mesmas malhas da página das válvulas, com links para a vista por dentro.
- [x] P80 · Catálogo: 3D das peças em volta do tensor (31/12/2026): comando, roda dentada, corrente, guias, rolamentos, trava, espaçador e parafusos, nas fichas da carburada e da UG2; só o que já estava modelado.
- [x] P90 · Moto inteira em 3D, ver de perto (31/12/2026): foco com dois cliques ou toques, zoom no cursor, seis botões de regiões, o que tapa vira vulto, e as rodas da P86 na casca (9,5 MB). Só verificação.
- [ ] P91 · Moto inteira em 3D só com peças da UG2: trocar os cerca de 4 % que ainda são da moto antiga (para-lama traseiro, tampas laterais, que são a P95, pedaleiras) e usar em "Peças por dentro" as 113 malhas detalhadas que já existem. Em sete lotes; o das rodas foi feito na P90; a capa do tanque, o tanque e a tampa da embreagem entraram em 31/12/2026. O lote 2 ("Peças por dentro" com as malhas prontas) foi feito em 01/01/2027: 132 das 206 peças.
- [ ] P92 · Catálogo: 3D detalhado para as peças que já têm foto: suportes do motor feitos (56JL0601 e 56JL0701, com as chapas do radiador) e as peças da embreagem da UG2 também (com os 30 dentes dos discos de aço corrigidos); a tampa da embreagem, o tanque interno, as tampas laterais e a capa do tanque também (as duas últimas abaixo da meta dos juízes); o grupo A acabou em 01/01/2027 com a tampa central, a moldura da rabeta, a aba do painel e os defletores do radiador; faltam 23 cuja forma já existe na moto inteira e 9 simples com uma foto só.
- [x] P94 · Capa do tanque refeita, 3,5 e 3,5 dos juízes, na meta (01/01/2027). Só verificação.
- [x] P95 · Moto inteira em 3D: tampas laterais da UG2 no lugar das antigas, com a viga e a borda do banco acertadas pelas fotos (01/01/2027). Silhueta igual; encontro com as vizinhas 3 e 3 dos juízes. Só verificação.
- [x] P96 · Moto inteira em 3D: ao separar as peças, a tampa da embreagem sai por fora de todas, com o mesmo espaço que há entre as outras, e a câmera acompanha a peça em destaque (31/12/2026). Só verificação.
- [x] P97 · Caixa do filtro de ar (DT581064) em 3D detalhado na injeção, na moto inteira e nas fichas, com vista explodida (01/01/2027). Forma 3,6; a tampa com duto ficou em 3,0, com o duto encurtado (P99). Só verificação.
- [x] P98 · Injeção: tanque detalhado da UG2 em todas as vistas, com bomba, sensor e gasolina no lugar (01/01/2027). Só verificação.
- [x] P99 · Debaixo do tanque: unidade do ABS, radiador e duto de ar acertados juntos pela nota de treinamento; nada mais se atravessa (01/01/2027). Tampa com o duto em 3,3, abaixo da meta (P101). Só verificação.
- [x] P100 · Arquivo da moto inteira comprimido sem perda, de 9,49 para 3,39 MB (01/01/2027). Só verificação.
- [x] P101 · Admissão inclinada 26°, duto sem o S; tampa com o duto em 2,97, abaixo da meta (01/01/2027). Só verificação.
- [x] P102 · Sensor de temperatura na face de trás do cabeçote, nas três telas (01/01/2027). Só verificação.
- [x] P103 · Filtro de gasolina em linha desenhado onde a prancha 41 mostra; código da UG2 em dúvida (01/01/2027). Só verificação.
- [x] P104 · Pino das pastilhas traseiras no lugar e sem o código errado (01/01/2027). Só verificação.
- [x] P105 · Passo da ventoinha com a temperatura de ligar marcada; três de três juízes (01/01/2027). Só verificação.
- [x] P106 · "Peças por dentro": óleo, termostato, escape, velas e bobinas no lugar que os manuais mostram; 104 pares que se tocam, todos com motivo (01/01/2027). Só verificação.
- [x] P107 · "Peças por dentro" com a balança, o amortecedor e o pinhão corrigido (01/01/2027). Só verificação.
- [ ] P108 · Comprimir os arquivos de `detalhado/` (65 para 28 MB) e fixar o sorteio das peças que somem de perto.
- [x] P109 · Tensor: vista da boca aprovada por três juízes, média 3,67 (01/01/2027). Só verificação.
- [x] P110 · Platô da embreagem refeito pela face que a foto mostra; juízes 3,5, antes 2,0 (01/01/2027). Só verificação.
- [ ] P111 · Linha da corrente, largura da balança e pivô.
- [ ] P112 · Tampa da bomba d'água e cilindro mestre dianteiro que entram em peças vizinhas.
- [ ] P113 · Tensor: acabamento do anel de trava, das garras e do fundo.
- [x] P114 · Molas da embreagem em copos, pela foto da UG2; cubo e platô abaixo da meta (P130) (01/01/2027). Só verificação.
- [ ] P115 · Tampa central, moldura da rabeta e aba do painel: subir à meta dos juízes.
- [x] P116 · Motor no lugar lido em sete figuras: virabrequim a 377 mm do chão e cilindro a 10° (01/01/2027); o câmbio ficou para a P121. Só verificação.
- [ ] P117 · Filtro em linha: código e cotas pelos anúncios que só abrem no navegador.
- [x] P118 · Embreagem assistida e deslizante em 3D: rampas, dois passos novos e controle; três de três juízes entendem só pela tela (01/01/2027). Só verificação.
- [x] P120 · Moto inteira: o endereço guarda a visão, com botão de copiar o link (01/01/2027).
- [ ] P121 · Triângulo do câmbio: medida melhor.
- [x] P122 · Lados da casca na altura das fotos; motor de dentro a 4,6 mm da carcaça (01/01/2027). Só verificação.
- [ ] P123 · Caixa de ar: o que é suposto e o acabamento da tampa.
- [ ] P124 · Dois enquadramentos: bomba d'água no arrefecimento e "Pistão" na lubrificação (os três nomes fora do quadro estão feitos).
- [ ] P125 · Traseira do tanque interno, que entra 5 mm na capa.
- [x] P126 · Direção por dentro em 3D, em `#F5-DIRECAO` (01/01/2027). Só verificação.
- [x] P127 · Aula 17, "Quadro e direção" (01/01/2027). Só verificação.
- [ ] P128 · Quadro em 3D, sozinho: perimetral (*Perimeter Frame*) e por que isso é bom, com os pontos de fixação e o caminho das forças.
- [ ] P129 · Casca: câmeras novas na comparação com a foto e quatro peças fora do lugar.
- [ ] P130 · Cubo e platô da embreagem: aba e cavidades.
- [ ] P131 · Esticador da corrente em caracol também fora da casca (um desenho só).
- [ ] P132 · Direção: altura do guidão na moto inteira, pista, roscas e fontes.
- [ ] P133 · Rigidez da mola do garfo: um valor só na Aula 16 e no E009.
- [x] P89 · Unidade do ABS (JR131984) em 3D detalhado, com suporte, guia e as quatro mangueiras nas ligações, nos dois freios, na ficha e na moto inteira (31/12/2026). Forma 3,83; lugar e caminho das mangueiras supostos; folga com o quadro não conferida. Só verificação; laudo `docs/lotes/conferencia-p89.md`.
- [x] P82 · Pinhão da página do câmbio com o passo da corrente 520 (01/01/2027). Só verificação.
- [x] P87 · Peças em volta das rodas (31/12/2026): rodas fônicas, sensores, disco traseiro, eixos de 15 mm e rolamentos de norma no lugar que as fotos e as pranchas mostram, sem colisão com a roda girando. Sensor e parafusos abaixo da meta dos juízes. Só verificação; laudo `docs/lotes/conferencia-p87.md`.
- [x] P79 · Tensor com garras grossas, fundo certo e lente da haste que não gira; a vista da boca não passou (P109) (01/01/2027). Só verificação.
- [ ] P76 · Casca UG2: banco e aba do tanque, vincos do para-lama e ombros da máscara.
- [x] P53 · Embreagem com as cotas publicadas dos discos; dentes do aço pela foto da UG2 (01/01/2027). Só verificação.

## Fontes

- [Motoo: Dominar NS200 2026, lançamento no Brasil](https://www.motoo.com.br/galeria/bajaj-dominar-ns200-2026-oficial-lancamento-preco-brasil/)
- [Motoo: galeria Dominar NS200](https://www.motoo.com.br/bajaj/pulsar-ns200/fotos/1600_1200/10517_2.html)
- [Simon et al. (2023), Actuators: realidade aumentada para serviço de motos](https://doaj.org/article/4e703f1762974743b53e0b970da85587)
- Manuais locais em `manuais/`: manual consolidado BR, catálogo de peças, manual de serviço Kawasaki carburado, Training Notes.
- Referências a levantar: Meijaard et al. (2007), benchmark de Whipple; Cossalter, *Motorcycle Dynamics*; Sharp e Limebeer; Pacejka, *Tire and Vehicle Dynamics*.
