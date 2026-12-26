# P63.7 · Lubrificação no molde

## O que a antiga tem, e onde está na nova

Levantado antes do código, de `lab/src/ui/f5oleo.ts`, `pecas/lubrificacao.ts`, `pecas/oleo-viva.ts` e `modelos/lubrificacao.ts`. São duas telas: a geral (`#F5-OLEO`, peças L1 geradas em código, sem passeio) e a de perto (`#F5-OLEO/dentro`, GLB do Blender, passeio de 6 passos).

### Tela geral, `#F5-OLEO`

| Na antiga | Na nova |
|---|---|
| Título "Lubrificação no lugar, em 3D" e botão-link "Ver a bomba de óleo por dentro, em 6 passos" || Título "Lubrificação por dentro"; o botão-link sai: é uma página só, e o passo 2 é o de dentro (`/dentro`) |
| Quadro "Antes de mexer, responda no caderno" (`experimentos/E018-pressao-do-oleo.md`, perguntas 4 a 6) || Bloco "Três perguntas para tentar antes", que diz onde responder no caderno |
| Pergunta do caderno: por que a tela antes da bomba e o papel depois || Mesmo bloco, pergunta 1; o passo 3 também a responde |
| Pergunta do caderno: por que o interruptor fica no cabeçote e não na saída da bomba || Mesmo bloco, pergunta 2; a "Saiba mais" do passo 6 responde |
| Pergunta do caderno: o que a válvula de alívio faz com óleo frio e giro alto, e por que não muda a conta da E018 em marcha lenta || Mesmo bloco, pergunta 3; passo 5 |
| Nota: geometria L1 gerada dos fatos; arranjo do manual (p. 7-2, 7-4, 7-5) e pranchas 3, 11, 12 e 14 || "O que este desenho é, e o que é suposto"; o desenho agora é o dos GLB, e a geometria L1 da geral só sobra nas galerias depois do filtro e no interruptor |
| Nota: filtro com as cotas do HF155 (Ø41 × 69 mm); tela, rotores e engrenagem são suposições; galerias são furos, o desenho só mostra o caminho || Mesma nota: cotas do HF155, suposições e "o desenho só mostra o caminho" |
| Nota: pressão pela E018 (validação fraca, P07), com link; lógica da luz (abaixo de 0,9 bar, só acima de 3500 rpm, líquido de 50 a 60 °C tomado igual ao óleo) || Mesma nota e "Saiba mais" do passo 7 |
| Nota de uso: arrastar, rolar, clicar na peça, duplo clique centraliza || Mesma nota |
| Contexto translúcido: carcaça, cilindro, virabrequim, embreagem, eixo de entrada, pistão e biela (do trem de força); grade do chão || Moto inteira translúcida e peças do motor (cilindro, cabeçote, virabrequim, pistão, biela); a embreagem é a engrenagem dos GLB; sem grade de chão |
| Peça: tela do óleo || Peça do GLB (alojamento, gaiola, malha) |
| Peça: tampa da tela (bujão de dreno, sextavado de 18 mm) || Peça do GLB (tampa da tela); o sextavado L1 não vem, fica o do GLB |
| Peça: bomba (corpo, rotor de fora, rotor de dentro, braço da válvula) || Peças do GLB (corpo, rotores); o "braço da válvula" é o tubo do corpo |
| Peça: válvula de alívio (pistão e mola, parados) || Peças do GLB, agora com o pistão que anda |
| Peça: engrenagem da bomba (34 dentes desenhados) e eixo || Peça do GLB (35 dentes) e trava; o eixo é o do rotor |
| Peça: filtro de papel || Peça do GLB (papel, tampas, boca) |
| Peça: tampa do filtro (2 orelhas, anel O) || Peça do GLB (tampa, anel O, 2 parafusos) |
| Peça: galeria de sucção (tela → bomba) || Canais sólidos de óleo da tela à bomba |
| Peça: galeria de recalque (bomba → filtro) || Canais sólidos da bomba ao filtro |
| Peça: passagem ao virabrequim pela tampa da embreagem || Tubo até a ponta do virabrequim, caminho aproximado |
| Peça: subida ao cabeçote || Tubo ao cabeçote (mesmos pontos L1) |
| Peça: passagem ao câmbio, na carcaça esquerda || Tubo ao eixo de entrada do câmbio |
| Peça: bico que esguicha óleo no pistão, com o ramal || Tubo do bico até embaixo do pistão |
| Peça: interruptor de pressão (rosca, sextavado, contato, terminal) || Mesma forma L1, no fim da subida |
| Movimento: virabrequim, pistão, biela, cesta da embreagem (ao contrário), engrenagem da bomba e os dois rotores (o de fora a 4/5) || Os mesmos movimentos, pelos ângulos de `giroOleo` (razão 0,63, dentes), com o virabrequim e a biela em 3D |
| Contas de óleo (bolinhas) correndo pelas galerias e pelo bico; velocidade proporcional à rotação; tom escuro a frio e claro a quente; somem com a galeria isolada; seguem a explosão || Não vêm as bolinhas: o óleo acende em ordem (passos 3 e 6), com setas nos cortes; duas cores, sujo e limpo, no lugar de frio e quente. A explosão esconde o óleo |
| Interruptor aceso em vermelho quando a luz pisca || Não vem: nenhum controle chega a esse caso (decisão acima) |
| Controle "Temperatura do óleo", 20 a 130 °C, começa em 110 || Controle no painel "Mexer", 20 a 120 °C, começa em 80 |
| Controle "Rotação do motor", 1000 a 4000 rpm, começa na marcha lenta (1400) || Controle "Rotação do motor", 1000 a 9500 |
| Controle "Vista explodida", 0 a 100 % (todas as peças do óleo se afastam; o contexto não) || "Separar bomba, tela e filtro", 0 a 100 % (engrenagens junto; a moto e o óleo somem) |
| Caixa "Aquecer o óleo de 25 a 110 °C" (varre a temperatura, 5 °C por segundo; avisa que não é o tempo real) || Passo 7 (20 a 110 °C) e o botão "Muito quente"; a caixa de varredura não vem |
| Caixa "Nomes das peças" (sempre: bomba, filtro, tela, interruptor, subida ao cabeçote, engrenagem da bomba; os outros só de perto; o da selecionada sempre) || Caixa de nomes do molde, no painel "Mexer"; os nomes mudam com o que se vê |
| "De onde olhar": lado direito (inicial), lado esquerdo, bomba de perto, por baixo (tela e filtro), interruptor no cabeçote || Lista "De onde olhar": lado, motor direito, motor esquerdo, por baixo, interruptor; "bomba de perto" é "O que ver" |
| "Câmera lenta": 20, 100 (inicial) ou 500 vezes; vale para o giro, a pressão segue a rotação real || Não vem a escolha: 100 vezes mais devagar, fixo, dito na "Saiba mais" do passo 1 |
| "O que ver": tudo; o caminho do óleo; tela, bomba e filtro; bomba, válvula e interruptor (o resto fica translúcido) || "O que ver": caminho no motor, engrenagens, rotores, válvula, tela-bomba-filtro, filtro |
| Leitura: temperatura do óleo || "Os números de agora" |
| Leitura: rotação, com aviso "fora dos 1300 a 1500 do teste: extrapolação linear" || "Os números de agora", com o aviso "fora dos 1.300 a 1.500 do teste" (sem as palavras "extrapolação linear") |
| Leitura: viscosidade (SAE 20W-50), em cSt || "Os números de agora" |
| Leitura: pressão no interruptor (E018), em kPa, sem válvula || Manômetro (bar) e "Os números de agora"; com e sem válvula |
| Leitura: teste do manual, 80 kPa (60 a 100), 50 °C e 1400 rpm || "Os números de agora": 1,0 ponto publicado (0,8 bar usado, faixa 0,6 a 1) |
| Leitura: luz de óleo no painel, apagada ou piscando || "Os números de agora" |
| Frase sob a cena, caso normal: a bomba empurra pela tela, filtro e galerias; a pressão é a resistência das folgas || Frase do painel "Mexer" (válvula fechada, todo o óleo vai ao filtro); a descrição longa está na "Saiba mais" do passo 7 |
| Frase: pressão baixa fora da janela, por isso a moto quente em marcha lenta não acende a luz || Frase "óleo quente e giro baixo" e "Saiba mais" do passo 7 |
| Frase: luz piscando na janela (com os valores atuais dos fatos, nenhum ajuste dos controles chega a este caso) || Não vem como frase (estado inalcançável); a leitura "Luz de óleo no painel" mantém o caso |
| Clicar na peça ou no nome: realce e ficha; duplo clique centraliza || Igual, pelo molde |
| Ficha: nome, função, sistema, experimento E018, nível, código, tabela de fatos com selo, conexões do grafo (21 no sistema) com links para peças daqui e de outras páginas || Ficha do molde, a mesma |
| Ficha, "Agora": bomba (rpm dos rotores e % da vazão do teste) || "Agora": rpm dos rotores; o "% da vazão do teste" não vem |
| Ficha, "Agora": engrenagem da bomba (rpm, sentido, voltas por volta da embreagem; diâmetro suposto) || "Agora": rpm, sentido e voltas por volta do motor; a nota de diâmetro suposto está na tabela de medidas |
| Ficha, "Agora": interruptor (pressão, limite, dentro ou fora da janela) || "Agora": pressão, limite e janela |
| Ficha, "Agora": válvula ("fechada no desenho: a E018 não a modela") || "Agora": aberta ou fechada, com a abertura suposta (a conta agora tem a válvula) |
| Ficha, "Agora": galerias (pressão única no circuito); sucção e tela (abaixo da pressão do cárter); filtro (viscosidade) || "Agora": os mesmos textos |
| Procedimento "Trocar o filtro de óleo" (2 passos, com precedência, peças que saem, lista de montagem com torque 6,9 N·m, fonte) || Modo "Desmontar", o mesmo procedimento |
| Procedimento "Limpar a tela do óleo" (2 passos; 8,8 N·m; 1,2 L, 1,4 L com motor seco) || Modo "Desmontar", o mesmo procedimento |
| Procedimento "Retirar a bomba de óleo" (3 passos, inclui conferir a válvula com um palito; 11 N·m) || Modo "Desmontar", o mesmo procedimento |
| Imagem: fluxograma do óleo, manual p. 7-4 (`pecas/lubrificacao-fluxo.jpg`) || "Imagens de referência" |
| Imagem: prancha 14, bomba || "Imagens de referência" |
| Imagem: prancha 11, carcaça direita e filtro || "Imagens de referência" |
| Imagem: prancha 12, carcaça esquerda, tela e bico || "Imagens de referência" |
| Imagem: desenho cotado do HF155 || "Imagens de referência" |

