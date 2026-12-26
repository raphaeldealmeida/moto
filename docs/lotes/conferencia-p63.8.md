# P63.8 · Injeção no molde: conferência

## O que a antiga tem, e onde está na nova

A antiga são duas telas, as duas em `lab/src/ui/f5inj.ts`: **G** = `#F5-INJ` (moto em volta, formas L1 de `pecas/injecao.ts`) e **D** = `#F5-INJ/dentro` (peças dos GLB `inj-*`, contas de `pecas/inj-viva.ts`, passeio de 6 passos). Valores citados: os de abertura (80 km/h em 6ª, 12 L), calculados pelas mesmas funções.

### Textos, links e sub-rotas

| Item da antiga | Onde fica na nova |
|---|---|
| G: título "Injeção no lugar, em 3D" e botão "Ver a injeção por dentro, em 6 passos" |Título único "Injeção por dentro" (molde). O botão das 6 etapas é o modo Entender |
| G: perguntas do caderno E019 (3): mm³ por ciclo a 80 km/h em 6ª (gota d'água ~50 mm³); 110 ml em 10 s é quantas vezes o que o motor queima e para onde vai o resto; quanto o cilindro enche de ar e se a borboleta está mais perto de fechada ou aberta |Mexer e Entender, abaixo da cena: "Perguntas para tentar antes" |
| G: nota do topo: formas L1, nada medido; fontes do arranjo (manual de serviço FI ABS, nota de treinamento FI USD, pranchas 19 e 20 da carburada); supostos (furo Ø33 mm, flange, posições); só a bomba com código (JL171856, anúncio); números da E019 (validação fraca), ângulo da borboleta é desenho; "arraste, role, clique; duplo clique centraliza" |"O que este desenho é, e o que é suposto" e "De onde vem cada medida". A frase "só a bomba tem código" saiu: entraram os códigos do catálogo UG2 (decisão 3) |
| G: frase sob a cena: "A X km/h em 6ª o motor gira a N rpm e pede P kW. O injetor solta V mm³ a cada 2 voltas, e o cilindro aspira E % do ar que caberia (carga parcial: a borboleta estrangula; acima de 85 %: perto da carga plena)" |Mexer: a frase virou os cartões "Os números" mais o bloco recolhível "Consumo e autonomia, por marcha" (frase e leituras de antes, com a velocidade de 50 a 130) |
| D: título "Injeção por dentro", botão "Fazer o passeio em 6 passos", link "a injeção na moto inteira" |Mesmo título; o link "injeção na moto inteira" saiu (é a mesma página; a antiga fica em `#F5-INJ/legada`) |
| D: perguntas (3): o que abre primeiro com o acelerador, ar ou gasolina; pressão sempre igual, como varia a gasolina; quantas vezes o injetor abre em duas voltas |"Perguntas para tentar antes", junto com as três da E019 |
| D: nota do topo: peças modeladas das fotos e do corte do manual; nada medido na moto; gasolina e ar da E019; tempos dependem de vazão suposta |"O que este desenho é, e o que é suposto" |
| D: frase sob os controles (3 casos): marcha lenta (borboleta quase fechada, ar pelo desvio); menor velocidade (pouco ar, injetor aberto pouco tempo); maior (mais ar, mais tempo) |Mexer: a mesma frase de três casos, sob os controles |
| D: links "Fichas: injetor, corpo de borboleta, bomba" (`#CAT/injecao.injetor`, `.corpo_borboleta`, `.bomba`); link `#E019` |Abaixo da cena: fichas e #E019 |
| Sub-rotas: `#F5-INJ`, `#F5-INJ/dentro` (abre já no passo 1). Vêm de `assuntos.js` (assunto `injecao`; passos das aulas, inclusive "Ver o injetor por dentro"; peças `ver(...)` de corpo, injetor, TPS, TMAP, bomba, motor de passo, ECU, caixa do filtro, coletor), `modulos.ts:81`, `pecas/todas.ts:29`, `grafo.json` (`sis.injecao`), `MAN/injecao` e o caderno E019 |`#F5-INJ` e `#F5-INJ/dentro` abrem a página nova no primeiro passo (que já é por dentro); antigas em `#F5-INJ/legada` e `/legada/dentro`. Links de fora não mudaram |

### Passeio de D (6 passos; o texto longo de cada um vai para "Saiba mais")

| Passo: o que mostra e afirma | Onde fica na nova |
|---|---|
| 1 "Dois caminhos, um encontro": corte pelo lado direito, 90 km/h; ar do filtro (à esquerda, fora do desenho) passa pela borboleta; gasolina do tanque, bomba, mangueira, injetor; jato logo depois da borboleta; entram juntos quando a admissão abre |Pergunta 1 (onde o ar e a gasolina se encontram), texto em "Saiba mais"; a 80 km/h |
| 2 "O que tem dentro do injetor": explodido em duas fileiras; agulha, tubo, sede, mola, placa com furinhos, filtro; bobina, conector, anéis, entrada da mangueira |Separar, "o injetor" (Entender/Mexer/Desmontar) e "O que tem dentro" abaixo da cena |
| 3 "A bomba mantém a pressão": motor gira a roda verde; puxa pela tela, empurra à mangueira; amarelo = solta, laranja = com pressão (2,5 a 2,9 bar); bomba manda mais que o gasto; regulador (lugar suposto) devolve a sobra |Pergunta 2 (a sobra volta ao tanque); o texto da pressão e do regulador no "Saiba mais" |
| 4 "A mola fecha, a bobina abre": corte do injetor; seta vermelha (mola), verde (bobina); alterna 70 e 105 km/h a cada 5 s; 4,3 ms e 11,4 mm³ contra 8,5 ms e 22,6 mm³; agulha real < 0,1 mm, desenhada 1,6 mm; vazão suposta 2,7 mm³/ms |Pergunta 3 (bobina abre, mola fecha). A alternância 70/105 km/h e os ms e mm³ passaram para a pergunta 5 (central) e para o modo Mexer |
| 5 "O acelerador mexe no ar": vista por trás/esquerda, corpo transparente; cabo, polia, borboleta, mola de retorno; regula só o ar; fios roxos (borboleta, ar, temperatura, virabrequim, oxigênio) à central, vermelho ao injetor; desvio de ar e motor de passo na marcha lenta (setas só em marcha lenta) |Pergunta 4 (o cabo move só o ar), com punho, cabo, polia e borboleta ampliada; os sinais à central viraram a pergunta 5; desvio de ar e motor de passo no "Saiba mais" e nas peças (o desvio aparece no caminho do ar em marcha lenta, sem seta própria) |
| 6 "Um jato a cada duas voltas": 4 tempos, 105 km/h, gráfico; marcha lenta 3,6 ms e 9,6 mm³, ciclo 86 ms; 105 km/h 8,5 ms e 22,6 mm³, ciclo 15 ms (jato ocupa mais da metade); jato com a válvula ainda fechada; gasolina espera no duto; ar quase parado com a válvula fechada; vela não desenhada; válvulas do manual da carburada, momento do jato suposto |Pergunta 6 (um jato a cada duas voltas), a 80 km/h (105 no "e se"); o gráfico aparece depois de responder e no Mexer. 3,6 ms e 8,5 ms nos textos e no gráfico |
| Botões "Anterior", "Próximo", "Sair", "Mexer sozinho" |Botões do molde (Anterior, Próximo, Sair do passeio) e os modos Mexer e Desmontar |

### Controles

| Controle | Onde fica na nova |
|---|---|
| G: "Velocidade constante (modelo da E019)", 50 a 130 km/h, passo 1, começa em 80 |Mexer, bloco "Consumo e autonomia": 50 a 130. O controle principal é 70 a 105 (decisão 9), com aviso acima de 105 na tabela de consumo |
| G: "Gasolina no tanque", 0 a 12 L, passo 0,5, começa em 12 |Mexer: "Gasolina no tanque" 0 a 12 L (nível e boia se movem) |
| G: "Vista explodida", 0 a 100 % (o contexto não se afasta; o jato some) |"Quanto separar", na barra da cena (molde) |
| G: "Marcha (define a rotação)": 6ª, 5ª, 4ª |Mexer, bloco de consumo: "Marcha" |
| G: caixa "Nomes das peças" |Mexer: "Nomes das peças" |
| G: "De onde olhar": lado direito, lado esquerdo, corpo de borboleta e injetor, bomba no fundo do tanque, de cima |"De onde olhar": direita, esquerda, admissão, por cima do tanque, de cima, moto inteira de lado |
| G: "Câmera lenta": 40 (padrão), 10 ou 200 vezes |Mexer: "Câmera lenta" 100 (padrão), 10, 40 ou 200 |
| G: "O que ver": tudo; caminho da gasolina; caminho do ar; sensores, ECU e comando; **EVAP** |"O que ver": tudo, caminho do ar, da gasolina, sensores e central, EVAP, tubo em corte, corpo, injetor, tanque e bomba, ciclo |
| G: clicar na peça ou no nome seleciona (realce e ficha; começa no injetor); duplo clique centraliza; arrastar gira, rolar aproxima no cursor |Do molde: clique na peça ou no nome abre a ficha; arrastar gira, rolar aproxima |
| D: "Velocidade mantida, em 6ª": marcha lenta (moto parada) e 70 a 105 km/h; começa em marcha lenta; a velocidade anda em rampa (30 km/h por s) |Mexer: o controle de velocidade, igual (rampa de 30 km/h por s) |
| D: "Momento do ciclo (duas voltas)", 0 a 720°, mostra o tempo (Admissão, Compressão, Queima, Escape); mexer para o motor |Controle "Momento do ciclo" sob a cena, com o nome do tempo |
| D: caixa "Motor girando" |Botão Pausar/Continuar sob a cena |
| D: "Vista explodida", 0 a 100 % (desliga o corte; some a gasolina) |"Quanto separar", com "todas as peças", "o injetor" ou "a bomba" |
| D: caixas "Nomes das peças" e "Cortar ao meio" (sem corte: tanque, cabeçote, corpo etc. translúcidos) |"Nomes das peças" no Mexer; o corte virou os três cortes do Desmontar e os "O que ver" em corte (os demais ficam translúcidos) |
| D: "O que ver": tudo; só o injetor; borboleta, sensores e central; bomba no tanque |"O que ver" |
| D: arrastar/rolar (interrompe o movimento de câmera); sem clique em peça |Do molde (com clique em peça) |

### Vistas, desenho e movimento

| Item | Onde fica na nova |
|---|---|
| G: chão quadriculado; contexto translúcido (carcaça, cilindro, pistão, biela, virabrequim, tanque, bateria, rotor do magneto), com virabrequim, rotor, pistão e biela em movimento |Moto translúcida do molde. Saíram o chão quadriculado e o contexto em formas simples (bateria, carcaça): o contexto agora é o modelo da moto e, de perto, o motor do GLB com virabrequim, biela, pistão e rotor em movimento |
| G: peças (16): tela, bomba com regulador, boia, mangueira, injetor, corpo, borboleta, TPS, TMAP, motor de passo, luva, caixa do filtro com snorkel e elemento, ECU, cabo do acelerador, cânister, válvula de purga e as mangueiras do EVAP |Peças detalhadas dos GLB, mais caixa do filtro, central, cânister e purga em forma simples (cinza). Snorkel e elemento do filtro são os da forma simples da caixa |
| G: pulsos amarelos na mangueira (velocidade pela vazão), pulsos azuis no duto do filtro (mais rápidos na admissão), gotas do jato só na admissão, injetor aceso nesse instante; borboleta abre pelo enchimento × 80°; braço da boia segue o nível |Trocados por contas de gasolina na mangueira, traços de ar e jato; a borboleta segue o regime; a boia segue o nível |
| D: corte com face hachurada (ficam inteiros agulha, mola, pinos, válvulas, regulador, sensores, rotor, roda da bomba); gasolina no tanque transparente; amarelo = sem pressão, laranja = com pressão |Igual no corte; cores de força agora são uma só (verde) e sinal é violeta |
| D: setas que andam (ar azul, gasolina amarela/laranja, cabo verde, sinais roxos, comando vermelho que só acende com a agulha aberta); setas do ar encolhem com a válvula fechada; duas forças na agulha; bobina acende; mola encurta; roda da bomba gira; cabo gira com a polia; válvulas, pistão, rotor de 23 dentes com falha; gotas que voam, esperam no duto, entram e viram névoa |Setas e traços em `ui/inj/cena.ts`; forças da agulha em verde dos dois casos; a roda da bomba gira; rotor na ponta do virabrequim |
| D: nomes com traço, por vista: geral (7), aberta (10), injetor (6), bomba (8), corpo (11), gráfico (3) |Nomes por história e por "O que ver" (`ui/inj/nomes.ts`) |
| D: câmera lenta fixa de 100 vezes |"Câmera lenta", 100 por padrão |

### Números, cartões, gráfico e fichas

| Item | Onde fica na nova |
|---|---|
| G, leituras: rotação e marcha (aviso "acima do corte: troque de marcha"); potência pedida (kW); consumo (31,7 km/l e ml/min a 80); gasolina por ciclo (14,1 mm³ e mg); ar por ciclo (139 mg = 58 % do cilindro); bomba livre × gasto (660 ml/min, vezes); autonomia (aviso abaixo de 3 L) |Mexer, "Consumo e autonomia, por marcha": as mesmas linhas |
| D, leituras: rotação; gasolina por ciclo; ar por ciclo com "que fração caberia"; tempo com o injetor aberto (vazão suposta); duração do ciclo; jatos por segundo; pressão usada (2,7 bar) |Mexer e "Os números de agora" |
| D, cartões: "O injetor fica aberto X ms por ciclo / neste instante aberto ou fechado"; "Entra em cada ciclo X mm³ de gasolina, com Y mg de ar; animação 100 vezes mais devagar" |Visor "Injetor aberto" (pergunta 5), frase e cartões de Mexer; o par "mm³ com mg de ar" está nas leituras |
| D, cartões do passo 5: borboleta de lado em duas velocidades ("pouco/bem aberta", mg de ar, ms), com a atual destacada |Mexer, abaixo dos cartões (as duas velocidades) |
| D, gráfico do passo 6: 4 tempos em 720°, barra do injetor e da válvula de admissão em marcha lenta e andando, eixo em voltas do virabrequim, linha do instante, legenda de cores |Mexer e, depois de responder, na pergunta 6 |
| G, ficha: nome, função, sistema, E019, nível, código, tabela de fatos com selo, conexões do grafo (31, com links para outras páginas) e "Agora" para: injetor, bomba, mangueira, tela (aviso < 3 L), boia (litros e autonomia), corpo e TMAP (ar por ciclo), borboleta (graus), TPS (0,49 a 4,48 V), ECU (rpm e injeções/s), caixa do filtro (L de ar por minuto) |Ficha do molde (fatos, grafo, "Agora" com os textos de antes) |

### Procedimentos, imagens, tabela de medidas

| Item | Onde fica na nova |
|---|---|
| G: seletor "Procedimento do manual" (`grafo.json`): tirar o corpo de borboleta (3 passos), tirar o injetor (3), tirar o tanque e a bomba / trocar o filtro de sucção (4); precedência, botão "fazer", montagem, recomeçar, fonte; as peças se deslocam |Desmontar: os três procedimentos, com as peças detalhadas |
| G, "Imagens de referência" (6): `pecas/injecao-localizacao.jpg`, `-sensores-atuadores.jpg`, `-bomba-aisan.jpg`, `-evap.jpg`, `catalogo/fotos/p20-filtro-ar.jpg`, `p19-carburador.jpg`, com legendas longas |"Imagens de referência" (as 6; pranchas 19 e 20 rotuladas como da carburada) |
| D, "Imagens de referência" (3): sensores-atuadores, bomba-aisan, localizacao |As três estão entre as 6 acima |
| D, "De onde vem cada medida": `COTAS_INJ` (23 linhas, selo manual / pela foto / suposto) e a nota das cores |"De onde vem cada medida", com a mesma tabela e uma nota sobre o que esta versão desenha |

## Contas e peças que a nova reaproveita

- `pecas/inj-viva.ts`: `regime(kmh)` l.71 (rpm, gasolina, ar, enchimento, tempo, ciclo, borboleta, vazão; 0 = marcha lenta); `KMH_MIN/MAX` l.64; `VAZAO_ABERTO` l.61; `VALVULAS`, `inicioJato`, `injetando`, `subida`, `gota`, `noDuto` l.79 a 135; `descida`, `tempoDoCiclo`, `movimento` l.141 a 147; `PARTES_INJ` l.34 (GLB, cor, explosão, quem anda); `poseInj` l.153; `posMolaInj`, `INDICE_MOLA_INJ` l.170; `caminhoCabo`, `CAMINHOS`, `JATO` l.190 a 214; `COTAS_INJ` l.219.
- `pecas/injecao.ts`: `refInjecao` l.51, `anguloBoia` l.84, `geometriaInjecao` l.92. Contexto de `geometriaTrem`, `bielaEm` (`trem-forca.ts`), `geometriaFreioD`, `geometriaEletrica`.
- `ui/f5inj.ts`: `agora()` l.139 (marcha e litros: consumo, potência, autonomia, corte; é a única conta que não está em `pecas/`; o teste da nova deve compará-la); `valorDaPeca` l.209 (textos do "Agora").
- GLB: `public/pecas/detalhado/inj-{injetor,corpo,bomba,motor}.glb` (`ref/blender/inj_ug2.py`). Testes atuais: `lab/test/inj3d.test.ts`, `injecao3d.test.ts`.
- Ficha e procedimentos: `mostrarFicha` e `procedimentos` em `ui/tres.ts` l.104 e 127; dados em `dados/grafo.json` e `dados/catalogo/injecao.json`.
- Os GLB não têm caixa do filtro, ECU no lugar real, boia ligada a nível, cânister nem purga como em G: para o EVAP, os procedimentos e a moto em volta, a nova precisa das formas L1 de `geometriaInjecao()`.

## Decisões antes de construir

Ordem das fontes: UG2, depois o painel anterior ao TFT (manual de serviço FI ABS e nota de treinamento), depois a carburada, rotulada. O que diverge ou é suposto, e tem de ser dito na página (não mudar conta nem fato: relatar).

1. **Marcha lenta diverge.** O manual da UG2 (PDF p. 11) e a nota de treinamento dão 1500 ± 100 rpm; o fato `motor.rot_marcha_lenta` usa 1400 ± 50 (manual de serviço FI ABS), contra a ordem das fontes. Ele move `regime(0)` (1.400 rpm, ciclo de 86 ms). Sugestão: manter a conta, dizer os dois valores e abrir pendência.
2. **Filtro de gasolina em linha.** O plano de manutenção da UG2 (PDF p. 49, itens 6 e 7) manda trocar a cada 15.000 km e olhar as mangueiras de engate rápido; o manual de serviço FI ABS (p. 52-53) mostra filtro e regulador numa junta T fora da bomba. Nenhuma das telas desenha o filtro, o catálogo de peças da UG2 (seções 18 e 41) não o lista, e D põe o regulador dentro do módulo (suposto). Dizer isso; não afirmar onde o filtro fica.
3. **Texto antigo vencido:** G diz que o catálogo local é da carburada e que só a bomba tem código (JL171856, de anúncio). Há o catálogo da UG2 (2026-03): bomba AA201375, corpo JL611204, injetor JG611007, motor de passo JG611206, TMAP JG351805, TPS DT351803, filtro de ar DT581064 / elemento DT581062, sensor de nível JL402602. Não repetir a frase; o `grafo.json` segue com JL171856 (relatar). As pranchas 19 e 20 nas imagens são da carburada: rotular.
4. **Pressão:** 2,5 a 2,9 bar (manual de serviço); a nota se contradiz (3,5 bar e 2,5 kg/cm²). **Vazão em 10 s:** 110 ml (nota) contra 180 ml (manual de serviço).
5. **Filtro de ar:** UG2 e manual BR, 20.000 km; manual de serviço FI ABS, 10.000 km.
6. **Momento do jato é suposto** (acaba quando a admissão começa; voo de 2,5 ms). A resposta "válvula fechada" da Q5 depende disso: dizer. "Um jato a cada duas voltas" é de documento (nota de treinamento, P0107).
7. **Também suposto:** vazão do injetor (2,7 mm³/ms; todos os tempos dependem dela), furo de 33 mm, tamanho do injetor e da flange, quatro furinhos, lugar do regulador, ângulo da borboleta (desenho), gasto em marcha lenta (3,5 kW, não vem da E019), curso das válvulas. Os ângulos das válvulas são do manual da **carburada**. A moto tem 4 válvulas e o desenho mostra uma de cada; a vela não está desenhada.
8. **Exagero do desenho:** a agulha anda 1,6 mm (real < 0,1 mm, mais de 16 vezes); o rotor está fora do lugar.
9. **Duas faixas de velocidade.** G vai de 50 a 130 km/h, D de 70 a 105. Acima de ~105 a conta pede mais ar do que cabe no cilindro (G chega a mostrar bem mais de 100 %). Na nova, usar 70 a 105, ou avisar acima disso.
10. **E019 é validação fraca** (31,7 km/l a 80 km/h contra 41,1 da Autocar India, na ponta da faixa): os mm³ por ciclo herdam isso. Nada da página é "validado".
11. **EVAP e procedimentos só existem em G**, e o explodido do injetor só em D: a página única precisa dos dois.

## Resultado (26/12/2026)

| Critério | 1ª rodada | 2ª rodada |
|---|---|---|
| Três juízes acertam as cinco perguntas | passou: 15 de 15 | **passou**: 15 de 15 |
| Comparação às cegas, ao menos 5 de 6 | passou: 6 de 6 | **passou**: 6 de 6, nas duas ordens |
| Acabamento, no máximo 0,3 abaixo da elétrica | **reprovou**: 3,00 contra 3,58 | **passou**: 3,92 contra 3,33 |
| 390 px, ao menos metade dos quadros/s da antiga | 30,1 contra 30,2 | medido por quem construiu; os dois no teto de 30, a medida não separa o custo |
| Colisão, números iguais, inventário | passou, por quem construiu e pelo teste próprio | idem |

**O que mudou entre as rodadas.** Só o acabamento reprovou ("corte chapado, sem sombra nem material", "injetor minúsculo e lavado"). Os cortes passaram para três quartos, com sombra de contato, face cortada mais clara que o resto, lente no injetor, setas e fios finos; na central, os sensores que mudam acendem antes do tempo subir. A imagem de acabamento (`bonita.png`) passou do passo 2 (tanque) para o passo 1 (tubo, com o jato saindo): é um quadro da página, mas a troca pesa na nota e as duas rodadas não são a mesma foto.

**Consertado depois de julgar (não rejulgado).** No passo 6, o quadro marcava "Escape" enquanto enchia a barra da 1ª volta: as barras contavam do começo da história, e os nomes, do começo do ciclo. Agora os dois contam do começo da admissão.

**Como foi julgado.** Nove juízes sem contexto por rodada. A antiga tem 15 tiras e a nova, 6.

**Críticas que ficaram:** não há uma cena única do tanque ao cilindro; no passo dos sensores as peças ficam pequenas, os fios são muitos e não se vê como cada leitura vira tempo; no 390 px o corte dos passos 1 e 6 encosta nas bordas.