### Tela de perto, `#F5-OLEO/dentro`

| Na antiga | Na nova |
|---|---|
| Título "Bomba de óleo por dentro"; botão "Fazer o passeio em 6 passos"; link "o caminho do óleo no motor inteiro" || Título único; sete perguntas no modo "Entender" |
| Passeio que começa sozinho ao abrir, com Anterior, Próximo, Sair e "Mexer sozinho" || O modo "Entender" abre no passo 1 (em `/dentro`, no passo 2), com Anterior, Próximo, Sair e "Mexer sozinho" do molde |
| "Tente responder antes de mexer": o que faz a bomba girar; o que acontece com o espaço entre os rotores; por onde a pressão escapa com óleo frio (estas três não estão no caderno) || Bloco "Três perguntas para tentar antes"; as três também são os passos 1, 2 e 5 |
| Nota: peças pelas fotos do manual e do catálogo, nada medido; tamanho, interior da válvula e canais supostos; pressão da E018 || "O que este desenho é, e o que é suposto" |
| Peças da bomba: corpo, rotor de fora, rotor de dentro, engrenagem, trava, pistão, mola (refeita quando encurta), arruela, 3 parafusos, 2 guias, face do motor com os dois rasgos || Mesmas peças dos GLB |
| Peças do trem: engrenagem do motor e da embreagem || Mesmas peças dos GLB |
| Peças do filtro: alojamento, boca de borracha, tampa da boca, papel em pregas, tampa cega, anel O, tampa, 2 parafusos || Mesmas peças dos GLB |
| Peças da tela: alojamento, gaiola, malha de arame, tampa || Mesmas peças dos GLB |
| Óleo sólido em três cores: puxado (azul), empurrado (laranja), limpo (amarelo), nos rasgos, canais, filtro, tela e válvula || Sólidos em duas cores (sujo marrom, limpo amarelo); azul e vermelho só para o vão que cresce e o que encolhe |
| Óleo nos cinco vãos, refeito a cada quadro, azul quando o vão cresce e laranja quando encolhe || Mantido, nas mesmas cores de vão; nos cortes da linha os vãos ficam marrons |
| Óleo que ocupa o lugar do pistão quando a válvula abre || Mantido |
| Setas (cones com borda branca) que andam pelos caminhos; conjuntos diferentes em cada corte || Fitas paradas sobre o caminho, que aparecem depois que o óleo chega; não andam |
| Setas do sentido do giro: motor, embreagem e bomba || Arcos com seta nas três engrenagens, com marcas de tinta |
| Setas que atravessam o papel de fora para dentro || Fitas brancas de fora para dentro e pelo meio |
| Setas que levam o óleo nos vãos; setas da válvula (escapa e retorna), só quando ela abre || Não há setas nos vãos (a cor e o medidor mostram); válvula: setas de força (óleo, mola) e fita de retorno acesa até a entrada |
| Ponta amarela grande no fim do tubo do óleo limpo || Não vem: a saída do filtro tem a própria fita |
| Contorno tracejado dos dois rasgos, atrás dos rotores, e contorno preto do vão acompanhado || Mantidos |
| Giro: 100 vezes mais devagar, fixo; para quando separado || 100 vezes, fixo; para quando separado ou desmontando |
| Controle "Rotação do motor", 1000 a 9500, de 100 em 100, começa em 1400 (sob a cena) || Igual, sob a cena e no painel "Mexer" |
| Controle "Temperatura do óleo", 20 a 120 °C, começa em 80 || Igual, no painel "Mexer" |
| Controle "Vista explodida", 0 a 100 %; desliga o corte e esconde o óleo || "Separar", 0 a 100 %, com as peças saindo em sequência sem se atravessar |
| Caixa "Nomes das peças"; caixa "Motor girando" || Caixa de nomes do molde; "Motor girando" é o botão Pausar |
| "O que ver": bomba, tela e filtro; só a bomba || "O que ver" |
| Corte: sem corte; bomba vista do lado direito; válvula vista de cima; tela, bomba e filtro vistos de cima (em pé no celular). Face hachurada; malha inteira || Cortes "Bomba aberta" (modo "Desmontar") e "O que ver" rotores, válvula, linha e filtro; a válvula é cortada de lado, não de cima |
| Sem corte: alojamentos e tampa do filtro translúcidos || Mantido nos modos sem corte |
| Vistas de câmera: geral, gráfico, bomba, aberta, frente, cima, válvula || "De onde olhar" e "O que ver"; o gráfico não é mais uma vista |
| Frase sob os controles: válvula aberta; óleo frio e grosso; óleo quente e giro baixo; válvula fechada, todo o óleo vai ao filtro || Mesma frase no painel "Mexer" (texto ajustado) |
| Cartão na cena: rotação da bomba e do motor, "100 vezes mais devagar" || Não vem o cartão: rotações em "Os números de agora"; "100 vezes" na "Saiba mais" do passo 1 |
| Cartão: pressão (bar), temperatura, válvula aberta (suposto) ou fechada || Manômetro, termômetro e "Pistão: recuado/encostado" |
| Cartão "Vão marcado": volume em ml (0,02 a 0,74), crescendo ou encolhendo, tamanho suposto || Medidor "Vão marcado" em ml no passo 2; crescendo ou encolhendo pela cor; o "tamanho suposto" está na "Saiba mais" |
| Leituras: rotação do motor; da bomba; voltas da bomba por volta do motor (0,63) || "Os números de agora" |
| Leituras: pressão mostrada; pressão se não houvesse válvula; abertura da válvula em % (suposta) || "Os números de agora" |
| Gráfico: pressão × rotação (1000 a 9500), linhas de 50 °C (azul), 110 °C (vermelha) e da temperatura atual (grossa); bolinha do estado; pontos em 1400 rpm (0,80 e 0,11 bar); legenda || Mesmo gráfico no painel "Mexer" e depois de responder o passo 7 |
| Nomes com linha, do passo geral: engrenagem do motor, da embreagem, da bomba; tela; filtro de papel; "Para o virabrequim, o comando e o câmbio" || Nomes: engrenagem do virabrequim, da embreagem, da bomba; tela, filtro, bomba; no motor, virabrequim, cabeçote, câmbio, jato e interruptor |
| Nomes, separado: face do motor, rotor de dentro, rotor de fora, corpo, trava, pistão, mola, arruela, engrenagem || Mantidos (vista separada) |
| Nomes, corte da bomba: "Cresce e puxa", "Encolhe e empurra" (seguem o vão), válvula de alívio || Não vêm os nomes dos vãos: a legenda diz as cores; há entrada, saída, rotores e corpo |
| Nomes, corte de cima: tela, bomba, papel em pregas, óleo limpo, boca de borracha || Tela, bomba, filtro de papel; no corte do filtro, óleo sujo, óleo limpo, papel em pregas, saída, tampa |
| Nomes, corte da válvula: vem da saída da bomba, volta para a entrada, furo de retorno, pistão, mola, arruela || Saída da bomba, para a entrada da bomba, furo de retorno, pistão, mola |
| Passo 1, "Quem gira a bomba": motor → embreagem → bomba, 0,63 volta por volta; caminho do óleo pelas três cores || Passo 1 |
| Passo 2, "O que tem dentro": bomba separada; texto das peças (4 pontas, 5 vãos, rasgos, válvula) || Passo 2 (vãos) e "O que tem dentro", no bloco de apoio; a bomba separada está em "Separar" |
| Passo 3, "Os vãos que crescem e encolhem": corte frontal; o de fora dá 4 voltas enquanto o de dentro dá 5 || Passo 2 |
| Passo 4, "A tela antes, o papel depois": corte de cima; de fora para dentro, limpo pelo meio; para que servem as pregas || Passos 3 e 4 |
| Passo 5, "A válvula que alivia a pressão": óleo a 20 °C, rotação indo e vindo de 1200 a 5000; abre a 5 bar (suposto) || Passo 5 (20 °C, 1400 a 5000, sem ir e vir) |
| Passo 6, "Rotação sobe a pressão, calor derruba": 80 °C, rotação indo e vindo de 1400 a 7000, gráfico; 0,80 bar a 50 °C e 0,11 bar a 110 °C; só o teste a 50 °C é publicado || Passo 7 (calor, com "E se o motor acelerar?", que é ilustração) e gráfico |
| Tabela recolhida "De onde vem cada medida" (13 linhas de `COTAS_OLEO`, com selo manual, pela foto ou suposto) || "De onde vem cada medida (e o que é suposto)" |
| Cota: pressão a 50 °C, 1300 a 1500 rpm, 0,6 a 1 bar (manual, p. 7-13; a página usa 0,8) || Na tabela |
| Cota: filtro 41 × 69 mm (manual na tabela; é desenho do HF155 em anúncio) || Na tabela |
| Cota: óleo de fora para dentro (manual, p. 7-4) || Na tabela |
| Cota: dentes do motor e da embreagem, 22 e 72 (manual) || Na tabela |
| Cota: dentes da bomba, 35 ± 1, e 8 furos (pela foto, p. 7-12) || Na tabela |
| Cota: rotores, 4 pontas e 5 vãos (pela foto; curva calculada) || Na tabela |
| Cota: corpo, três orelhas, tubo da válvula e rasgos, proporções (pela foto, p. 7-10 a 7-12) || Na tabela |
| Suposto: diâmetro do rotor de fora, 32 mm (faixa de 25 a 40; dá a escala da bomba) || Na tabela |
| Suposto: válvula abre a 5 bar; acima disso a pressão sobe no máximo 10 % || Na tabela |
| Suposto: mola, curso do pistão e furos da válvula || Na tabela |
| Suposto: tela 30 × 100 mm; óleo na malha de dentro para fora || Na tabela |
| Suposto: lugar da tela e do filtro, alojamentos e canais (os três na mesma altura para caberem num corte) || Na tabela |
| Nota: verde, rosa, lilás e cores do óleo são do desenho; engrenagem branca e borracha preta são das fotos || Nota sob a tabela |
| Links "Fichas: bomba, filtro, tela" (`#CAT/oleo.*`) || "Fichas: bomba, filtro, tela", no fim do apoio |
| Imagens recolhidas: bomba aberta (99rpm), HF155, prancha 12 || "Imagens de referência" |

### Rotas e ligações de fora

| Na antiga | Na nova |
|---|---|
| `#F5-OLEO` (menu "Lubrificação", `modulos.ts`; `grafo.json`, `sis.lubrificacao`; `lab/#F5-OLEO` redireciona) || A nova; `/dentro` abre no passo 2; a antiga em `#F5-OLEO/legada` e `/legada/dentro` |
| `#F5-OLEO/dentro` || Abre a nova no passo 2 |
| `comum/assuntos.js`: assunto `oleo` (aula 5, `MAN/lubrificacao`, E018, fichas `oleo.`) e o passo da aula que leva a `F5-OLEO/dentro` || Sem mudança: os links continuam chegando |
| Postos por `main.ts` (trilha, faixa de assuntos, "Entenda antes", fim de página): valem para as duas || Valem para a nova; a legada ganha a nota de versão anterior pelo `main.ts` |

### O que a nova vai reaproveitar

Caminhos a partir de `lab/src/`.

- Conta da E018: `modelos/lubrificacao.ts:17` viscosidade, `:24` pressão, `:28-29` janela e alerta; entrada em `parametros.ts:370`.
- Estado da bomba: `pecas/oleo-viva.ts:108` `estadoOleo` (com a válvula; `P_ABRE` em `:103`, `GIRO_MIN/MAX` em `:114`).
- Giro: `oleo-viva.ts:59` `giroOleo`, `:23` `RAZAO_BOMBA`; poses e explosão: `:138` `poseOleo`; lista de peças dos GLB: `:34` `PARTES_OLEO`.
- Rotores e óleo nos vãos: `oleo-viva.ts:19` `ROTOR`, `:67` `perfilDentro`, `:95` `vaos`; mola: `:120` e `:128`.
- Caminhos do óleo `oleo-viva.ts:151`, rasgos `:162`, cotas com origem `:167`.
- Peças no lugar (L1, referencial da moto): `pecas/lubrificacao.ts:39` `refOleo`, `:76` `geometriaOleo`, `:202` `centrosRotores`, `:209` `CAMINHO_OLEO`; contexto: `pecas/trem-forca.ts:31`, `:62`, `:107`.
- GLB (mm, origem no eixo da bomba): `lab/public/pecas/detalhado/oleo-{bomba,motor,filtro,tela}.glb` (7,5 MB), de `ref/blender/oleo_ug2.py`.
- Malhas geradas em código na página antiga (têm de ser refeitas na pasta nova): vãos `ui/f5oleo.ts:409`, setas `:422`, rasgos `:434`, gráfico `:542`.
- Corte: `ui/mecanismo.ts:9` `materialDeCorte`, `:23` `cortar`; planos em `ui/f5oleo.ts:486`.
- Ficha e procedimentos: `ui/tres.ts:104` e `:127`; os três procedimentos em `dados/grafo.json`.
- Testes que já cobrem as peças: `lab/test/oleo3d.test.ts` (colisão, razão, vãos, válvula), `lubrificacao.test.ts` (L1 e giro), `pecas.test.ts`.
- Atenção: os dois desenhos não são o mesmo modelo. A tela geral usa L1 e razão 0,66 (pelos diâmetros desenhados, `ui/f5oleo.ts:101`); a de perto usa GLB e razão 0,63 (dentes, 22/35).
- Atenção: a geral não tem válvula na pressão; a de perto tem. Acima de 5 bar as duas mostram números diferentes.
- Atenção: o destino do óleo aliviado diverge: grafo, catálogo e caderno dizem "volta ao cárter"; a tela de perto e o gabarito Q5 da P63 dizem "volta à entrada da bomba".

## Decisões antes de construir (sessão principal, 26/12/2026)

- **Para onde vai o óleo aliviado:** a nota de treinamento (p. 63, versão anterior à UG2) mostra a válvula de alívio saindo da saída da bomba, sem o destino; o manual de serviço (p. 7-10) só diz que ela fica dentro da bomba. A nova mantém o modelo de perto (volta à entrada da bomba) e **diz na página que o destino é suposto**. Grafo, catálogo e caderno dizem "volta ao cárter": não mexer neles aqui; a divergência vira pendência no fechamento da P63.
- **Razão bomba/motor:** usar a dos dentes (22/35 = 0,63), que é a do modelo de perto; a 0,66 da geral vem de diâmetros desenhados.
- **Pressão:** usar a conta com a válvula de alívio, e dizer que a pressão de abertura é suposta (`P_ABRE`, sem número no manual).
- **"Luz piscando" da geral:** nenhum controle dela chega lá. Não levar como estado alcançável; registrar no inventário.

## Resultado (26/12/2026)

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas | **passou** na primeira rodada: 15 de 15 |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6, nas duas ordens |
| Acabamento, no máximo 0,3 abaixo da elétrica | **passou**: 3,33 contra 3,42 |
| 390 px, ao menos metade dos quadros/s da antiga | medido por quem construiu, com placa de vídeo sem interface: nova 30,0 a 30,2, antiga 30,1. As duas batem no teto de 30, então a medida não separa o custo |
| Colisão, números iguais, inventário | **passou**, por quem construiu e pelo teste próprio, com três exceções estreitas na colisão (trava no eixo, arruela no assento, pistão na boca do furo) |

**Como foi julgado.** Nove juízes sem contexto. Legenda, estado e nomes que respondem escondidos nas duas páginas; ficam o manômetro, o termômetro e o medidor do vão. A antiga tem 13 tiras (tela geral e por dentro) e a nova, 7. Nas tiras do passo 6 ficaram os nomes dos destinos, que não respondem a nenhuma das cinco perguntas.

**Críticas que ficaram:** nas cenas do motor inteiro (passos 6 e 7) as peças translúcidas se sobrepõem, as galerias ficam finas e o sentido do óleo depois de pintado não se vê; no passo 7 a pressão cai sem causa visível além da temperatura; nos rotores não há seta de giro, e não se vê qual dos dois é acionado; na válvula, a seta de retorno cobre os rotores e o furo aberto se vê mal; o corte tem hachura, linhas tracejadas e setas grandes, com cara de desenho técnico (o acabamento ficou abaixo da elétrica, dentro do limite).
