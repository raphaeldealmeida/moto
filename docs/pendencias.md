# Pendências: runbook por código

Regras gerais em `AGENTS.md`. Para executar: "faça a P10.1" (ou `/pendencia P10.1` no Claude Code).
Os mesmos códigos aparecem no `docs/plano-v8.md` (seção Pendências). Texto completo de cada item: lá. Aqui ficam o escopo executável e o critério de pronto.
**Travou? Leia `docs/plano-destravar.md`** (21/12/2026): sensibilidade de todos os experimentos, classes de solução sem medir a moto e as decisões que faltam do dono.
**Por onde continuar:** a ordem sugerida de execução está em `docs/plano-v8.md`, seção Pendências, "Próximas tarefas" (a P05 ficou para decidir depois; a próxima é a P18).

Tipos: **dado** (achar valor com fonte), **3D** (peças L1/A com explosão), **página** (UI), **modelo** (física), **decisão** (do dono).
Status: `aberta`, `bloqueada por Pxx`, `feito (data)`.

| Código | Título | Tipo | Status |
|---|---|---|---|
| P01 | Pneu de rua medido (E006, E007) | dado | aberta |
| P02 | Freio dianteiro: alavanca, cilindro mestre, pinça, atrito (E002) | dado | aberta (mestre Ø13 mm achado em 21/12/2026; faltam pistões da pinça e alavanca) |
| P03 | Incerteza do 0 a 100 (E005) | dado | aberta |
| P04 | Altura do pinhão (E010) | dado | aberta |
| P05 | Monoshock: olhal de baixo e curso | dado | feito (24/12/2026) |
| P06 | Decidir a altura do pinhão (E010 × E015) | decisão | bloqueada por P04 |
| P07 | Pressão do interruptor de óleo (E018) | dado | feito (2026-12-20) |
| P08 | Freio traseiro: cilindro mestre, pinça, pedal (E016) | dado | aberta (mestre Ø14 mm achado em 21/12/2026; faltam pistão da pinça e pedal) |
| P09 | Página N1 de manutenção (levas M1 e M2) | página | feito (25/12/2026) |
| P10.1 | 3D explodido: freio traseiro | 3D | feito (2026-12-20) |
| P10.2 | 3D explodido: arrefecimento | 3D | feito (2026-12-20) |
| P10.3 | 3D explodido: lubrificação | 3D | feito (2026-12-20) |
| P10.4 | 3D explodido: elétrica | 3D | feito (2026-12-20) |
| P10.5 | 3D explodido: injeção | 3D | feito (2026-12-20) |
| P11.1 | Pergunta E004/E014: pistão e biela no corte de giro | modelo | feito (2026-12-20) |
| P11.2 | Pergunta E017: vento sem ventoinha | modelo | feito (2026-12-20) |
| P11.3 | Pergunta E019: velocidade mais econômica por marcha | modelo | aberta |
| P12 | F8.1 em diante: lotes de catálogo por sistema | 3D | aberta |
| P13 | Medir os olhais do monoshock na casca | 3D | feito (2026-12-20) |
| P14 | Borracha da coroa v9 | 3D | aberta |
| P15 | Marketplaces: cotas de peças isoladas | dado | aberta |
| P16 | Consumo: teste com velocidade declarada (E019) | dado | aberta |
| P17 | Amortecimento da direção (E011) | dado | aberta |
| P18 | Rigidez e curso do garfo invertido (E009) | dado | aberta (procurada em 21/12/2026; sem constante nem curso do USD) |
| P19 | Cáster e trail do garfo invertido (E008, E009) | dado | aberta |
| P20 | F5: reprojeção do lado esquerdo e peças que faltam | 3D | parcial (21/12/2026): 2ª foto do lado direito; fotos do dono (rodada 3): pneus fecham, disco não, nada julgado |
| P21 | Depois: catálogo carburado para a versão injetada, vídeos de retífica | dado | aberta |
| P22 | Freio traseiro: conferir o arranjo tirado da figura do Anexo C e achar os códigos da versão ABS | dado | aberta |
| P23 | Arrefecimento: cotas do radiador e da ventoinha, posição do reservatório e códigos da versão FI | dado | aberta |
| P24 | Lubrificação: cotas da tela e da bomba, equivalência do filtro e pressão da válvula de alívio | dado | aberta |
| P25 | Elétrica: códigos da FI, cotas de peça original, comprimento da bateria e ligação do estator | dado | aberta |
| P26 | Injeção: furo da borboleta, vazão e código do injetor, posição da bomba e dos códigos da FI | dado | aberta |
| P27 | Arrefecimento: dissipação do radiador (decide a E017 parada e a P11.2 em velocidade) | dado | feito (24/12/2026) |
| P28 | Motor: massas do pistão e da biela e pressão de pico do ciclo | dado | aberta |
| P29 | Busca em Reddit e Amazon (bloqueados para o agente na P15) | dado | feito (2026-12-21) |
| P30 | Catálogo da UG2 (a geração da BR) como base do catálogo por prancha | página | feito (21/12/2026) |
| P31 | Revisar as 478 traduções automáticas das fichas `u*` (catálogo UG2) | dados | feito (21/12/2026) |
| P32 | Rodada de lojas com a lista da UG2, Rota Peças primeiro | dado | parcial (21/12/2026) |
| P34 | Resto da rodada de lojas (fichas principais sem loja) | dado | parcial (21/12/2026) |
| P33 | Cotas das peças que alimentam modelos, buscando pelos códigos da UG2 | dado | parcial (21/12/2026): busca aberta e no Chrome do dono; 1 fato novo (resistência do injetor), nenhuma cota de geometria |
| P35.1 | Navegação do site: início, módulos e barra comum | página | feito (24/12/2026) |
| P35.2 | Navegação do site: Simuladores, com o de câmeras como primeiro | página | feito (24/12/2026) |
| P35.4 | Tema claro/escuro no site todo e desenhos animados no início | página | feito (24/12/2026) |
| P35.3 | Navegação do site: seguir um assunto entre os módulos | página | feito (24/12/2026) |
| P36 | Embreagem em 3D movida pela manete: teste do padrão "mecanismo vivo" | 3D | feito (24/12/2026): passou nos cinco critérios; forma em 3,67 às cegas (mínimo 3,5) |
| P37 | Raio dos discos da embreagem: 62 mm supostos na E013 contra cerca de 55 mm pelas fotos | dado | feito (25/12/2026) |
| P38 | Freio dianteiro como mecanismo vivo: segundo sistema do padrão, para medir o custo | 3D | feito (24/12/2026) |
| P39 | Freio traseiro como mecanismo vivo, em paralelo com a P40 | 3D | feito (24/12/2026) |
| P40 | Suspensão traseira como mecanismo vivo (página nova), em paralelo com a P39 | 3D | feito (24/12/2026) |
| P41 | Lubrificação como mecanismo vivo, em paralelo com a P42 | 3D | feito (24/12/2026) |
| P42 | Arrefecimento como mecanismo vivo, em paralelo com a P41 | 3D | feito (24/12/2026) |
| P43 | Termostato da E017 abre todo cedo demais (90 °C, e o manual diz 94 a 98 °C) | física | feito (24/12/2026) |
| P44 | Moto parada: combustível em marcha lenta e radiador sem vento (decidem se a ventoinha liga na E017) | dado | feito |
| P45 | Injeção como mecanismo vivo: bomba, injetor e borboleta, em paralelo com a P46 | 3D | feito (24/12/2026) |
| P46 | Elétrica como mecanismo vivo: alternador, regulador e bateria, em paralelo com a P45 | 3D | feito (24/12/2026) |
| P47 | Fatos da elétrica e da bomba em que os manuais divergem entre si ou do projeto | dados | feito |
| P48 | Câmbio como mecanismo vivo: engrenagens, garras, garfos e tambor, em paralelo com a P49 | 3D | feito (24/12/2026) |
| P49 | Comando de válvulas como mecanismo vivo, em paralelo com a P48 | 3D | feito (24/12/2026) |
| P50 | Divergências achadas no câmbio e nas válvulas: entre-eixos, ordem dos pares, corrente do comando | dados | feito |
| P51 | Conferir as fontes das páginas de manutenção contra os PDFs | dado | feito (01/01/2027) |
| P52 | E013 com a embreagem da UG2 e força de mola com fonte | dado | feito (25/12/2026) |
| P53 | Embreagem em 3D com o raio interno da cota e o cubo que cabe nele | 3D | feito (01/01/2027) |
| P54 | Partida elétrica como mecanismo vivo, pela skill, por um agente sem o histórico | 3D | feito (25/12/2026) |
| P55 | Piloto: passeio melhor na partida (julgar movimento, palco comum, linha do tempo, passeio em pergunta) | 3D | feito (25/12/2026) |
| P56 | Refazer o alternador por dentro (`#F5-ELET/dentro`) no padrão que ficou na partida | 3D | feito (25/12/2026) |
| P57 | Alternador por dentro: painel do passo ao lado da cena e tela cheia com o assunto no centro | página | feito (25/12/2026) |
| P58 | Uma página só para a elétrica: Entender, Mexer e Desmontar no lugar das três de hoje | página | feito (25/12/2026): `#F5-ELET` é a página única; as três antigas saíram e estão no git (`76bce91`) |
| P59 | Farol da UG2 é de LED: E012, peça 3D e ficha ainda usam a lâmpada H4 de 55/60 W | dado | feito (25/12/2026): potência não publicada; base segue em 55 W e a E012 compara com LED suposto de 15 a 36 W |
| P60 | Marcha lenta da UG2 é 1500 ± 100 rpm; o fato usa 1400 ± 50 da FI anterior | dado | feito (01/01/2027) |
| P61 | A bateria no lugar dela: sob o banco do piloto, inclinada, à frente do cânister | 3D | feito (25/12/2026): lugar lido nas figuras do chicote e conferido com a foto do dono; só verificação |
| P62 | Molde das páginas de Peças, tirado da elétrica, com o freio traseiro de piloto | página | feito (25/12/2026): molde em `lab/src/ui/sistema/`, usado pela elétrica e pelo freio traseiro; guia em `docs/molde-pecas.md`, laudo em `docs/lotes/conferencia-p62.md`. O dono escolheu a página nova: ela é a `#F5-FREIOT`; a antiga saiu e está no git (`7f24ded`) |
| P63 | Migrar as outras páginas de Peças para o molde, uma por vez (P63.1 a P63.8); a antiga fica em `<rota>/legada` | página | feito (26/12/2026): oito páginas no molde (freio dianteiro, suspensão traseira, trem de força, câmbio, válvulas, arrefecimento, lubrificação, injeção), laudos em `docs/lotes/conferencia-p63.1.md` a `p63.8.md`; só verificação |
| P64 | Para onde vai o óleo que a válvula de alívio desvia: o grafo, o catálogo e o caderno dizem cárter; a página supõe a entrada da bomba | dado | feito (01/01/2027) |
| P65 | Injeção: filtro de gasolina em linha não desenhado; código da bomba no grafo difere do catálogo da UG2 | dado | feito (01/01/2027) |
| P66 | Redução primária: o fato diz 3,272 e os dentes dão 72/22 = 3,273 | dado | feito (01/01/2027) |
| P67 | Arrefecimento: um juiz em três não viu que a ventoinha também liga com a moto parada | página | feito (01/01/2027) |
| P68 | Casca da moto como a UG2, quatro cores e comparação com a foto em `#MOTO` | 3D | feito (27/12/2026): `ns200-ug2.glb` no lugar da casca da Pulsar antiga, cores em `lab/src/ui/moto-cores.ts`; passou na 2ª rodada de juízes, no limite (3,50); laudo em `docs/lotes/conferencia-p68.md`; só verificação |
| P69 | Casca UG2: pedidos do dono (farol, tampa do tanque, setas, tampas laterais, escape, esticador, amortecedor), raio X e tela cheia | 3D | feito (27/12/2026): peças novas em `ref/blender/casca_ug2_detalhe.py`, tela cheia em `#MOTO`; os sete pedidos passaram, mas a nota de forma ficou em 3,50 nas três rodadas e a regra pedia mais (**não cumprido**); laudo em `docs/lotes/conferencia-p69.md`; o resto é a P70 |
| P70 | Casca UG2: viga do quadro, motor, quilha e aba do tanque ainda são a malha da artista | 3D | feito (28/12/2026): mecânica nova em `ref/blender/casca_ug2_mecanica.py`, 74 fotos de anúncio nas fichas; os três juízes preferiram a nova, mas a nota de forma ficou em 3,50 e dois de sete itens reprovaram (**não cumprido**); laudo em `docs/lotes/conferencia-p70.md`; o resto é a P71 |
| P71 | Casca UG2: tanque com a aba, máscara, contorno do radiador, banco e rabeta | 3D | feito (28/12/2026), **reprovada e fora do site**: um dos três juízes empatou, nota de forma 3,25, três de oito itens caíram e a caixa da bateria aparece por um vão; peças novas em `ref/blender/casca_ug2_corpo.py`, laudo em `docs/lotes/conferencia-p71.md`; o resto é a P72 |
| P72 | Casca UG2: corrigir o que reprovou na P71 (lanternas, aba, grade, vão da bateria, costas do espelho) | 3D | feito (28/12/2026), **no site com uma falha escrita**: os três juízes preferem a nova (12 a 0), nota 3,67, sete de oito itens; as costas do espelho reprovaram (0 de 3). Laudo em `docs/lotes/conferencia-p72.md`; o resto é a P73 |
| P73 | Casca UG2: para-lama dianteiro, banco do garupa, aba, facetas da máscara e peso do arquivo | 3D | feito (28/12/2026), **no site com uma falha escrita**: os três juízes preferem as quatro peças novas (12 a 0), e o arquivo caiu de 12,3 para 8,7 MB sem mudar a forma; o para-lama reprovou (1 de 3). Laudo em `docs/lotes/conferencia-p73.md`; o resto é a P74 |
| P74 | Casca UG2: perna e braço de trás do para-lama, queixo da máscara, bolha, entrada de ar e bojo da aba, frente do banco | 3D | feito (28/12/2026), **no site com a falha escrita**: os três juízes preferem as quatro peças novas (12 a 0), mas nenhum deu a forma como igual à real (0 em 12). Laudo em `docs/lotes/conferencia-p74.md`; o resto é a P75 |
| P75 | Casca UG2: braço de trás do para-lama, bolha e ombros, bojo e fenda da aba, cava do banco, com régua de julgamento melhor | 3D | feito (28/12/2026), **com falha escrita**: a régua serve; para-lama (nota 3,3) e bolha (3,0) novos no site, preferidos por 3 a 0 mas abaixo da meta de 3,5; banco e aba empataram e voltaram à forma da P74. Tecido do banco com trama procedural, tiras lisas, cinza escuro e luz de estúdio, a pedido do dono. Laudo em `docs/lotes/conferencia-p75.md`; o resto é a P76 |
| P76 | Casca UG2: banco e aba do tanque, que não passaram na P75; vincos do para-lama e ombros da máscara | 3D | aberta |
| P77 | Tensor da corrente do comando por dentro: rosca, mola, corte e vista explodida | 3D | feito (31/12/2026): o tensor é de rosca com fita de mola, não de catraca. Refeito pelas fotos do JC101034 e no site em `#F5-TREM/valvulas` (em corte, com movimento, e separado); forma 3,83 na segunda rodada. Rosca, mola e curso são supostos. Laudo em `docs/lotes/conferencia-p77.md` |
| P78 | Tensor, anel O e junta na ficha do catálogo | 3D | feito (31/12/2026): a ficha `#CAT/p05.9` mostra o tensor da P77 no lugar do bloco, com links para vê-lo por dentro e separado; o anel O e a junta ganharam 3D. São as mesmas malhas da página das válvulas (`lab/src/ui/valvulas/solta.ts`). Endereços novos: `#F5-TREM/valvulas/tensor` e `/tensor/separado` |
| P79 | Tensor: garras grossas, funil estreito e lados retos à vista no corte | 3D | feito (01/01/2027) |
| P80 | Catálogo: 3D das peças em volta do tensor (comando, roda, corrente, guias, rolamentos e parafusos) | 3D | feito (31/12/2026): 11 fichas da prancha 5 e 8 da prancha 4 da UG2 mostram as malhas da página das válvulas, além das 3 da P78. O tensor perdeu o "(conjunto)" e diz o que não vem com ele. Na prancha 4 faltam o item 11 (KAEQ0620, na P81) e o 13 (JG511270, sem malha em lugar nenhum) |
| P81 | Catálogo: mostrar nas fichas os modelos 3D que o site já tem, nos outros sistemas | 3D | feito (31/12/2026): 258 fichas dos oito sistemas mostram as malhas das páginas, com link para elas; as que não tinham modelo simples ganharam um em L1, do tamanho da malha. Quando o simples tem outro tamanho, as medidas só aparecem com ele. Lista malha → ficha, e o que ficou sem ficha e por quê: `docs/lotes/malhas-fichas-p81.md` |
| P82 | Câmbio: o pinhão da corrente está desenhado com passo de 12,7 mm, e o da 520 é de 15,875 mm | 3D | feito (01/01/2027) |
| P83 | Catálogo: conferir nas pranchas os códigos das fichas ligadas só pela função, e as malhas sem ficha | dados | feito (31/12/2026): 22 pranchas olhadas. Oito fichas corrigidas (abraçadeiras do radiador, mangueira do injetor, alavanca de câmbio, embreagem de partida, kit da pinça, mangueira do reservatório), cinco códigos de kit de vedação saíram das fichas dos pistões e dez fichas ganharam 3D. Só o kit do mestre traseiro ficou sem confirmar: não é ilustrado. Detalhe em `docs/lotes/malhas-fichas-p81.md`; correções em `ref/catalogo/lote28_codigos.py` |
| P84 | Catálogo: conferir nas pranchas as outras fichas com 3D | dados | feito (31/12/2026): mais 40 pranchas; toda ficha com 3D e número em prancha foi comparada com o desenho. Oito fichas perderam o 3D por mostrarem outra peça, nove ganharam, e os códigos dos eixos do câmbio, do pino do mestre traseiro e do sangrador dianteiro foram corrigidos. Detalhe em `docs/lotes/malhas-fichas-p81.md`; correções em `ref/catalogo/lote29_codigos.py` |
| P85 | Catálogo: modelar as peças que perderam o 3D na P84, e pôr na página das válvulas a placa de trava da UG2 | 3D | feito (31/12/2026) |
| P86 | Rodas de liga leve: refazer a traseira e fazer a dianteira em 3D detalhado, pelas fotos | 3D | feito (31/12/2026) |
| P87 | Peças em volta das rodas novas que não encaixam no cubo: roda fônica e sensor dianteiros, disco traseiro, eixo e rolamentos | 3D | feito (31/12/2026) |
| P88 | Imagens de referência em tela cheia, sem sair da página: nome, descrição, avançar, voltar e grade | site | feito (31/12/2026) |
| P89 | Unidade do ABS (JR131984) em 3D detalhado, pelas fotos, com o suporte e as quatro ligações das mangueiras | 3D | feito (31/12/2026) |
| P90 | Moto inteira em 3D: ver de perto (zoom no cursor, foco com dois cliques, botões de regiões, esconder o que tapa) | site | feito (31/12/2026) |
| P91 | Moto inteira em 3D: trocar tudo o que ainda é da moto antiga ou está em forma simples pela peça da UG2 | 3D | lotes 1 a 6 feitos (01/01/2027); falta o 7 |
| P92 | Catálogo: 3D detalhado para as peças que já têm foto (37 fichas com fotos boas), a começar pelo suporte do motor 56JL0601 | 3D | aberta; suportes do motor, embreagem da UG2, tampa da embreagem, tanque interno, tampas laterais e capa do tanque feitos (31/12/2026); grupo A completo (01/01/2027); faltam os grupos B e C |
| P93 | Peças 3D com superfícies curvas facetadas: gravar o sombreado suave nos GLB já publicados | 3D | feito (31/12/2026) |
| P94 | Capa do tanque: refazer os vincos do topo e a peça preta de trás, e conferir onde o tanque encosta nela | 3D | feito (01/01/2027) |
| P95 | Moto inteira em 3D: trocar as tampas laterais antigas pelas novas (52JL1940 e 52JL2019) e testar o encaixe | 3D | feito (01/01/2027) |
| P96 | Moto inteira em 3D: ao separar as peças, a tampa da embreagem (u15.1) tem de sair por fora de todas, na ordem de montagem | 3D | feito (31/12/2026) |
| P97 | Caixa do filtro de ar (DT581064) em 3D detalhado, pelas fotos, com tampa, duto e elemento | 3D | feito (01/01/2027); duto curto, ver P99 |
| P98 | Injeção (`#F5-INJ`): trocar o tanque em forma de caixa pelo tanque interno detalhado (JL171116), transparente | 3D | feito (01/01/2027) |
| P99 | Debaixo do tanque: acertar juntos o lugar da unidade do ABS, da bomba e do duto de ar, que disputam o mesmo espaço | 3D | feito (01/01/2027); tampa com duto em 3,3, ver P101 |
| P100 | Arquivo da moto inteira (`ns200-ug2.glb`) no limite de 9,5 MB: comprimir a malha para abrir espaço às próximas peças | site | feito (01/01/2027) |
| P101 | Injeção: inclinar juntos o corpo de borboleta, o injetor, o tubo e a caixa de ar, como nos desenhos da nota, e devolver ao duto a forma da peça solta | 3D | feito (01/01/2027) |
| P102 | Arrefecimento: o sensor de temperatura fica na face de trás do cabeçote (prancha 2 da UG2), e o modelo simples o põe na frente | 3D | feito (01/01/2027) |
| P103 | Injeção: desenhar o filtro de gasolina em linha, com os tubos da bomba até ele, e confirmar código e lugar na UG2 | 3D | feito (01/01/2027) |
| P104 | Freio traseiro: o pino das pastilhas em 3D cita os itens 14 e 16 da prancha 37, que são o pino do garfo do cilindro mestre | 3D | feito (01/01/2027) |
| P105 | Arrefecimento, passo da ventoinha: marcar no termômetro a temperatura de ligar e diferenciar as setas do vento das da ventoinha | página | feito (01/01/2027) |
| P106 | Moto inteira, "Peças por dentro": peças que ainda se atravessam (tela e galerias de óleo com o câmbio; escape com o termostato; velas com o comando; bobinas com o corpo de borboleta) | 3D | feito (01/01/2027) |
| P107 | Moto inteira, "Peças por dentro": pôr a balança e o amortecedor, que já têm malha, e o pinhão da página do câmbio depois da P82 | 3D | feito (01/01/2027) |
| P108 | Comprimir sem perda os arquivos de `lab/public/pecas/detalhado/` (65 para 28 MB) e fixar a ordem do sorteio das peças que somem em "Ver de perto" | site | aberta |
| P109 | Tensor, vista da boca: sulco entre a placa e as garras, degraus junto do anel de trava e borda do flange | 3D | feito (01/01/2027) |
| P110 | Platô da embreagem (`u17.5`) em 3D: refazer por foto melhor; as torres altas são supostas | 3D | feito (01/01/2027) |
| P111 | Linha da corrente, largura da balança e lugar do pivô: as três medidas supostas não combinam, e peças se atravessam ali | 3D | feito (01/01/2027) |
| P112 | Tampa da bomba d'água que entra na da embreagem, e cilindro mestre dianteiro que entra no garfo | 3D | feito, com ressalva (01/01/2027) |
| P113 | Tensor, acabamento: pontas do anel de trava, cantos das garras, rasgos do fundo e a estrela girada 30° | 3D | feito, com ressalva (01/01/2027) |
| P114 | Embreagem: conferir se as molas entram em copos fundos no cubo, o que encurtaria as torres do platô uns 10 mm | 3D | feito (01/01/2027) |
| P115 | Tampa central do tanque, moldura da rabeta e aba do painel: subir à meta dos juízes | 3D | aberta |
| P116 | Lugar do motor no 3D: uns 36 mm alto, com o cilindro 11° deitado demais e o triângulo do câmbio girado | 3D | feito (01/01/2027), menos o câmbio |
| P117 | Filtro de gasolina em linha: código e cotas da UG2, pelos anúncios que só abrem no navegador | catálogo | feito, com a dúvida mantida (01/01/2027) |
| P118 | Embreagem assistida e deslizante (A&S) funcionando em 3D, e acertar a Aula 7 com a página do trem de força | 3D e aula | feito (01/01/2027) |
| P119 | Peças da moto inteira pareciam amassadas perto das fichas (embreagem, tampa, bomba de óleo) | 3D | feito (01/01/2027) |
| P120 | Moto inteira: o endereço guarda a visão (câmera, modo, separação), para compartilhar e relatar erro | página | feito (01/01/2027) |
| P121 | Triângulo do câmbio: o pinhão do 3D está uns 57 mm baixo; achar medida melhor | 3D | feito (01/01/2027) |
| P122 | Casca da moto: quadro e carcaça 14 a 20 mm altos em relação às rodas | 3D | feito (01/01/2027) |
| P123 | Caixa de ar: rebaixo suposto junto ao amortecedor e acabamento da tampa | 3D | feito (01/01/2027) |
| P124 | Três nomes de peça que saem do quadro (câmbio, semáforo, alternador) | página | feito (01/01/2027) |
| P125 | Traseira do tanque interno: suportes entram 5 mm na capa | 3D | feito (01/01/2027); um par de 1,2 mm com motivo |
| P126 | Página 3D "Direção por dentro": caixa de direção em corte, folga e trail | 3D | feito (01/01/2027) |
| P127 | Aula "Quadro e direção" | aula | feito (01/01/2027) |
| P128 | Quadro em 3D, sozinho, com os pontos de fixação e as forças | 3D | feito (01/01/2027) |
| P129 | Casca: câmeras novas na comparação com a foto, e quatro peças fora do lugar | 3D | aberta |
| P130 | Cubo e platô da embreagem: aba larga demais e cavidades rasas, abaixo da meta | 3D | feito (01/01/2027) |
| P131 | Esticador da corrente em caracol também por dentro, nas fichas, na suspensão e no trem de força | 3D | feito (01/01/2027) |
| P132 | Direção: altura do guidão na moto inteira, pista do rolamento, roscas e fontes que faltam | 3D | feito (01/01/2027) |
| P133 | Rigidez da mola do garfo: a Aula 16 usa 28 N/mm e o E009 usa 14; ficar com um valor só | conta | feito (01/01/2027) |
| P134 | Miúdos: degrau do anel de trava do tensor e lado da aba do cubo | 3D | feito (01/01/2027); lado da aba em 3,1 |
| P135 | Tampa da embreagem 20 mm para fora, mecanismo de troca rente à cesta, saída do radiador, acabamento da balança | 3D | feito (01/01/2027); tampa 7 mm além da faixa e troca em 3,0 |
| P136 | Casca: para-lama de trás, capa da corrente, suporte do garupa e cilindro mestre de trás, em 3,0 | 3D | aberta |
| P137 | Olhal de cima do amortecedor: no 3D fica dentro da parede da caixa de ar; na foto, atrás da travessa do quadro | 3D | aberta |
| P73.1 | Casca UG2: costas do espelho | 3D | feito (28/12/2026): braço trapezoidal numa cava com sulco (`ref/blender/casca_ug2_espelho.py`). Três sins em três e os três juízes preferem a nova; no site. Laudo em `docs/lotes/conferencia-p73-1.md` |

---

## P10: 3D explodido nos sistemas sem peças em 3D

Contexto comum a P10.1 a P10.5. Quando foi escrito, a E012 não ligava a nenhum 3D, e a E016, a E017 e a E018 apontavam para páginas que não mostravam as peças delas (resolvido pela P10.1 a P10.4; a injeção da E019, pela P10.5).

**Ler antes:** `AGENTS.md` (3D explodido, níveis, fatos); `docs/plano-v8.md` (Geometria, F8); `docs/contratos.md`; o padrão já feito em `lab/src/pecas/freio-d.ts`, `direcao.ts`, `trem-forca.ts`, `grafo.ts`, `todas.ts`; as páginas `lab/src/ui/f5freio.ts` e `f5trem.ts`; `lab/src/ui/moto.ts` (moto inteira); `dados/grafo.json` e `dados/catalogo/`.

**Fazer (por sistema):**
1. Ache a prancha do catálogo da Bajaj em `manuais/` (`pdftotext`) e as cotas dos fatos existentes. Cota sem fonte vira fato "suposicao" com faixa, nunca medido. Procure foto isolada em marketplace se faltar forma (P15).
2. Crie a geometria L1 de cada peça em `lab/src/pecas/<sistema>.ts`, no mesmo referencial ISO dos outros arquivos, e registre-a em `todas.ts` e no grafo (`dados/grafo.json`: peças, arestas e `pagina` do sistema).
3. Garanta a ficha de cada peça em `dados/catalogo/<sistema>.json` (nível 3D `L1`, prancha, código com status "a confirmar" se não houver confirmação para a BR). Se o arquivo do sistema não existir, crie com o contrato de `lab/src/catalogo.ts`.
4. Ligue o experimento ao 3D: a página do sistema mostra as peças no lugar, com explosão reversível, e o experimento aponta para essa página.
5. Faça as peças aparecerem na página `#MOTO` (moto inteira), alinhadas à casca.

**Pronto quando:** teste do catálogo e do grafo passam; as peças aparecem na página do sistema, explodem e voltam, e aparecem em `#MOTO` sem erro de console; o experimento ligado abre essa página; a ficha de cada peça diz nível L1 e a fonte das cotas.

**Não fazer:** extrudar contorno de foto; chamar de "medido" uma cota estimada; mexer em física ou nos fatos que o experimento usa, além de acrescentar fatos de geometria.

### P10.1 Freio traseiro
Experimento ligado: E016. Peças: disco de 230 mm, pinça, cilindro mestre e pedal (prancha 37). Reaproveite o padrão do freio dianteiro (`freio-d.ts`, `f5freio.ts`). As cotas que faltam (diâmetros do cilindro mestre e da pinça, alavanca do pedal) são a P08: use a suposição declarada e deixe a P08 aberta.

**Feito (2026-12-20).** 15 peças L1 em `lab/src/pecas/freio-t.ts` (pedal, mestre, reservatório, 2 mangueiras pela unidade ABS, banjo, pinça, pistão, 2 pastilhas, pino, sangrador, disco, roda fônica e sensor), sistema `sis.freio_t` no grafo com o procedimento das pastilhas, fichas em `dados/catalogo/freio_t.json` (o disco `p36.16` virou `freio.t.disco`), página `#F5-FREIOT` com a cadeia da E016 e o ABS, e as peças em `#MOTO`. Arranjo tirado da figura de mangueiras do Anexo C (escala pelo disco) e da foto BR: 12 fatos novos de geometria. `main.ts`: o link "Peças deste experimento em 3D" não aparecia nas páginas carregadas sob demanda (E010 a E019); corrigido.

### P10.2 Arrefecimento
Experimento: E017. Peças: radiador, ventoinha, termostato (prancha 15). Temperaturas já estão nos fatos (ventoinha liga a 98 °C e desliga a 92 °C; termostato abre a 86 a 90 °C).

**Feito (2026-12-20).** 13 peças L1 em `lab/src/pecas/arrefecimento.ts` (radiador, tampa de pressão, ventoinha, termostato e a tampa dele, sensor de temperatura, mangueiras quente, fria e da derivação, tubo em T, bomba d'água, reservatório e a mangueira dele), sistema `sis.arrefecimento` no grafo com 18 conexões e os procedimentos do radiador (4-11) e do termostato (4-15), fichas em `dados/catalogo/arrefecimento.json` com as pranchas 3, 13 e 15, e página `#F5-ARREF`, que anima o circuito pela simulação da E017 (válvula do termostato, ventoinha, derivação × radiador). Peças também em `#MOTO`. Arranjo pelo fluxograma do líquido do manual de serviço (p. 4-4); 12 fatos novos (5 de documento: pressão da tampa, curso e abertura total do termostato, volume do reservatório, diâmetro das mangueiras; 7 suposições de tamanho e posição). Perguntas do 3D no caderno da E017. P23 aberta.

### P10.3 Lubrificação
Experimento: E018. Peças: bomba e filtro de óleo (pranchas 11 e 12).

**Feito (2026-12-20).** 14 peças L1 em `lab/src/pecas/lubrificacao.ts` (tela e tampa, bomba trocoidal, válvula de alívio, engrenagem da bomba, filtro e tampa, 5 galerias, bico do pistão e interruptor de pressão), sistema `sis.lubrificacao` no grafo com 21 conexões e 3 procedimentos (filtro, tela e bomba, manual de serviço 2-26 e 7-11), fichas em `dados/catalogo/lubrificacao.json` com as pranchas 3, 11, 12 e 14, e página `#F5-OLEO`, que mostra a pressão e a luz do painel pelo modelo da E018 (temperatura e rotação) e anima o óleo e os rotores. Peças também em `#MOTO`; a E018 aponta para a página. Arranjo pelo fluxograma do óleo do manual de serviço (p. 7-4 e 7-5); 7 fatos novos (filtro Ø41 × 69 mm do desenho cotado do HF155 em anúncio que cita a Dominar 200, achado pelo dono; sextavado de 18 mm da tampa da tela; 4 suposições). Perguntas do 3D no caderno da E018. P24 aberta.

### P10.4 Elétrica
Experimento: E012. Peças: estator, regulador/retificador e bateria (pranchas 24 e 56).

**Feito (2026-12-20).** 15 peças L1 em `lab/src/pecas/eletrica.ts` (estator, rotor do magneto e tampa, 3 fios do estator, regulador, bateria e caixa, relé de partida com o fusível principal, cabos de carga, de partida e de terra, motor de partida, chicote com a caixa de fusíveis, farol e painel), sistema `sis.eletrica` no grafo com 22 conexões e os procedimentos da bateria e do magneto, fichas em `dados/catalogo/eletrica.json` com as pranchas 17, 23, 24, 56 e 56A (o estator e o rotor estão na 23, não na 24), e página `#F5-ELET`, que mostra a corrente do alternador, o consumo e o saldo da bateria pelo modelo da E012 e gira o rotor com o virabrequim. Peças também em `#MOTO`; a E012 aponta para a página. Arranjo pelo diagrama de carga e pela figura do chicote da nota de treinamento da FI; 9 fatos novos (estator Ø100 mm e bateria 105 × 87 × 105 mm de anúncios, confiança baixa; 5 suposições). Perguntas do 3D no caderno da E012. P25 aberta.

### P10.5 Injeção
Experimento: o de alimentação/consumo (E019, página `leva3`). Peças: corpo de borboleta, injetor e bomba de combustível. O catálogo local é da versão carburada: marque o código como "a confirmar" e procure a injeção em anúncio (P15).

**Feito (2026-12-20).** 16 peças L1 em `lab/src/pecas/injecao.ts` (módulo da bomba Aisan com o regulador, filtro de sucção, boia do medidor, mangueira de alta pressão, injetor, corpo de borboleta, borboleta, TPS, TMAP, motor de passo, luva de borracha, caixa do filtro de ar, ECU, cabo do acelerador, cânister e válvula de purga), sistema `sis.injecao` no grafo com 31 conexões e 3 procedimentos (corpo de borboleta, injetor, tanque e bomba; manual de serviço da FI, cap. 5), fichas em `dados/catalogo/injecao.json` com as pranchas 19 e 20 da carburada (códigos "a confirmar"; bomba JL171856 de anúncio), e página `#F5-INJ`, que converte o consumo da E019 em vazão, gasolina e ar por ciclo (enchimento), compara com a vazão da bomba, gira a borboleta (desenho), mexe a boia com o nível e dá a autonomia. Peças também em `#MOTO`; a E019 aponta para a página. 7 fatos novos (pressão e vazão da bomba de documento; razão estequiométrica da gasolina C de literatura; 4 suposições de cota e posição). Perguntas do 3D no caderno da E019. P26 aberta.

---

## P01 a P08, P15 a P19, P21 a P28: pendências de dado

Regra comum: procure primeiro nos PDFs de `manuais/` (`pdftotext`), depois em testes publicados, catálogo e anúncios (AGENTS.md, fontes em marketplaces). Cada valor achado entra em `dados/fatos.json` com unidade SI, faixa, método, fonte {documento, local} e confiança. Depois: `ref/gerar_casos.py`, testes, e registre o efeito na sensibilidade e na `docs/margens.md` se a margem mudar. **Pronto quando** o fato novo está com fonte, os testes passam e o experimento afetado foi reexecutado com o resultado anotado (antes e depois). **Se não achar**, escreva em 3 linhas o que foi procurado e onde, e deixe a pendência aberta; não invente.

- **P01** E006 e E007: atrito de pico no seco e razão travada/pico, de pneu de rua da NS200 (o estudo atual é de pneus esportivos). São os fatos que mais mudam as duas.
- **P02** E002: relação da alavanca da manete, diâmetros do cilindro mestre e dos pistões da pinça, atrito típico da pastilha.
  - **Procurado em 21/12/2026, sem achar (continua aberta).** `pdftotext` nos manuais locais (Training Notes, service manual carburada, manual FI 2014, service station) por diâmetro de mestre, de pistão da pinça, relação de alavanca, comprimento de pedal e atrito: nada. Na web, a busca por diâmetro do pistão da pinça e do furo do mestre só trouxe ZigWheels e Wikipedia (pinça de 2 pistões, disco de 300 mm) e um 13 mm de mestre do Pulsar 150 (Alibaba, outra moto: não vale). Sem a rodada de anúncios da P15 (Mercado Livre e eBay pedem o seu navegador), não há dado para refazer a E002 e a E016; os fatos `freio.d.*` e `freio.t.*` ficam como estão.
- **P03** E005: massa do piloto do teste, curva de torque, tempo de troca, inércia do motor (em 1ª ≈ 63 kg). Não há curva de dinamômetro publicada da NS200 atual.
- **P04** E010: altura do pinhão (`trans.angulo_balanca`). A faixa vai de −23,5 a +9,7 mm e decide se a traseira sobe ou abaixa na largada. Anúncio de pinhão com a tampa ajuda (P15).
  - **Procurado em 21/12/2026, sem achar (continua aberta).** Fatos e fotos locais não trazem a altura do pinhão (a foto do lado esquerdo já tinha sido tentada na F5 e não resolve) e a busca por foto com a tampa do pinhão removida só trouxe manuais de outras motos. `trans.angulo_balanca` segue em 0,06 rad (faixa 0 a 0,15), e a P06 segue bloqueada. Precisa de foto lateral esquerda sem a tampa do pinhão e com escala (entre-eixos 1363 mm), ou de anúncio da tampa ou do pinhão com cotas (P15). Se você tiver uma foto dessas, mande: o pinhão sai por reprojeção.
- **P05** Monoshock: com o olhal de baixo a ~12 cm do pivô, o amortecedor só percorreria 26 mm e a mola teria ~460 N/mm. Falta o curso do amortecedor ou foto da balança sem carenagem. O curso traseiro de 120 mm está em 3 fontes Bajaj.
  - **Cenários montados em 21/12/2026** (`docs/lotes/p05-cenarios-monoshock.md`, só verificação): A (0,12 m, 3 cm) dá mola de ~457 N/mm e ~26 mm de curso do amortecedor, que amolece ao comprimir; B (0,19 m, 9 cm) dá ~154 N/mm e ~45 mm, quase linear. E010 e E011 quase não mudam (≤ 0,2° ou 0,2 mm; wobble 142 km/h nos dois). **Dono deixou para decidir depois (21/12/2026); vale A enquanto isso; nenhum fato foi alterado.**
  - Pista da P13 (2026-12-20, só verificação): a casca não modela os olhais, mas a ponta de baixo do amortecedor fica a 0,19 m do pivô (0,16 a 0,22) e 9 cm acima da linha pivô–eixo, com o eixo a 61° e o topo para a frente (`monoshock.*_casca`, foto-calibrada, confiança baixa). Com isso: relação ≈ 0,38 (0,30 a 0,45), curso de ≈ 45 mm (36 a 54) e mola de ≈ 155 N/mm (107 a 245), perto do comum; com 0,12 m eram 26 mm e ~460 N/mm. A altura de 9 cm passa da faixa de `monoshock.altura_balanca` (0 a 6 cm). Decidir aqui se a E010 e a E011 passam a usar esses valores (e refazer o sinal da progressividade); falta foto ou anúncio da balança ou do amortecedor com os olhais e escala (P15).
- **P06** (decisão, bloqueada por P04) E010 × E015: a folga da corrente do manual só fecha com o pinhão na linha eixo–pivô (~7,8°), não nos 3,4° estimados. Apresente a decisão ao dono com os dois cenários; não decida sozinho.
- **P07** E018: pressão em que o interruptor de óleo fecha. Com o limite suposto de 30 kPa o modelo acende o alerta no quente, o que não ocorre numa moto saudável. Pista (achada na P10.3): o diagnóstico do Service Station Manual (Anexo F do `manuais/NS200-manual-consolidado.md`, "Luz de óleo piscando") diz que a luz pisca com pressão abaixo de 1 bar só com o líquido a 55–65 °C e o motor acima de 3500 rpm; confira no PDF e veja se muda a regra do alerta da E018.
  - **Feito (2026-12-20).** Conferido no PDF (Service Station Manual, p. 215 impressa) e achado o mesmo no manual da FI de 2014 (PDF p. 140): interruptor em 0,9–1,1 bar; o ícone pisca abaixo de 0,9 bar só acima de 3500 rpm com o líquido entre 50 e 60 °C. `oleo.pressao_alerta` passou de 30 kPa suposto a 90 kPa de documento, com 3 fatos novos da janela (`oleo.alerta_*`); a E018 (Python e TypeScript) acende o alerta só dentro da janela. Antes: alerta no quente em marcha lenta; depois: o interruptor indica pressão baixa, mas o painel não pisca. Validação fraca (regra escrita antes): 131 kPa a 60 °C e 3500 rpm, faixa RSS de 90,6 a 163,8 kPa, passa por 0,6 kPa. Páginas E018, F5-OLEO e Sensibilidade atualizadas.
- **P08** E016: diâmetros do cilindro mestre e da pinça traseira e alavanca do pedal (anúncio de peça ou catálogo).
  - **Procurado em 21/12/2026, sem achar (continua aberta).** `pdftotext` nos manuais locais (Training Notes, service manual carburada, manual FI 2014, service station) por diâmetro de mestre, de pistão da pinça, relação de alavanca, comprimento de pedal e atrito: nada. Na web, a busca por diâmetro do pistão da pinça e do furo do mestre só trouxe ZigWheels e Wikipedia (pinça de 2 pistões, disco de 300 mm) e um 13 mm de mestre do Pulsar 150 (Alibaba, outra moto: não vale). Sem a rodada de anúncios da P15 (Mercado Livre e eBay pedem o seu navegador), não há dado para refazer a E002 e a E016; os fatos `freio.d.*` e `freio.t.*` ficam como estão.
- **P15** Procurar em Mercado Livre, eBay, AliExpress, Boodmo e Amazon peças isoladas com cotas ou escala: amortecedor traseiro (comprimento olho a olho e curso), balança (foto lateral), pinhão com a tampa, tubos do garfo invertido de 33 mm. Cada cota vira fato com o link do anúncio e confiança média. Resolve P04, P05 e parte das P22 a P26 (cotas que a P10 deixou como suposição).
  - **Rodada 1 (21/12/2026), sem cota nova; continua aberta.** 5 subagentes de busca na web (monoshock e balança; garfo e mesas; pinhão, tampa e freios; radiador, ventoinha e óleo; pistão, biela e injetor), ~130 buscas e leituras, com modelos compatíveis (Pulsar NS200, Dominar 200, RS200/AS200, Rouser NS200, KTM Duke 200 só onde o anúncio declara). Mercado Livre, eBay, Scribd, Alibaba, eauto.co.in e Under The Hood deram 403/429, e a busca do agente é fraca; nenhum fato mudou. **Não achado em lugar nenhum:** curso, comprimento e olhais do monoshock e distância pivô→olhal (P05); altura do pinhão e a tampa do pinhão (P04); offset das mesas, distância entre tubos e comprimento do tubo do garfo USD (P19); diâmetros de êmbolos e razões de alavanca de mestres e pinças (P02, P08); cotas do radiador e da ventoinha e dissipação (P23, P27); massas do pistão e da biela e distância entre centros da biela (P28); vazão e código do injetor e furo da borboleta (P26); cotas da tela e da bomba de óleo (P24).
  - **Pistas que ficaram (códigos e apoio, confiança média ou baixa; nada virou fato):** monoshock JL122006, balança JL122013, parafuso M10 dos olhais (prancha 28); kit bloco e pistão 36JL0007, biela JF531007, kit de virabrequim 36JU0036; radiador JL601200 (núcleo JL601234, tampa JG601235), ventoinha possivelmente JG601237 e motor JG601400 (Scribd, a conferir no PDF local); filtro JG571014 ligado ao HF155 (Ø41 × 69 mm) por 3 varejistas (elo entre os dois códigos é inferência; P24); pinça traseira DK151083; mestre dianteiro DJ191056. Mola do garfo USD com 370 mm livres e 210 ml de óleo por perna (Training Note USD, já nos manuais locais, ainda sem fato; P18). Passo da corrente 15,875 mm (520). Sanidade do monoshock: amortecedores de 400 cc têm 60 a 66 mm de curso para ~120 mm de roda, o que apoia olhal mais longe do pivô que os 12 cm (argumento indireto, não medida).
  - **Rodada 2 (21/12/2026), navegador do app, sem achar:** Mercado Livre BR e eBay devolveram 403 também no navegador do app (não contornado); Boodmo está em manutenção; a busca "pulsar ns200 front fork triple clamp" no AliExpress só trouxe braçadeiras universais, nenhuma mesa da NS200. Falta tentar no Chrome do dono (Claude in Chrome) ou ele mesmo mandar links.
  - **Rodada 3 (21/12/2026), Chrome do dono (Claude in Chrome), Mercado Livre BR abriu:** buscas por amortecedor, código JL122006, mesa do garfo, radiador e ventoinha, kit de pistão e injetor. Só anúncios genéricos de importação, sem cota de peça original. Único número: ventoinha "Bajaj Pulsar Ns 200 As Rs" (https://www.mercadolivre.com.br/ventilador-de-radiador-bajaj-pulsar-ns-200-as-rs/up/MLBU6427927012, marca Generic, China, 21/12/2026): diâmetro 19 cm, 7 pás, 400 g; a descrição é de um radiador de quadriciclo de 150 a 250 cc, e 3 anúncios irmãos trazem 1 cm e 1 g (campo preenchido por placeholder). Confiança baixa; não troca `arrefecimento.ventoinha_diametro` (0,17 m, suposição). Monoshock genérico (MLBU6275879166) sem cotas; kits de pistão de 72 mm (MLBU6279202745) sem peso; o injetor, a mesa do garfo e a busca pelo código JL122006 não trouxeram nada da NS200. Para cota real falta abrir fotos com escala ou um anúncio de loja oficial; o Chrome do dono funciona, então vale ele indicar anúncios específicos.
  - **Rodada 4 (21/12/2026), sites além do Mercado Livre:** criada a lista `docs/fontes-sites.md` (sites, estado do acesso e achados). bajajmatriz.com (México) e 99rpm.com (Índia) abrem no Chrome do dono e dão os **códigos da versão FI com garfo invertido** (monoshock JF122134, garfo JL121032, mestres, pinças, ABS, injetor JG611007, corpo de borboleta JL611205, bomba AA201375, ventoinha, radiador, pistão JL521200), que resolvem o "a confirmar" de códigos das P22 a P26; nenhum traz cota ou peso. eBay segue 403 no Chrome; Amazon.in é recusado pela ferramenta; busca por código no Google-like não achou vazão, curso nem peso. Falta aplicar os códigos nas fichas de `dados/catalogo/*.json` (não feito: muda o catálogo) e buscar cotas por esses códigos em sites de reposição.
  - **Rodada 5 (21/12/2026), eBay depois que o dono abriu o site:** abre no Chrome do dono. Buscas por monoshock, balança, radiador, ventoinha, caliper e código JL122006: só acessórios da NS200 e peças da KTM Duke 200 (quadro diferente); as fichas não trazem cota. Sem fato novo.
  - **Rodada 6 (21/12/2026), fóruns:** Reddit é recusado pela ferramenta; Team-BHP, xBhp e DuckDuckGo abrem no Chrome do dono. Sem cota nova de monoshock, balança, pistão, injetor, radiador ou garfo. Só dois pontos: (1) revisão de dono no Team-BHP cita 90 mm de curso traseiro, contra 120 mm dos manuais (relato único, não muda o fato); (2) o Team-BHP diz que a NS200 2026 da Índia troca o garfo de 33 mm por um de 37 mm; o dono esclareceu que a do Brasil é de 33 mm e a de 37 mm (lançada em dezembro de 2026, painel TFT) ainda não chegou, então os fatos do garfo seguem em 33 mm (P18, P19). Fio de 1.700 páginas do xBhp não deu para varrer.
  - **Rodada 7 (21/12/2026), refazendo os 403/429 no Chrome do dono:** eauto.co.in e topgearauto.in abrem, mas as fichas do amortecedor Endurance da NS200 só têm foto e compatibilidade (sem comprimento, curso nem peso); Boodmo segue em manutenção; Reddit e Amazon.in continuam recusados pela ferramenta (não é CAPTCHA). Sem fato novo.
  - **Rodada 8 (21/12/2026), Reddit e Amazon via navegador embutido (P29):** `www.reddit.com` abriu sem login (`old.reddit.com` pediu login; `r/Dominar` banido), `amazon.com.mx` abriu completo, `amazon.in` retornou verificação anti-bot HTTP 202 e `amazon.com` bloqueou páginas `/dp/` (não contornados). Achados registrados em `docs/fontes-sites.md` (sem alterar `dados/fatos.json`): monoshock Endurance `S3C0100101` (`amazon.com.mx/dp/B0HB7LFLXM`) lista `32 cm` estendido e `3 kg` (dentro da faixa 0,29–0,34 m já existente em `monoshock.comprimento`, sem curso); ventoinha YUEHISY `102 mm / 363 g` conflita com o tamanho típico e com o anúncio ML de 19 cm (baixa confiança); pinças dianteiras genéricas `85 mm` entre furos M8 e `762 g` (sem Ø de pistão); Reddit trouxe código `36DH4179` (kit de pino da pinça USD 2023) e relatos qualitativos (USD 33 mm; monoshock Dominar mais curto). Nada de balança, offset, peso isolado de pistão/biela, vazão de injetor ou radiador.
  - **Rodada 9 (21/12/2026), tampa do pinhão nos catálogos locais:** `pdftotext` nos catálogos de peças (UG2 FI ABS 2026, Euro 3/4 2019) mostra a prancha "Chain Case & Under Belly Pan" (prancha 45 da UG2) só com códigos e nomes (COVER ASSLY CHAIN, TUBE HUGGER etc.), já registrados nas fichas de `transmissao.json`; nenhuma cota. O `bajaj-pulsar-ns200-parts-manual.pdf` é escaneado (sem texto). Sem fato novo; P04 segue sem a altura do pinhão. Continua aberta: só o dono, com links ou capturas do Mercado Livre, destrava as cotas.
  - **Próximo passo:** o Mercado Livre e o eBay pedem você com um navegador de verdade. Busque por JL122006, JL122013, DK151088, DJ151075, DJ191056, DK151031, 36JL0007, JF531007, "mesa NS200 invertida", "radiador NS200", e mande os links ou capturas (escala conhecida: entre-eixos 1363 mm); o agente registra as cotas como fatos. Pode também procurar a prancha "Chain Case" no `manuais/bajaj-pulsar-ns200-parts-manual.pdf` para a tampa do pinhão.
- **P16** E019: um teste de consumo com a velocidade declarada, para a validação deixar de ser fraca (hoje: Autocar India 2012, 41,1 km/l na estrada e 35,9 km/l na cidade).
- **P17** E011: o wobble depende quase só do amortecimento da direção, que é suposto; a faixa dele leva o limite de 125 a 235 km/h.
- **P18** E009: rigidez do garfo invertido e curso real (hoje 14 N/mm estimado e 130 mm do garfo convencional).
  - **Procurado em 21/12/2026, sem achar (continua aberta).** `pdftotext` nos manuais locais (Training Notes FI USD, MU UG2 2025, manual da Dominar, folheto BR, service manual FI 2014, Training note 200NS, service station) e busca na web (Bajaj Tailândia/Nepal/Sri Lanka, Autocar India, ZigWheels, YourStory): nenhum publica o curso nem a constante da mola do USD; os 130 mm são do garfo convencional. Só saiu o que as Training Notes (p. 91) dão: mola de 370 mm livres e 210 ml de óleo por perna, agora fatos novos `garfo.mola_comprimento_livre` e `garfo.oleo_volume` (documento, confiança média; nenhum modelo os usa). `garfo.rigidez` e `garfo.curso` seguem suposto e do convencional, com nota. Sem diâmetro de arame e espiras não há como derivar k. Próximos: service manual em inglês da FI USD ou da Rouser NS200 FI; anúncio da mola do garfo com peso, arame ou constante (P15); fórum que cite o curso do USD.
- **P19** E008 e E009: cáster e trail da versão com garfo invertido (o manual do proprietário indiano de 2026 não traz).
  - **Procurado em 20/12/2026, sem achar (continua aberta).** Manuais locais (`pdftotext`: caster, castor, trail, rake, cáster, ángulo de dirección, avance, lanzamiento, head angle): só o service manual da carburada traz o dado (26°, 85 mm, os fatos de hoje); o MU UG2 2025, o manual da Dominar, as Training Notes, o manual da FI ABS, o service station manual e o folheto BR não trazem. Web: sites da Bajaj (Índia, Sri Lanka, Nepal, Tailândia, Argentina), Autocar India, BikeWale, ZigWheels, Bike India, DriveSpark, Rushlane, Wikipedia, bikez, soymotero, mundomotero, motos0km, Motonline, motorradundreisen e TopGear PH: nenhum publica o da versão USD 2023+.
  - **Nova rodada em 21/12/2026, sem achar (continua aberta).** Buscas por rake, caster e trail da NS200 FI USD e da Rouser NS200 FI: só reapareceram sites já varridos (Bajaj Equador e Colômbia, Autocar India, YourStory, Wikipedia). A Training Note "Pulsar NS 200 Fi ABS USD TD Rev1" (hubspot) é o mesmo documento que já temos em `manuais/Training Notes pulsar ns200.pdf`, sem cáster nem trail. O manual "Pulsar 200 NS / Rouser 200 NS" do todomecanica.com (link 6380) não foi aberto: é provavelmente o da carburada, que já está nos manuais locais. Os 26° e 85 mm seguem da carburada.
  - Pista (não é prova): o entre-eixos de 1363 mm é igual nas duas gerações, o que sugere o mesmo quadro; o trail ainda depende do offset das mesas do garfo invertido. Próximos passos: o service manual em inglês da FI USD ou da UG2, ou o da Kawasaki Rouser NS200 FI (Filipinas), que costuma trazer cáster e trail; e anúncio das mesas do garfo de 33 mm com o offset (P15).
- **P21** Páginas do catálogo carburado que valem para a versão injetada; vídeos de retífica. Baixa prioridade.
- **P22** Freio traseiro (surgiu na P10.1): a posição do eixo do pedal discorda 6 cm em altura entre a figura do Anexo C e a foto BR retroprojetada (`freio.t.pedal_z`); a pinça, o mestre e o reservatório só têm a figura de CAD como fonte. Procure foto do lado direito com a pinça visível (anúncio, P15) e os códigos da versão com ABS: as 2 mangueiras, a roda fônica e o sensor traseiros não estão no catálogo local (é da carburada sem ABS). A espessura da pastilha nova também diverge entre manuais (9,0; 7,3; 6,0 mm).
- **P24** Lubrificação (surgiu na P10.3): a tela (`oleo.tela_*`), o rotor e a engrenagem da bomba (`oleo.bomba_*`) são suposições sem cota; a posição do filtro e o lado do interruptor no cabeçote também. O filtro (Ø41 × 69 mm) vem do HF155, que anúncios dão para a Dominar 200 e a Pulsar 200 NS: falta confirmar a equivalência com o JG571014 numa fonte da Bajaj ou do fabricante. A pressão de abertura da válvula de alívio não é publicada. Procure anúncio da tela JG571024 e da bomba JU571000 com medidas (P15).
- **P28** Motor (surgiu na P11.1): achar a massa do pistão (com pino e anéis) e da biela da NS200 (anúncio com balança ou catálogo; os manuais só dão os diâmetros do pé, 17 mm, e da cabeça, 33 mm) para trocar as suposições `motor.massa_pistao` (0,15 a 0,26 kg) e `motor.massa_biela` (0,16 a 0,30 kg); e tirar a pressão de pico (`motor.pressao_pico`, 45 a 80 bar, suposta) de um diagrama p × V no modelo do ciclo da E014, o que também ajuda a P11.3.
- **P27** Arrefecimento (surgiu na P11.2): achar um dado de dissipação do radiador da NS200 ou de um equivalente (kW por diferença de temperatura e vazão de ar, ou a vazão da ventoinha), em anúncio ou ficha de reposição, e conferir a página do Heywood (cap. 12) do fato `arrefecimento.calor_por_potencia_plena`. Hoje a troca suposta da ventoinha (`arrefecimento.ua_ventoinha`, 35 a 100 W/K) decide a E017 parada e a P11.2 em velocidade, e as puxa para lados opostos: um radiador mais forte esfriaria demais a moto parada; um mais fraco a faria ferver na estrada, o que motos de rua não fazem.
  - **Feito (24/12/2026), só verificação.** Ensaio publicado de uma moto de 175 cm³ (Tan e Yuan, 2025, doi 10.12198/j.issn.1673-159X.5358), escalado para a NS200: três fatos mudaram, e a P11.2 se inverteu (em 6ª o vento segura em qualquer velocidade; na potência máxima, a partir de 22 km/h). A moto parada não mudou; virou a P44. A página do Heywood não foi conferida: o valor dele virou só a ponta de cima da faixa. Detalhes em `experimentos/E017-arrefecimento.md`.
- **P26** Injeção (surgiu na P10.5): o furo do corpo de borboleta (`injecao.borboleta_diametro`, suposto igual aos 33 mm do carburador), a flange da bomba e as posições da bomba e da caixa do filtro são suposições; os manuais da FI não dão cota e a busca por anúncio (20/12/2026) só achou o código da bomba, JL171856, de vendedor (FridayParts), sem medidas. Faltam o código e a vazão estática do injetor (com ela, a página converteria os ~14 mm³ por ciclo da E019 em tempo de abertura e conferiria contra os 1,5 a 10 ms do manual), os códigos da FI do corpo de borboleta, do TPS, do TMAP, da ECU e da caixa do filtro, e a confirmação de dois pontos: a bomba entra pelo fundo do tanque? há filtro na linha (o manual de 2014 cita, a nota de 2023 mede a pressão direto na bomba)? A pressão (2,5–2,9 bar em 2014; "3,5 bar" e "2,5 kg/cm²" na nota de 2023) e a vazão (180 ou 110 ml em 10 s) discordam entre os documentos.
- **P25** Elétrica (surgiu na P10.4): o catálogo local é da carburada (estator JL351038, 0,8 Ω); a FI tem 0,4 a 0,6 Ω e outro código (anúncio dá JG351005, DT351006 e DT351008; regulador DT402004): confirmar numa fonte da Bajaj. Faltam cotas de peça original do rotor (`eletrica.rotor_diametro`), do regulador (`eletrica.regulador_lado`) e do motor de partida; o estator de Ø100 mm vem de peça de reposição. O anúncio da bateria repete 10,5 cm no comprimento e na altura (o padrão de 8 a 9 Ah é 150 × 87 × 105 mm): achar outra fonte. A posição sob o banco (`eletrica.bateria_x`, `_z`) foi lida a olho na figura do chicote. Por fim, o diagrama de carga da FI desenha o estator em triângulo e a E012 o trata em estrela (`Rph` = metade da resistência entre fases): conferir se a calibração muda (é modelo, não geometria).
- **P23** Arrefecimento (surgiu na P10.2): o tamanho do núcleo do radiador (260 × 180 × 22 mm), a hélice da ventoinha (170 mm) e a posição do radiador e do reservatório são suposições (`arrefecimento.radiador_*`, `arrefecimento.ventoinha_diametro`); nenhum manual dá cota e a busca pelo código JL601200 não achou anúncio com medidas. Procure anúncio do radiador ou da ventoinha com medidas ou escala (P15) e uma foto do lado direito com o radiador sem a carenagem. Confira também os códigos: na leitura das pranchas, o termostato (prancha 3, JL601237) e a ventoinha (prancha 15, JG601237) quase coincidem, e a versão FI pode ter outros (catálogo local é da carburada).

---

## P29: busca em Reddit e Amazon (rodar quando o acesso for liberado)

**Por que existe.** Na P15 (21/12/2026) o Reddit e a Amazon.in foram recusados pela ferramenta do Chrome ("Claude cannot access this site"), e a busca da web exclui o Reddit (erro 400, "domains are not accessible to our user agent"). Não é CAPTCHA: é política da ferramenta. Não contorne (nem por outro navegador, proxy ou espelho). Rode esta pendência quando um destes valer: (a) a ferramenta passar a acessar os dois sites; (b) o dono colar os textos aqui; (c) o dono rodar com outro agente que tenha acesso e trouxer os resultados.

**Ler antes:** `AGENTS.md`, `docs/fontes-sites.md` (estado dos sites e códigos da NS200 FI USD), a entrada da P15 em `docs/pendencias.md` (o que já foi procurado e não achado) e a lista de pendências abertas (P01 a P28).

**Fazer:**
1. Reddit: buscar em r/IndianBikes, r/BajajPulsar, r/pulsar, r/MotoBR, r/motorcycles e r/Dominar (e o que mais aparecer), em inglês, português e hindi transliterado. Termos: NS200 rear shock/monoshock length, travel, stroke, replacement; swingarm length, pivot, extended swingarm; triple clamp/yoke offset, rake, trail, USD fork 33 mm; fork oil level/volume/spring rate; piston/conrod weight, 72 mm; injector flow cc/min, throttle body 33 mm; radiator/fan size; master cylinder/caliper piston size; sprocket cover; dyno torque curve; códigos Bajaj JF122134, JL121032, JL122013, JL611205, JG611007, JL521200.
2. Amazon (amazon.in, amazon.com, amazon.com.br, amazon.com.mx): anúncios com cotas e fotos com escala de: amortecedor traseiro, balança, mesas do garfo, tubos do garfo invertido, radiador, ventoinha, kit pistão e biela (com peso do produto, não de envio), injetor, corpo de borboleta, mestres e pinças, tampa e pinhão. Olhe "Product information", "Item dimensions", "Item weight", perguntas e respostas e avaliações com medidas.
3. Para cada achado: URL, data de acesso, autor ou vendedor, modelo declarado, como a cota foi obtida (especificação escrita, desenho cotado, foto com escala conhecida, relato de dono) e confiança. Relato de dono em fórum é confiança baixa; anúncio com especificação escrita, média.
4. Cota que passa para fato entra em `dados/fatos.json` (método "documento" ou "foto-calibrada", faixa, fonte {documento, local}), só se resolver uma pendência aberta e não conflitar com manual (conflito: anote e deixe o manual valer). Atualize `docs/fontes-sites.md` (estado do Reddit e da Amazon) e a entrada da P15.
5. Garfo: a moto do dono é a do Brasil, com **33 mm**; ignore dados do garfo de 37 mm lançado na Índia em dezembro de 2026.

**Pronto quando:** os dois sites foram consultados (ou o motivo de não terem sido está escrito), cada achado está registrado com fonte e confiança, e `docs/fontes-sites.md` e a P15 foram atualizados. Se nada útil for achado, escreva em 3 linhas o que foi procurado e onde, e deixe a pendência aberta.

**Não fazer:** contornar o bloqueio; inventar número; tratar peso de envio como peso da peça; chamar de "validado" algo que só foi verificação.

**Feito (2026-12-21).** Consulta executada pelo navegador embutido: `www.reddit.com` abriu sem login (`old.reddit.com` pediu login; `r/Dominar` banido), `amazon.com.mx` abriu buscas e `/dp/`, `amazon.in` bloqueou com verificação anti-bot (HTTP 202) e `amazon.com` bloqueou `/dp/` com anti-bot (não contornados). Achados registrados com URL, vendedor/autor, data e confiança em `docs/fontes-sites.md` e na Rodada 8 da P15; nenhum fato novo em `dados/fatos.json` (o monoshock Endurance `32 cm` estendido apenas corrobora a faixa 0,29–0,34 m já cadastrada, e as demais cotas são placeholder, conflitantes ou não resolvem as pendências abertas).

---

## P09 Página N1 de manutenção

**Ler:** plano (Fases e ordem, F7 manutenção), `dados/manutencao/`, `lab/src/manutencao.ts`, `lab/src/ui/manutencao.ts`, `docs/lotes/lote-01-trem-de-forca.md` (modelo de lote).
**Fazer:** construir a página única de manutenção a partir de `dados/manutencao.json` (já há a primeira N1, do trem de força). Leva M1: 7 sistemas com física. Leva M2: 6 sistemas só de manutenção. Cada item de manutenção cita a fonte (manual de serviço).
**Pronto quando:** a página lista os sistemas das duas levas, o teste de contrato passa e cada intervalo ou torque tem fonte.
**Não fazer:** inventar intervalo ou torque.

**Feito (25/12/2026).** 17 guias em `dados/manutencao/`, com ignição, partida, escapamento e luzes e painel agora em páginas próprias, “para que serve” e códigos de falha. Corrigidas as citações que davam a numeração do manual da UG2 como do manual BR (folga de válvulas passa a 20.000 km). O teste `lab/test/manutencao.test.ts` cobre os sistemas das duas levas. Conferência das fontes por juiz sem contexto: P51.

## P11 Outras perguntas das levas (seção "Outras perguntas" dentro do experimento)

Cada uma é uma seção nova no experimento existente. Siga a validação por dado publicado: procure primeiro um dado que a resposta preveja; sem ele, rotule "só verificação".
- **P11.1** E004/E014: no corte de 10.500 rpm, a velocidade média do pistão e as forças de inércia na biela ficam no típico de motores de rua? (esforço médio)
  - **Feito (2026-12-20), só verificação.** Seção "Outras perguntas" da E004 (a cinemática biela–manivela já estava nela). Modelo `inercia_pistao`/`inerciaPistao` em `trem` (Python e TypeScript, casos novos). No corte: velocidade média de 17,2 m/s, acima dos 8 a 15 m/s de motores de série (Heywood, cap. 2) e abaixo de competição; máxima de 27,8 m/s; aceleração no PMS de 37 km/s² (~3800 g); força de inércia de 10,2 kN (8,0 a 12,7), ~42 % da força dos gases no pico. Massas e pressão de pico são suposições (P28).
- **P11.2** E017: a partir de que velocidade o vento sozinho segura o motor abaixo de 98 °C em plena carga, sem a ventoinha? (esforço médio; radiador × velocidade do ar é suposição nova)
  - **Feito (2026-12-20), só verificação.** A E017 ganhou "Outras perguntas": radiador × vento de marcha, ancorado no fato da ventoinha, e calor ao líquido = 0,8 × potência no eixo (4 fatos novos com faixa). Base a 30 °C: em plena carga em 6ª o vento segura até 100 km/h, falha de 100 a 132 km/h e só volta acima da máxima em plano; com a potência máxima não segura em nenhuma velocidade alcançável; em plano, até 124 km/h. Faixa RSS de 75 a 162 °C a 100 km/h: decide o radiador suposto (P27). O fato `arrefecimento.calor_por_potencia_plena` cita o Heywood (cap. 12) sem a página conferida. Modelo em `ref/modelos/arrefecimento.py` e `lab/src/modelos/arrefecimento.ts`, página em `lab/src/ui/leva2.ts`.
- **P11.3** E019: qual a velocidade mais econômica, por marcha? (esforço alto: pede consumo específico variando com carga e rotação, do modelo do ciclo da E014; validação fraca. Veja P16.)

## P12 F8.1 em diante: lotes de catálogo por sistema

**Ler:** `docs/lotes/lote-01-trem-de-forca.md` (roteiro revisado, é o modelo), `docs/lotes/custos.md`, plano (F8).
**Fazer:** um lote por sessão nova, com 3 a 5 pranchas: fichas, links e fotos com proveniência, página N1 do sistema, 3D A ou L1 das peças principais. Ordem: freio, trem de força, suspensão, elétrica, arrefecimento, depois os outros. O freio dianteiro ficou para depois porque o catálogo local é da carburada.
**Pronto quando (por lote):** o teste do catálogo passa; as fichas novas têm código com fonte, foto com sha256 e selo de nível; a tabela de cobertura do plano foi atualizada.
**Regra:** cada lote mexe só em `dados/catalogo/`, nas fotos e no 3D das peças do lote, em ramo próprio, com merge depois do teste de contrato. Fatos, modelos físicos e grafo ficam com a sessão principal.
**Andamento (21/12/2026):** lote 1 (trem de força) e lote 2 (suspensão e quadro: pranchas 27, 28 e 40) feitos. Lote 2: 52 fichas (`ref/catalogo/lote02.py`, transcrição dupla conferida por script, igual nos códigos e quantidades), página N1 `#MAN/suspensao` (torques, intervalos, troca do óleo do garfo USD, sintomas, E009 a E011), teste `lab/test/lote02.test.ts`. **Sem 3D novo e sem lojas**: as principais levam pendência com o motivo (quadro só tem casca L0; geometria do monoshock espera a P05; sem cotas de rolamento e eixo do pivô; a prancha 40 é do garfo convencional da carburada, não do USD da BR). **Lote 3 (elétrica), 21/12/2026:** pranchas 17, 23, 24, 56 e 56A, 71 fichas (`ref/catalogo/lote03.py`, transcrição dupla igual em códigos e quantidades; as 10 diferenças são linhas só da AS 200), página N1 `#MAN/eletrica` (bateria, carga, partida, ignição, fusíveis), teste `lab/test/lote03.test.ts`; sem 3D novo (CDI, bobinas, velas e roda livre da partida sem cota) e sem lojas. **Lote 4 (arrefecimento), 21/12/2026:** pranchas 13 e 15 e os itens de arrefecimento da 3 (11, 12, 12A e 13), 53 fichas (`ref/catalogo/lote04.py`; transcrição dupla igual em códigos e quantidades, as 3 diferenças são linhas só da AS 200; os itens do balanceador da prancha 13 foram para o sistema do motor), página N1 `#MAN/arrefecimento` (líquido, termostato, ventoinha, tampa de pressão, intervalos, E017 e E018), teste `lab/test/lote04.test.ts`; sem 3D novo e sem lojas. **Lote 5 (motor), 21/12/2026:** pranchas 3 (sem os itens de arrefecimento e o interruptor de óleo), 4, 5, 6 e 7, 59 fichas (`ref/catalogo/lote05.py`; transcrição dupla igual em códigos e quantidades, as 4 diferenças são linhas só da AS 200; pistão, biela, virabrequim e cilindro ganharam código, prancha e item; fotos das pranchas 4 e 5 copiadas para `lab/public/catalogo/fotos/`), página N1 `#MAN/motor` (folga de válvulas, compressão, limites de serviço, torques, E014 e E004), teste `lab/test/lote05.test.ts`; sem 3D novo e sem lojas. Ficaram para outro lote a tampa do cabeçote (prancha 1) e a carcaça (11 a 14). **Lote 6 (tampa do cabeçote, carcaças, lubrificação), 21/12/2026:** pranchas 1, 11, 12 e 14, 62 fichas (`ref/catalogo/lote06.py`; transcrição dupla igual em códigos e quantidades, exceto o item 6 da prancha 11, impresso "36 JI00 39" e mantido como está, com pendência de conferir se é JI ou JL; as outras diferenças são linhas só da AS 200; a tela, o filtro, o bico e a bomba de óleo foram para o sistema da lubrificação; foto da prancha 1 copiada para `lab/public/catalogo/fotos/`), página N1 `#MAN/lubrificacao` (óleo, filtro, tela, bomba, torques, intervalos, E018 e E014), teste `lab/test/lote06.test.ts`; sem 3D novo e sem lojas. Divergência registrada: o manual BR manda óleo 10W50 sintético ou 20W50, e o catálogo e as Training Notes dizem 20W50 API SL. **Lote 7 (alimentação e cabos), 21/12/2026:** pranchas 19 (carburador), 20 (caixa do filtro de ar) e 48 (cabos de comando), 45 fichas (`ref/catalogo/lote07.py`; transcrição dupla igual, a única diferença é uma linha só da AS 200; foto da prancha 48 copiada para `lab/public/catalogo/fotos/`). **A prancha 19 é do carburador da carburada; a Dominar BR é injetada**: as fichas dela levam pendência de variante (equivalentes JL611205 corpo de borboleta e JG611007 injetor, sem cota), exceto a luva da admissão e o TPS, que existem nas duas. Página N1 `#MAN/injecao` (filtro de ar, borboleta, bomba, vazão de 110 ml em 10 s, intervalos, E019), teste `lab/test/lote07.test.ts`; sem 3D novo e sem lojas. **Lote 8 (roda dianteira, freio traseiro, farol e carenagem), 21/12/2026:** pranchas 33, 37, 38 e 51, 78 fichas (`ref/catalogo/lote08.py`; transcrição dupla igual, as diferenças são linhas só da AS 200; foto da prancha 51 copiada para `lab/public/catalogo/fotos/`; o disco dianteiro da prancha 33 completou `freio.d.disco`, que é da carburada de 260 mm e leva pendência de variante; a carenagem e o farol também levam aviso de variante), página N1 `#MAN/freio_traseiro` (pastilhas, disco, fluido, pedal, torques, intervalos, E016), teste `lab/test/lote08.test.ts`; sem 3D novo e sem lojas. Falta a prancha 35 (freio dianteiro, por último) e as pranchas que ainda não têm imagem separada. **Lote 9 (freio dianteiro e EVAP), 21/12/2026:** pranchas 34, 35 e 21, 45 fichas (`ref/catalogo/lote09.py`; transcrição dupla igual, as 2 diferenças são linhas só da AS 200; as imagens das pranchas 34 e 21 foram extraídas do PDF, página = prancha + 14, e gravadas em `manuais/img/pecas/` e `lab/public/catalogo/fotos/`; `36DH1902` está impresso "36 Dh19 02"). **O catálogo é da carburada, sem ABS e com disco de 260 mm**: as fichas da manete, do mestre, da pinça e das pastilhas levam pendência de variante; a BR tem outros códigos (mestre DJ191056, pinça DJ151075) sem cota. Página N1 `#MAN/freio_dianteiro` (pastilhas, disco, torques, ABS, fluido, E002 e E006), teste `lab/test/lote09.test.ts`; sem 3D novo e sem lojas. Com isso as pranchas do catálogo que já têm imagem estão todas cobertas; restam as pranchas sem imagem separada (2, 9, 10, 22, 25, 26, 29 a 32, 39, 41 a 47, 49, 50, 52 a 55 e outras), que se extraem do PDF (página = prancha + 14). **Lote 10 (câmbio, escapamento, suportes do motor e protetor da corrente), 21/12/2026:** pranchas 9, 10, 22, 26 e 49, 66 fichas (`ref/catalogo/lote10.py`; transcrição dupla igual em todos os códigos, as diferenças são linhas só da AS 200; imagens extraídas do PDF em 1400 × 990). **Aprendizado:** a página do PDF é a prancha + 14 até a 40 e a prancha + 15 depois (a "40 A" entra no meio); a primeira extração da 49 saiu com a prancha 48, o subagente que lia as imagens avisou, e a imagem foi refeita antes de gravar qualquer ficha. Página N1 `#MAN/cambio_escape` (limites de serviço de garfos e tambor, torques da fixação do motor e do silencioso, intervalos, E004 e E011), teste `lab/test/lote10.test.ts`; sem 3D novo e sem lojas. Pendência de variante no escapamento (BS IV com conversor catalítico; a BR é BS VI) e no mecanismo de câmbio (duas versões no catálogo). A ficha do protetor da corrente (prancha 49) guarda uma pista para a P04. **Lote 11 (rodas e pneus, guidão, garfo B e painel), 21/12/2026:** pranchas 32, 39, 40 A e 47, 45 fichas (`ref/catalogo/lote11.py`; transcrição dupla: uma divergência, o item 17 da prancha 39, que eu li como JL152023 e a segunda leitura como JL151023; a imagem confirma JL151023 e a ficha foi corrigida; as demais diferenças são linhas só da AS 200). A 40 A vira prancha 40, item "N (prancha 40 A)"; as pernas "K16A-ABS" (JL121007 e JL121006) são de uma versão com ABS cujo tipo de garfo a prancha não diz (pendência de variante, P18 e P19). Os pneus 100/80-17 e 130/70-17 e os aros 2,5×17 e 3,5×17 batem com a BR. Página N1 `#MAN/rodas_guidao` (pressões 25/28/32 psi, sulco, empeno, torques do eixo e do guidão, E006 e E011), teste `lab/test/lote11.test.ts` (e o teste do lote 2 foi restringido às fichas p40., por causa das p40a.); sem 3D novo e sem lojas. **Lote 12 (tanque, tampas, banco e lanternas), 21/12/2026:** pranchas 42, 43, 44, 53 e 54, 88 fichas (`ref/catalogo/lote12.py`; transcrição dupla igual em todos os códigos e quantidades, as 4 diferenças são linhas só da AS 200; o subagente confirmou o número impresso no topo de cada imagem; imagens extraídas do PDF, prancha + 15). **O tanque da prancha 42 é o da carburada** (torneira, tubo ao carburador); as fichas levam pendência de variante (a BR tem a bomba dentro do tanque, P26). Página N1 `#MAN/tanque_luzes` (capacidade, torques do tanque, da bomba, do farol e do painel, intervalos, E001 e E019), teste `lab/test/lote12.test.ts`; sem 3D novo e sem lojas. Faltam as pranchas 2 (SAI), 25 (banco), 29 a 31 (descansos, para-lamas, cavaletes), 41 (tampas do radiador), 50 (protetor inferior) e as das versões AS (45, 46, 52, 55), que não valem para a NS200. **Lote 13 (SAI, banco, pedaleiras, para-lamas, cavaletes, tampas do radiador e protetor inferior), 21/12/2026:** pranchas 2, 25, 29, 30, 31, 41 e 50, 100 fichas (`ref/catalogo/lote13.py`; transcrição dupla igual em todos os códigos e quantidades, as 7 diferenças são linhas só da AS 200; as confusões D/0, C/0 e I/l do subagente foram conferidas: as duas leituras coincidem; `36JI0041` está impresso "36 JI00 41"). **Com isso todas as pranchas do catálogo de peças que valem para a NS200 têm fichas** (ficam de fora só as das versões AS: 45, 46, 52 e 55). Página N1 `#MAN/cavaletes_banco` (torques das pedaleiras, do cavalete e do para-lama, graxa dos pinos, interruptor do cavalete lateral, E001), teste `lab/test/lote13.test.ts`; sem 3D novo e sem lojas. **Catálogos da motosqro e da Modenas (21/12/2026, abertos a pedido do dono):** os dois PDFs baixaram direto pelo `curl` (o desafio da Shopee só aparece no navegador, não no arquivo, então não precisei dele). **Os dois são o mesmo catálogo Euro III/IV da Bajaj, sem cotas**: `motosqro.com/files/SPC-Pulsar-NS-200-EURO--2019-12-09-.pdf` (13,6 MB, 91 páginas, **revisão de dezembro de 2019**, versionada em `manuais/bajaj-pulsar-ns200-euro3-4-parts-catalogue-2019-12-motosqro.pdf`) e `modenas.my/file/product/1671413472.7XsMe.pdf` (54 MB, 91 páginas, capa "NS200 FI ABS Euro 4 Parts Catalogue" da Modenas, a fabricante malaia que monta a NS200; **não versionado**, por ser cópia do mesmo conteúdo, com 15 códigos de diferença de pouco uso, como disco traseiro preto 52JL0142). O que a motosqro tem a mais que o da bajaj.by é a **Amendment Sheet** (páginas 133 e 134, com data), que mostra o que mudou em 2017–2019: 11 códigos novos ou substituídos entraram nas fichas (`ref/catalogo/lote14_euro4.py`, "a confirmar"): **embreagem DT551409** (substitui o DT551400 desde jul/2017), kit de discos de fricção **36DT0084** (nov/2018), kit da carcaça da embreagem e engrenagem primária **36DT0055**, **ventoinha do radiador JP601235** (adicionada em 22.08.19; o JG601237 do catálogo local ficou antigo), pigtail do interruptor de óleo **JL402219** (13.09.19), eixo do balancim JL511114, conjunto do comando JL511241, **ECU** (JL351411 substituído pelo JF351404 em 15.12.17), pedaleiras principais 52DT0501 e 52DT0503, e a **unidade ABS JL131926 substituída pelo JL131929 em 29.01.19**. Isso resolve a dúvida da P23 sobre qual é a ventoinha (JG601237 ou JP601235) e confirma, por data, que a embreagem DT5514 do lote 1 foi atualizada. **Segunda rodada de lojas, com os códigos Euro IV (21/12/2026):** mesmo método (Google por código entre aspas, anúncio aberto, código conferido no texto, foto da imagem principal), `ref/catalogo/lote14_lojas.py`. **6 fichas novas com loja e foto** (11 fichas no total na rodada de lojas, 20 fotos): **pinça traseira com ABS DT131826** (Mercado Libre Colômbia, El Garage de mi Moto no México e Mototarz na Turquia; os dois primeiros citam "Pulsar Ns Fi" e "Pulsar Ns200/fi ... Dominar 250/400", e por isso o código ganhou entrada `confirmado` para a NS200 FI, confirmação do vendedor, não da Bajaj; a foto do Mercado Libre mostra a pinça sobre a caixa Bajaj), **mestre traseiro DT131866** (Mercado Libre Colômbia, Parts on Bike: "BS-4/BS-6 2017-2025"), **pinça dianteira DT131853** (99rpm, "for vehicles with ABS", e BikeAparts), **unidade ABS JL131929** (Mercado Libre Colômbia, Crosland Peru, 99rpm), **corpo de borboleta DT611210** (Crosland Peru: "Cuerpo de aceleración - DT611210 - Pulsar 200 NS FI", que confirmou o código para a FI; 99rpm) e **injetor JG611007** (MySpareMarket). **Achado de variante importante:** a 99rpm descreve o JL131929 como "Abs Unit K16A (1Ch ABS)" da NS200 BS4 2017–19, **ABS de UM canal**; a Dominar BR tem ABS de dois canais (2023 em diante), com outra unidade, ainda sem código (a ficha `abs.unidade` tem a pendência). Não rendeu: bomba de combustível JL171856 (o link do Mercado Livre BR redirecionou para a lista de busca), ECU JF351404, motor de passo JG611206 e sensor/roda fônica DT402404, JU131801 e JU131802; nenhum anúncio trouxe cota. Dois catálogos de peças parecidos apareceram nos resultados e podem ser abertos depois: `modenas.my/file/product/1671413472.7XsMe.pdf` e `motosqro.com/files/SPC-Pulsar-NS-200-EURO--2019-12-09-.pdf`. **Catálogo da bajaj.by (21/12/2026, aberto a pedido do dono):** `https://bajaj.by/wp-content/uploads/2019/08/Pulsar-NS_200.pdf`, 14 MB, 90 páginas, texto pesquisável, "Spare Parts Catalogue Euro III / IV, rev. jan/2019" (cópia versionada em `manuais/bajaj-pulsar-ns200-euro3-4-parts-catalogue-2019.pdf`, sha256 `2a2bbe89…7824`; as fontes dos 20 códigos apontam para ela). **Não traz cotas** (só diâmetro de braçadeiras e disco traseiro de 230 mm), mas é a edição que faltava: tem a **versão FI e ABS**, e 20 códigos dela entraram nas fichas existentes (`ref/catalogo/lote14_euro4.py`, variante "Euro IV (FI, ABS)", "a confirmar", com a prancha daquele catálogo): **pinça traseira com ABS DT131826** (resolve o que a P22 e o achado do DK151083 deixavam em aberto), mestre traseiro DT131866 e kits YJL04005 e YJL04006; **pinça dianteira DT131853**, mestre dianteiro JF131816, disco dianteiro DT131802, kit menor YJL04004 e mangueira mestre→ABS 36JL0141; **unidade ABS JL131929 (K16A)**, sensor de velocidade DT402404, rodas fônicas JU131801 e JU131802; **corpo de borboleta DT611210**, injetor JG611007, motor de passo JG611206, caixa do filtro de ar JL581098, bomba JL171856 (confere com o código achado antes) e ECU JF351404 (resolve o "códigos da FI" da P26). Achado de variante: as pernas "K16A-ABS" (JL121007 e JL121006), que o catálogo local colocava na 40 A sem dizer o tipo, são do **garfo convencional** da FI com ABS (tubos externos DT121052 e DT121053); a NS200 só passou ao garfo invertido de 33 mm em 2023, então a pendência de variante dessas duas fichas foi resolvida. O catálogo repete o monoshock JL122006 e a balança JL122013 como peças da Euro IV, o que apoia a confirmação feita pela Promart. **Terceira rodada de lojas, com os códigos de 2025 e da UG2 (21/12/2026):** 8 fichas novas com loja e 8 fotos (19 fichas no total na rodada de lojas), `ref/catalogo/lote14_lojas.py`. O que **cita a Dominar** (a melhor confirmação até agora, ainda do vendedor e não da Bajaj): a **Rota Peças (Brasil)** vende a **pinça traseira JR131883** como "Conjunto Pinça de Freio Original Bajaj para **Dominar NS200** e NS400Z", o **cilindro mestre traseiro JL131990** como "Bajaj **Dominar 200** 24-25" ("Ano 2024 em diante") e a **bomba de combustível AA201375** como "Dominar e NS 160/200". A **Crosland (Peru)** lista, para "Pulsar 200 NS FI 2023" e "200 NS TD FI UG2", a **ECU PD351425**, a **bomba AA201375**, o **monoshock JF122134** e a **unidade ABS JR131983**. O **garfo invertido JL121032** (par de pernas na caixa, Mercado Libre Colômbia, "Pulsar Ns 200 UG") e a **pinça dianteira JL132013** (Mercado Libre México, "Ns200 Ug") também têm anúncio e foto real. **Achado:** a UG2 tem dois códigos de unidade ABS, o JR131983 (Crosland) e o JR131984 (catálogo da Bajaj de 2026; Mittal: "from USD fork Apr24"); não está dito qual substitui qual (pendência na ficha). Nenhum anúncio trouxe cota. Fica por fazer a rodada para o resto das peças principais. **CATÁLOGO DA BAJAJ DA UG2 FI ABS, 27/03/2026 (achado na busca de lojas, 21/12/2026):** o PDF `Manual-PULSAR-NS200-2026-2027-UG2-FI-ABS-DOBLE-CANAL-BARRA-INVERTIDA.pdf` (upmotos.com, 11 MB, 116 páginas, texto pesquisável) é o catálogo de peças da própria Bajaj da NS200 **UG2 com injeção, ABS de dois canais e garfo invertido**, a geração da Dominar NS200 BR. Versionado em `manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf`, extraído para `dados/catalogo-ug2.json` (55 pranchas, 967 itens, `ref/catalogo/ug2.py extrair`). **É a melhor fonte de códigos do projeto**: 422 códigos de 416 fichas ganharam a entrada "confirmado" da variante UG2, com a prancha e o item de lá (`ug2.py fichas`), entre eles o monoshock JF122134, a balança DT122029, o garfo JL121032, a unidade ABS de dois canais **JR131984**, a pinça traseira JR131883, o mestre traseiro JL131990, o disco dianteiro JR131026 e a bomba AA201375. **Duas cotas, que mexem nos modelos:** o kit do mestre dianteiro é do pistão de **Ø13 mm** (o texto do PDF corta em "Ø13"; a faixa vai a 13,5) e o do mestre traseiro, de **Ø14 mm**; entraram como fatos `freio.d.cilindro_mestre_diametro` (era suposição de 14 mm) e `freio.t.cilindro_mestre_diametro` (era 12,7 mm), `ref/gerar_casos.py` foi rodado e os testes passam. Efeito: na E002 o ganho hidráulico dianteiro sobe de 7,44 para 8,63 (a mesma força na manete aperta mais), e na E016 a força no pedal para travar a traseira sobe de 147 para 178 N; a E003 (limitada pelo atrito) não muda. Os códigos de 2025 da BikeAparts que **não** estão na UG2 (corpo de borboleta JL611205, ECU JL351478, pinça dianteira JL131960, sensor JR403608, chicote JL380603) foram trocados lá por: corpo de borboleta **JL611204**, ECU **PD351425**, pinça dianteira **JL132013**, pastilhas JR131827 (por isso a BikeAparts 2025 não serve de fonte final). **Catálogo da BikeAparts, NS200 2025 BS6 (rev. 01-APR-2025), lido a pedido do dono (21/12/2026):** é o catálogo mais próximo da Dominar BR (a própria página diz "LED | Single/Dual Channal ABS" e tem pranchas separadas para garfo convencional e USD, ABS de 1 e de 2 canais). Lidas as pranchas 14, 18, 19, 20, 27, 33 a 38, 40, 41, 44, 46, 48 e 54 (numeração deles); 61 códigos novos nas fichas, "a confirmar", variante "NS200 2025 BS6" (`ref/catalogo/lote14_bikeaparts.py`). **Resolve:** (1) **a unidade ABS de dois canais é a JR131984** (prancha 41; a de um canal é a JL131974), com mangueiras 36JL0242 a 36JL0245, sensor de roda JR403608 e chicote JL380603 "for USD fork" (o ABS de 2 canais vem com o garfo invertido, como na BR); (2) o **garfo invertido completo é o JL121032**, com tubos internos YJL22011/YJL22012, tubo externo YJL22013, mola com espaçador YJL22018, retentores YJL22015 e DG181021, tampa YJL22017 e a mesa inferior JF121093, e disco dianteiro USD JR131026, eixo JL131034, pinça de 2 canais JL131960, roda 56JR9A1Y; (3) **injeção BS6**: corpo de borboleta JL611205 (o mesmo código que a bajajmatriz deu), injetor JG611007, motor de passo JG611206, TPS DT351803, TMAP JG351805, injetor cap JL611001, bomba AA201375 (com placa JR171820, tela YAU02001 e junta JH171803), tanque JL171111 e **ECU JL351478**; (4) traseira USD: pinça JR131883, mestre JL131990, disco DK151097, kits 36DH4174 a 36DH4180; (5) monoshock **JF122134** e balança **DT122029** (a BikeAparts 2025 não lista mais o JL122006 e o JL122013), painel Bluetooth JL402425 (confere com a ficha), regulador PD402006, bateria 36JU0015, relé de partida DH201124 e ventoinha JP601235. **Não resolve:** nenhuma cota (a página dá o preço em rupias, que não entrou); a unidade de 2 canais ainda não tem anúncio de loja que a cite com a Dominar. As pranchas não lidas (motor, câmbio, carenagens) ficam para depois. **Ressalva:** é o catálogo de um revendedor indiano, que pode misturar versões; por isso tudo entrou "a confirmar". **Catálogo por prancha (21/12/2026, sugestão do dono a partir do catálogo da BikeAparts, NS200 2025 BS6, "LED | Single/Dual Channal ABS", revisão 01-APR-2025):** `#CAT` agora abre por prancha (54 pranchas, `dados/pranchas.json`, `lab/src/ui/prancha.ts`), com a lista antiga em `#CAT/lista`; a ficha de cada peça tem o link "Ver na prancha". **A BikeAparts tem o catálogo da NS200 BS6 de 2025 (e 2023 e 2019)**, que é a moto mais próxima da Dominar BR: vale ler as pranchas de ABS e injeção de lá (`bikeaparts.com/catalog/?series=ns&model=ns200&year=2025&emission=bs6`, carrega por JavaScript; o código de cada peça tem link para a loja deles) para achar a unidade ABS de dois canais e os códigos BS6. **Rodada de lojas, 21/12/2026 (dono autorizou baixar as fotos):** `ref/catalogo/lote14_lojas.py`, `lab/test/lote14.test.ts`. Chrome do dono, busca por código entre aspas no Google e abertura de cada anúncio (só entrou o que trazia o código no texto da página). **5 fichas com loja e foto:** monoshock JL122006 (Promart Peru e Mercado Libre Colômbia; o título da Promart diz "Pulsar 200 NS FI", e por isso o código ganhou uma entrada `confirmado` para a FI, "confirmação do vendedor, não da Bajaj"), balança JL122013 (BikeAparts e 99rpm, índia), mestre dianteiro DJ191056 (Mercado Livre BR, reposição genérica), radiador JL601200 (Fas Motos, Argentina, e 99rpm) e pinça traseira DK151083 (Karki Auto Parts, Nepal, com foto da caixa Bajaj e a etiqueta DK151083, e 99rpm). 11 fotos baixadas (conferidas numa folha de miniaturas; as que são renderização ou diagrama do anúncio, e não foto da peça, dizem isso no campo "local"). **Uma cota nova:** a mangueira do reservatório do radiador mede 255 mm (tipo novo) ou 320 mm (tipo antigo), nota da 99rpm, virou o fato `arrefecimento.mangueira_reservatorio_comprimento` (sem uso em modelo). **Achado de variante:** DK151083 consta nos resultados só para versões sem ABS, e a BR tem ABS; a pinça traseira com ABS segue sem código (P22). Não fecharam: Mercado Libre México devolve página genérica ao robô, o Moveparts e o Under The Hood (produto removido) falharam, e o Mercado Livre BR trouxe só reposição genérica para o mestre. Nenhuma cota de monoshock, balança ou diâmetro de mestre ou pinça nos anúncios abertos. Das ~100 peças principais com pendência de loja, ficaram 5 resolvidas; o resto segue com a pendência `loja:`. **Lote 14, 21/12/2026: não há mais prancha para transcrever; piloto da rodada de lojas.** Busca no Google (Chrome do dono) por código entre aspas, só nos resultados, sem abrir as páginas dos anúncios e sem gravar nada em `compra` (os resultados não trazem a URL completa e uma ficha só ganha loja depois de a página ser aberta e o código conferido no texto). O que apareceu: **JL122006** (monoshock) em Mercado Libre Colômbia e México, Shopee Malásia, Electromotos e MHESUS, 99rpm (Índia) e way-cauto.com, como peça do Pulsar NS200/AS200/AS150/NS160; **JL122013** (balança) em 99rpm, Mercado Libre México ("Pulsar Ns 200 / As 200 / Rs 200"), Shopee, Moveparts (CO, com o código alternativo DT122029), Safexbikes e BikeAparts, e no catálogo de peças da bajaj.by (`bajaj.by/2019/08/Pulsar-NS_200` em PDF, com a balança na prancha 54 daquele catálogo, que pode ter outras cotas); **DK151083** (pinça traseira) só para as versões **sem ABS** (99rpm, Under The Hood, Mercado Libre México, Alibaba), então a BR com ABS usa outro código (a visão geral por IA do Google fala em DT131826, sem fonte: não vale como dado); **DJ191056** (mestre dianteiro) em anúncios genéricos chineses do Mercado Livre Brasil (R$ 72,99 a R$ 139,85), compatível com Pulsar NS200, mas é peça de reposição, não original. **Ninguém trouxe cota** (comprimento, curso, diâmetros). Para gravar `compra` e fotos falta abrir cada anúncio e conferir o código no texto; as fotos pedem a sua autorização para baixar (arquivo, origem e tamanho). A P12 continua aberta por dois motivos: **a rodada de lojas** (busca por código no Chrome do dono, lotes 1 a 13) e **o 3D das peças principais** (cada principal sem 3D tem pendência com o motivo; as que o catálogo e os manuais não cotam dependem da P15). Freio dianteiro segue por último (catálogo local é da carburada). **Lote 17 (grupos A e B do 3D das principais), 21/12/2026:** das 116 fichas principais com pendência `3D`, nem todas dependiam de cota. **A (14 fichas): já cobertas** por geometria L1 existente, a pendência passou a dizer "coberta por <id>" (10 engrenagens do câmbio por `cambio.eixo_entrada` e `cambio.eixo_saida`, tampa da bomba por `arref.bomba`, núcleo por `arref.radiador`, cubo da embreagem por `p18.9`, pneus e aros por `roda.d` e `roda.t`). **B (5 fichas): L1 novo** em `lab/src/pecas/lote17.ts`: rolamentos do cubo dianteiro (2 × 6202, 15 × 35 × 11) e traseiro (6202 e 6302; a designação vem do catálogo da UG2 e as medidas da série ISO; qual lado leva qual é suposição) e velas (Ø 14 mm e folga 0,8 a 0,9 mm do manual; sextavado, alcance e posição no cabeçote são suposição, 2 laterais e 1 central). Teste `lab/test/lote17.test.ts`. **Faltam**: grupo C (~55 peças simples com medida suposta, por sistema) e o D (~25 bloqueadas: fundidos de forma livre, garfo convencional, caixas lacradas, monoshock/P05); o rolamento de agulhas do pivô (DG171018) não tem medida. **Lote 18 (grupo C, motor), 21/12/2026:** 14 fichas do motor em L1 (`lab/src/pecas/lote18.ts`, teste `lab/test/lote18.test.ts`): válvulas de admissão e escape, molas, balancins, eixo de comando, rodas dentadas do comando e do virabrequim, corrente e tensor, anéis, junta do cabeçote, tampa e junta da tampa; a p07.14 ficou "coberta por trans.primaria_motora". **Achado: o manual de serviço (Engine Top End, páginas 5-6 e 5-7) traz cotas que as pendências diziam não existir**: haste de válvula Ø 4,475 a 4,490 (adm.) e 4,455 a 4,470 (esc.), sede Ø 23,5, mola livre 38,9 mm, ressalto 30,3 mm, eixo do balancim Ø 10, anéis de 0,98 mm; entraram como cota na ficha. Viraram fatos em 21/12/2026 (ver o lote 23 abaixo). Suposição declarada: cabeça da válvula, comprimento da válvula, dentes e passo da corrente, posições no cabeçote. **Lote 19 (grupo C, elétrica e quadro), 21/12/2026:** 19 fichas em L1 (`lab/src/pecas/lote19.ts`, teste `lab/test/lote19.test.ts`): piscas (4), lanterna, comandos do guidão (2), interruptor da embreagem, chave de ignição, CDI, bobinas (2), interruptor do cavalete lateral, pedaleiras (4) e cavaletes central e lateral. **Nenhuma tem cota publicada**: tamanho típico e posição por suposição, declarados em cada ficha; as posições seguem o guidão, o farol, a bateria e o cabeçote do modelo, e as traseiras foram ajustadas à vista contra a casca (ainda ficam um pouco fora dela). **Ficaram de fora de propósito:** o que a casca L0 já representa (banco, tampas do tanque, tampas do radiador, paralama, carenagem do farol, protetor inferior), os suportes do motor (p26.1 e p26.2, sem fonte do ponto de fixação no quadro), o sensor de nível (dentro do tanque) e a roda livre da partida. **Lote 20 (grupo C, injeção e freios), 21/12/2026:** das 9 fichas, 5 já estavam dentro de geometria L1 (o duto e o elemento do filtro, na caixa do filtro; o eixo do pedal, no pedal; as mangueiras do freio dianteiro e traseiro, nas duas mangueiras do ABS cada), e a pendência virou "coberta por"; 2 ganharam L1 novo (`lab/src/pecas/lote20.ts`, teste `lab/test/lote20.test.ts`): interruptores da luz de freio dianteiro e traseiro, com tamanho e posição supostos. **Ficaram sem 3D por serem da carburada**: carburador (p19.1), torneira (p42.13) e filtro de combustível em linha (p42.10, a BR tem a bomba dentro do tanque; sem confirmação de que a BR tenha esse filtro). **Lote 21 (grupo C, direção e câmbio), 21/12/2026:** 8 fichas em L1 (`lab/src/pecas/lote21.ts`, teste `lab/test/lote21.test.ts`): manete da embreagem (p39.11), cabo da embreagem, tambor e garfos seletores (entrada e saída), eixo e pedal de câmbio e protetor da corrente; o semiguidão direito (p39.7) ficou "coberto por direcao.guidao". Nenhuma tem cota publicada: tamanho típico e posição suposta, em cada ficha. **Sem 3D de propósito:** as pernas do garfo da versão ABS (p40a.27 e p40a.28) são do garfo convencional (catálogo bajaj.by), não do invertido da BR; a tampa da embreagem (p16.1, fundido de forma livre) e as duas peças que dependem dela (p16.5 e p16.6); o garfo convencional da prancha 40. Duas versões do mecanismo de câmbio no catálogo: a da BR não está confirmada. **Lote 22 (grupo C, resto do motor e pivô), 21/12/2026:** 10 fichas em L1 (`lab/src/pecas/lote22.ts`, teste `lab/test/lote22.test.ts`): coletor de escape e silencioso, unidade e tubo do SAI, balanceador e engrenagem movida, interruptor de neutro, trinco do tambor, eixo e 2 rolamentos de agulhas do pivô da balança. Tudo com tamanho e posição supostos, declarados em cada ficha (o conversor catalítico da BR BS VI e os rolamentos do balanceador não foram desenhados). **Com isso o grupo C está concluído.** Continuam sem 3D por motivo próprio (grupo D, 36 fichas): garfo convencional e suas peças e pernas do garfo ABS (variante errada), carburador, torneira e filtro em linha (carburada), tampa da embreagem e suas 2 dependentes, carcaça direita (fundida), monoshock (P05), quadro (casca L0), painel (nível A pelas fotos), roda livre da partida, sensor de nível, suportes do motor (sem ponto de fixação) e as peças de casca (banco, tampas, shrouds, paralamas, carenagem do farol, protetor inferior). (grupo C concluído; ver acima) **Lote 23, 21/12/2026: as cotas do manual de serviço viraram fatos** (`dados/fatos.json`, 17 fatos novos, `metodo` documento, confiança média, variante "Pulsar 200 NS (carburada, manual de serviço Bajaj; motor de 72 × 49 mm, o mesmo da BR)"): haste das válvulas de admissão e de escape, diâmetro da sede, comprimento livre da mola, altura do ressalto (admissão e escape), eixo do balancim, folga de válvula (admissão e escape), diâmetro interno do cilindro, diâmetro do pistão, pino do pistão, espessura e largura de ranhura dos anéis, chave de vela (lateral 16 mm, central 14 mm), torque da vela (14 N·m) e folga da vela (0,8 a 0,9 mm, do manual da NS200 FI ABS, confiança alta; o da carburada diz 0,7 a 0,8). Nenhum modelo os usa (`gerar_casos.py` rodado: casos iguais); só o 3D dos lotes 17 e 18 passou a lê-los pelo `valor()`. O manual da BR (FI ABS) não traz estas cotas de válvula e anel. **Correção de um erro meu do lote 17:** eu tinha escrito que a rosca da vela era Ø 14 mm "do manual", mas a linha "Spark Plugs 14 1.4 10" é o torque (14 N·m); o manual traz só a chave de vela (16 mm na lateral, 14 mm na central). O 3D da vela agora usa o sextavado do manual e uma rosca suposta (12 mm lateral, 10 mm central), e a ficha diz que a rosca não é publicada. O ressalto do comando também foi refeito: a altura de 30,3 mm é do calcanhar ao nariz, e o círculo-base (Ø 21,4 mm) é suposição. . (superado: grupo C concluído no lote 22) Faltam do grupo C: injeção, freios, direção e câmbio, o resto do motor (SAI, silencioso, tubo de escape, interruptor de neutro) e as principais de direção. **Lote 24 (grupo D, o que dá para desenhar), 21/12/2026:** 2 fichas em L1 (`lab/src/pecas/lote24.ts`, teste `lab/test/lote24.test.ts`): roda livre da partida (p23.9, Ø 64 × 16 mm no virabrequim, lado esquerdo) e tampa do tanque (p42.2, disco Ø 90 mm no topo da caixa do tanque de contexto); tamanho e posição supostos, declarados nas fichas. O sensor de nível (p42.6) ficou "coberto por injecao.boia". **Restam sem 3D, cada uma com motivo na ficha (34):** garfo convencional e peças (variante errada), pernas do garfo ABS, carburador, torneira e filtro em linha (carburada), tampa da embreagem e as 2 dependentes, carcaça direita (fundida), monoshock (P05), quadro (casca L0), painel (nível A pelas fotos), suportes do motor, tampa central do tanque, bancos, fechadura, paralamas, shrouds, carenagem e protetor inferior (peças de casca L0, sem cota). Sem lojas novas (P32 e P34 cuidam disso). A P12 segue aberta só para esse resto e para as lojas.

## P13 Olhais do monoshock na casca

Meça os olhais do amortecedor na casca de terceiros (o amortecedor aparece inteiro, com a mola vermelha) e confira a fidelidade da casca contra a foto do manual BR antes. Resolve o conflito do olhal de baixo (12 cm pelo catálogo contra ~20 cm por plausibilidade) e alimenta P05. **Pronto quando** a cota sai com a incerteza da escala da casca (entre-eixos +1,6 %, raio traseiro +3,8 %) e entra como fato "foto-calibrada".

**Feito (2026-12-20).** A casca não modela os olhais (topo da mola no vazio, ponta de baixo num bloco liso) nem a balança junto do pivô: não há cota de olhal nem olho a olho. Ficaram 3 fatos foto-calibrados de confiança baixa: eixo a 61° com o topo para a frente, ponta de baixo a 0,19 m do pivô (0,16 a 0,22) e 9 cm acima da linha pivô–eixo. Erro da casca contra a foto BR: mola a 5 mm, pivô a 19–21 mm. O conflito pende para ~0,2 m (só verificação; decisão na P05). Script em `ref/casca/olhais_monoshock.py`, laudo em `docs/lotes/laudo-p13.md`.

## P14 Borracha da coroa v9

**Ler:** `docs/lotes/melhorias-p36.6.md` (pedidos, parâmetros do script, como retomar), `docs/lotes/conferencia-p36.6.md`, `ref/blender/borracha_coroa.py`.
**Fazer:** aplicar os 5 pedidos dos juízes (lingueta mais volumosa e alta; furos 1,5 a 2× com cratera; topo abaulado e cantos de borracha de 2 a 3 mm; linha do molde saliente e paredes verticais; abertura central menos hexagonal). Rodada: segmento sozinho primeiro, versões com nomes embaralhados, 3 juízes, a média decide.
**Pronto quando:** média dos 3 juízes ≥ 3,5 e acima da v8 (3,5), laudo da rodada em `conferencia-p36.6.md`, modelo simples refeito do contorno novo.
**Não fazer:** extrudar contorno; usar IA geradora de 3D na nuvem. Fotos que faltam (face de baixo, cima sem inclinação, paquímetro) são do dono.

## P20 F5: lado esquerdo e peças que faltam

A reprojeção cobre 7 peças visíveis do lado direito. A foto do lado esquerdo (manual da Colômbia) não resolveu: pneu traseiro sob o para-lama e corrente sob o protetor. Falta foto melhor para separar as duas explicações do garfo e conferir a tampa da embreagem, e as peças que a foto direita não mostra (coroa, pinhão, câmbio, ABS). Procure foto em anúncio (P15). **Pronto quando** as peças novas passam pela reprojeção com erro anotado em `lab/src/pecas/reprojecao.ts`.

**Andamento (21/12/2026, parcial).** **Lado esquerdo: sem solução com as fotos que existem.** Achei duas fotos do lado esquerdo no manual da BR (`manuais/manual-dominar-ns200.pdf`, p. 1 e 2, com piloto): as duas são vistas em 3/4, com guinada grande (a elipse do pneu dianteiro dá razão 0,937 e o traseiro sai muito mais fechado), o piloto cobre a corrente, o pinhão e o câmbio, e a câmera de perspectiva fraca não vale (profundidades diferentes). Coroa, pinhão e câmbio seguem sem foto que os julgue; precisaria de uma câmera com perspectiva e de uma foto lateral limpa do lado esquerdo (anúncio, P15). **Lado direito: segunda foto independente.** A página 5 do manual da Índia (BS6, garfo invertido, quase de perfil) entrou como `om-india-lado-direito` em `dados/fotos.json`, com a regra escrita antes em `docs/margens.md`: âncoras 0,3 a 0,7 %; **garfo passa (0,7 %)**, ao contrário da foto BR; pinça, tampa da embreagem e **anel dentado do ABS** (peça nova) ficam em "a foto não resolve". Nenhum fato mudou. A página F5 · Foto tem agora um seletor de foto; testes novos em `lab/test/reprojecao.test.ts`. **Falta:** foto limpa do lado esquerdo e perspectiva na câmera (coroa, pinhão, câmbio, ABS traseiro); resolver a tampa da embreagem (~2 cm) e a pinça com um ponto melhor que o olho. **Rodada 3 (21/12/2026): fotos do dono** (lado direito e lado esquerdo, moto no cavalete central, cabo de 1,20 m; placa borrada, sem metadados) entraram como `dono-lado-direito` e `dono-lado-esquerdo` em `dados/fotos.json`; `reprojecao.ts` ganhou o lado esquerdo (modelo espelhado, `lado` na foto) e descarta ramos de câmera de ponta-cabeça; `ref/reprojecao/contorno.py` tira o contorno do pneu por programa. Resultado: pneus fecham (0,3 a 1,8 %), mas o **disco à mão não fecha (3,4 % e 6,4 %)**, então **nenhuma peça foi julgada** (regra de `docs/margens.md`). **Rodada 3b (disco por programa):** lado direito fecha (âncoras 0,3 a 0,6 %), **garfo passa (0,8 %)**, pinça (10,8 %) e anel do ABS (8,0 %) ficam em "a foto não resolve"; lado esquerdo reprova (dianteiro 3,2 %, disco 2,5 %), nada julgado; dois defeitos do ajuste espelhado corrigidos. **P20.b, rodada 4 (lado esquerdo com perspectiva, κ = 0,128/m):** traseiro 0,4 %, disco 1,9 %, pneu dianteiro 2,7 %: reprova; **a foto esquerda do dono está encerrada para a P20** (o modelo já tinha coroa, pinhão e corrente do lado esquerdo; faltam só marcas). **Para destravar:** nova foto do lado esquerdo, de mais longe e com zoom, com a roda dianteira desimpedida (pelo menos meia volta do pneu visível), ou mais arcos do pneu marcados. **Próximo passo (P20.b):** pontos do lado esquerdo no modelo (coroa, pinhão, pedal de câmbio, sensor do ABS traseiro) e fotos de detalhe do dono (pinças, mola do monoshock, caixa de fusíveis) para P02/P05/P08.

---

## P30: catálogo da UG2 como base do catálogo por prancha

**Por que existe.** O catálogo local (`manuais/bajaj-pulsar-ns200-parts-manual.pdf`) é da Pulsar NS200 **carburada BS IV**, sem ABS, com garfo convencional e disco de 260 mm. A moto do dono é da geração **UG2 FI ABS** (injeção, ABS de dois canais, garfo invertido de 33 mm), e em 21/12/2026 achamos o catálogo de peças da própria Bajaj dela: `manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf` (27/03/2026, 55 pranchas, 967 itens, já extraído para `dados/catalogo-ug2.json`). Hoje a página `#CAT` (catálogo por prancha, feita em 21/12/2026 a partir da ideia do catálogo da BikeAparts) usa a numeração e as figuras do catálogo da carburada, e a UG2 só entra como **códigos** a mais nas fichas (422 "confirmado", `ref/catalogo/ug2.py fichas`). O que falta é a UG2 ser a base: as pranchas, as figuras e a numeração dela, com a carburada como referência.

**Ler antes:** `AGENTS.md`; em `docs/contratos.md`, as seções "Catálogo de peças" e "Catálogo por prancha"; `lab/src/pranchas.ts`, `lab/src/ui/prancha.ts`, `lab/src/ui/catalogo.ts`, `dados/pranchas.json`, `dados/catalogo-ug2.json`, `ref/catalogo/ug2.py`, `lab/test/pranchas.test.ts` e `lab/test/lote14.test.ts`; a entrada "CATÁLOGO DA BAJAJ DA UG2" na P15 de `docs/pendencias.md` (o que mudou nos fatos e nos modelos) e `docs/lotes/lote-01-trem-de-forca.md` (como as imagens das pranchas foram tiradas e conferidas).

**Fazer:**
1. **Conferir o extrator.** `ug2.py extrair` leu 967 itens com uma expressão regular; compare a contagem de itens de 6 pranchas escolhidas (uma de motor, uma de freio, a 49 elétrica, a 54 de partes pintadas) com o PDF e corrija o que faltar (itens com observação em duas linhas, códigos que não têm 8 caracteres, a prancha repetida em duas páginas). Registre a contagem final.
2. **Figuras das 55 pranchas.** Extraia a imagem de cada prancha do PDF (`pdftoppm`; a página não é prancha + 14: ache a regra por amostra e **leia o número impresso na imagem**, porque na prancha 49 do catálogo local a extração saiu com a prancha errada). Um subagente de leitura independente confere o número de cada imagem. Grave em `manuais/img/ug2/` e `lab/public/catalogo/fotos/ug2-NN.jpg` (1400 × 990).
3. **`dados/pranchas.json` com dois catálogos** (`ug2`, padrão, e `carburada`), cada um com título em inglês, título em português e imagem; atualize o contrato em `docs/contratos.md`.
4. **Fichas.** Cada item da UG2 tem de cair numa ficha: se o código já tem ficha (416 têm), use-a; senão crie uma ficha nova por script (`ug2.py`, idempotente), com id `u<prancha>.<item>`, sistema pelo título da prancha, nome em português (traduza a descrição; marque as traduções automáticas com a pendência `traduzir: revisar`), código com status "confirmado" da variante UG2 e a prancha e o item de lá. **Não misture as numerações:** hoje `catalogo.prancha` e `catalogo.item` são os do catálogo local; acrescente um campo `catalogoUg2 { prancha, item, quantidade }` ao contrato (`lab/src/catalogo.ts`, `docs/contratos.md`) e mantenha o antigo.
5. **Página.** Seletor de catálogo na faixa do topo ("NS200 UG2 FI ABS, 27/03/2026", padrão, e "NS200 carburada BS IV, referência"); rotas `#CAT/ug2/prancha-37/7` para a UG2, e as de hoje (`#CAT/prancha-28`) continuam abrindo a carburada; a busca cobre os dois; a ficha mostra as duas pranchas quando tiver as duas. Carregue o `dados/catalogo-ug2.json` só na página do catálogo (ele pesa 130 kB; as ~550 fichas novas pesam mais: se o pacote inicial crescer demais, carregue as fichas sob demanda).
6. **Pendências de variante que a UG2 resolve:** nas fichas de freio, escapamento, garfo, painel e injeção, tire a pendência `variante:` quando o código da UG2 existir, ou troque o texto por "vale para a UG2 (confirmado no catálogo da Bajaj de 2026)".
7. Testes: cada item da UG2 aparece numa ficha; cada prancha UG2 tem imagem existente; a ficha nova passa em `problemasDoCatalogo`; `npx vitest run`, `tsc`, `vite build`, `python3 -m unittest discover -s ref`. Abra a página com `ref/navegador/captura.mjs`, nos temas claro e escuro, e confira o console.

**Pronto quando:** `#CAT` abre a UG2 por padrão, com as 55 pranchas e figuras dela; os 967 itens (ou o total conferido no passo 1) aparecem nas tabelas, cada um ligado a uma ficha; a carburada continua acessível; os testes, o tipo e o build passam; o contrato e o plano estão atualizados (rev. do cabeçalho do `docs/plano-v8.md`).

**Não fazer:** apagar fichas ou o catálogo da carburada; mexer em `dados/fatos.json` (os diâmetros dos mestres já vêm da UG2); inventar tradução técnica sem a marca `traduzir: revisar`; baixar de novo o PDF da UG2 (já está em `manuais/`); dar "validado" a nada (isto é catálogo, não modelo).

**Riscos.** (a) A numeração dos catálogos diverge: um erro de mistura levaria a um item na prancha errada, por isso o campo novo. (b) O catálogo da UG2 usa códigos que também estão em outras gerações (por exemplo o monoshock JF122134 serve à NS160): "confirmado para a UG2" não quer dizer "só da UG2". (c) A moto é da UG2: o dono declarou isso em 21/12/2026 e está no plano; falta só a prova física (etiqueta da unidade ABS, `JR131984` ou `JR131983`), que não bloqueia nada.

**Feito (21/12/2026).** `ref/catalogo/ug2.py` (extrair, base) e `glossario_ug2.py`: extrator por colunas conferido (967 → 969 itens: achou o item 14 da prancha 11 e a bateria BAT-MTX9A da 50; a prancha 30 tem mesmo só 3 itens, o PDF tem linhas em branco), 55 figuras em `manuais/img/ug2/` e `lab/public/catalogo/fotos/ug2-NN.jpg` (número impresso conferido por subagente de leitura independente: 55 de 55; contagem de linhas bate nas pranchas 30, 43 e 54), `dados/pranchas.json` com os dois catálogos, `catalogoUg2` em 871 fichas, 478 fichas novas, 52 pendências `variante:` resolvidas (só onde o código do catálogo local consta igual na UG2), página com seletor e rotas `#CAT/ug2/...`. Código com hífen (BAT-MTX9A) aceito no contrato. Risco (c) não resolvido: o chassi da moto do dono não foi conferido; o catálogo está rotulado "UG2 FI ABS", não "da BR".

## P31: revisar as traduções das fichas u*

As 478 fichas `u<prancha>.<item>` têm o nome traduzido por glossário palavra a palavra (`ref/catalogo/glossario_ug2.py`), com ordem de palavras do inglês ("Cobre arruela"). Todas levam a pendência `traduzir: revisar (...)` com o original. **Fazer:** reescrever os nomes em português corrente (ou melhorar o glossário e rodar de novo), tirar a pendência. **Pronto quando** nenhuma ficha `u*` tem `traduzir: revisar`. **Não fazer:** inventar função técnica sem fonte.

**Feito (21/12/2026).** Os 478 nomes foram reescritos em português corrente por um subagente (regras e dicionário de frases, não item a item à mão; `ref/catalogo/nomes_ug2.json`, usado por `ug2.py base`). A pendência `traduzir: revisar` saiu; o original fica em `nome original no catálogo UG2: ...`. Restam siglas de cota de arruela (ID/OD/THK) e sufixos de parafuso (BRIGHT, PRECOAT, DACRO) sem tradução, e uns poucos nomes duvidosos (ex.: "Seat Pipe assembly"). Ninguém do ramo conferiu: o dono pode corrigir direto em `nomes_ug2.json`.

---

## P32: rodada de lojas com a lista da UG2 (Rota Peças primeiro)

**Por que existe.** Em 21/12/2026 a primeira rodada de lojas (P12, lote 14, `ref/catalogo/lote14_lojas.py`) cobriu só 19 das cerca de 100 peças principais, e as demais fichas principais ainda têm a pendência `loja:`. A moto é da UG2 (plano, rev. 199) e o catálogo da Bajaj dela está em `dados/catalogo-ug2.json`, com os códigos de cada peça. A **Rota Peças** (`pecasrota.com.br`, Brasil) foi a única loja que escreveu "Dominar NS200" e "Dominar 200 24-25" nos anúncios (pinça traseira JR131883, mestre traseiro JL131990, bomba AA201375), abre sem bloqueio no Chrome do dono e dá foto real: é por onde começar.

**Ler antes:** `AGENTS.md`; `ref/catalogo/lote14_lojas.py` (o formato das compras e fotos e a regra do "confirmado"); em `docs/pendencias.md`, as entradas "Rodada de lojas", "Segunda rodada" e "Terceira rodada" na P15 (o que já foi achado e o que falhou: Mercado Libre México devolve página genérica ao robô, Moveparts e Under The Hood falharam).

**Fazer:**
1. Liste as fichas com código da UG2 "confirmado" e pendência `loja:` (principais primeiro; filtre por script). Para cada uma, busque no Chrome do dono (Claude in Chrome) pelo **código entre aspas** no Google e na própria Rota Peças; use também Crosland (Peru) e Mercado Libre (CO, MX, BR). Abra o anúncio e confira que o **código está no texto da página**; só então grave.
2. Grave a compra (URL https, loja, país, título, data, `verificado`) e até 3 fotos (imagem principal do anúncio, `og:image`), baixadas em `lab/public/catalogo/fotos/<CÓDIGO>-<loja>-<n>.<ext>`, com URL da imagem, página, loja e sha256. **O dono já autorizou baixar as fotos** (21/12/2026). Confira cada foto numa folha de miniaturas; se for renderização ou diagrama, diga isso no campo `local`.
3. Quando o anúncio citar a **Dominar NS200** ou a **NS200 FI/UG2**, acrescente a entrada de código `confirmado` com a variante "... (anúncio <loja>)" e a nota "confirmação do vendedor, não da Bajaj", como no lote 14.
4. Registre o que não deu (página bloqueada, sem código no texto) em `docs/pendencias.md`, sem contornar CAPTCHA: se aparecer, pare e peça ao dono.

**Pronto quando:** toda ficha principal da UG2 tem loja verificada ou uma pendência dizendo por que não tem; as fotos têm hash e passam em `python3 -m unittest discover -s ref`; `npx vitest run`, `tsc` e `vite build` passam; o andamento está na P12 e o plano está atualizado.

**Não fazer:** gravar loja sem abrir a página; marcar "confirmado" por anúncio que não cita a variante; baixar foto que não seja do anúncio verificado; guardar o chassi do dono em arquivo (o repositório é público).

**Andamento (21/12/2026, parcial).** Rota Peças: busca pelo código em `/busca?q=CÓDIGO` para os 79 códigos UG2 confirmados das fichas não-`u` com pendência `loja:`; 17 códigos tinham anúncio com o código no texto (o site aceita busca sem CAPTCHA). Gravados em `ref/catalogo/lote15_rota.py` (+ `lote15_rota.txt`): compra verificada, foto real do anúncio (`<CÓDIGO>-rota-1.*`, sha256, conferida em folha de miniaturas) e entrada `confirmado` por variante nos anúncios que citam Dominar 200 / NS200 / NS 160/200 (exceto JR131827, só NS400Z). Kits com vários códigos (pastilhas, 3 velas) e o conjunto manete/embreagem ficaram de fora. Crosland (API VTEX por código): só o JL571001, e é da Dominar 250/400, não gravado. Mercado Libre, Google e outras lojas não foram rodados: ficam na P34. A fila não está zerada: a pendência `loja:` continua nas demais fichas principais.

## P34: resto da rodada de lojas

**Fazer:** para as fichas principais que ainda têm `loja:` (liste por script: `principal` e pendência `loja:`), buscar o código UG2 entre aspas no Google e em Mercado Libre (CO, MX, BR), Crosland, 99rpm, BikeAparts e MySpareMarket, no Chrome do dono, como no `lote14_lojas.py`/`lote15_rota.py`. **Pronto quando** toda principal tem loja verificada ou a pendência diz o que foi procurado. **Não fazer:** gravar sem abrir a página; contornar CAPTCHA.

**Andamento (21/12/2026, parcial).** Mercado Livre BR, no Chrome do dono: os 62 códigos UG2 confirmados das fichas principais ainda sem loja foram buscados um a um (`lista.mercadolivre.com.br/<código>`, sem CAPTCHA); só 3 têm anúncio com o código no texto (36JL0007 pistão, 36JU0036 virabrequim, JG571014 filtro de óleo). Gravados em `ref/catalogo/lote16_ml.py`: compra verificada e foto do anúncio (sha256, conferida em miniatura), 3 fichas. Os anúncios dizem "Pulsar NS200/RS200", não Dominar: sem entrada `confirmado` nova. **Não rodados:** Mercado Libre CO e MX, Google (costuma pedir CAPTCHA, não contornar), Crosland, 99rpm, BikeAparts, MySpareMarket. Restam 150 fichas principais com `loja:` (muitas sem código UG2 confirmado: precisam do código antes). A P34 continua aberta para essas lojas. **Rodada da 99rpm (21/12/2026, Chrome do dono):** a 99rpm não tem busca por código que o robô alcance (a página de busca é por script), mas tem uma página de conjunto por peça para a "Pulsar NS200 (USD Fork, 2023)" (produção de março de 2023 em diante, BS6 fase 2, 200 cc DTSi FI): as 108 páginas foram lidas e comparadas com os 55 códigos UG2 de fichas principais ainda sem loja; **52 códigos aparecem no texto**, e 56 fichas ganharam compra verificada, foto e a entrada `confirmado` da variante ("anúncio 99rpm, Índia", confirmação do vendedor, não da Bajaj). Gravado em `ref/catalogo/lote24_99rpm.py` (+ `.txt`). **As imagens são vistas explodidas em 3D com a marca da 99rpm (renderização de catálogo, não foto da peça real)**, e o campo `local` diz isso; nenhuma tem cota. Achado: a página do ventilador lista JG601237, JG601400, JF601401 e JP601235 na mesma linha (cadeia de substituição), o que apoia o JP601235 como a ventoinha atual. **Não apareceram:** JL401403 (chave de ignição), JF531007 (biela) e YJL04005 (kit do pistão da pinça traseira). **Rodada 2 (Mercado Libre México e Colômbia, via busca do Google no Chrome do dono):** os 3 códigos que a 99rpm não tinha foram achados com a página aberta e o código no texto: JF531007 (biela, MX, cita "Pulsar NS 200 / FI / UG"), JL401403 (chave, CO) e YJL04005 (kit do pistão da pinça traseira, MX); fotos reais conferidas em miniatura (`ref/catalogo/lote25_mlco_mx.py`). Das 96 fichas principais sem compra, **só 3 tinham código UG2 confirmado, e as 3 foram resolvidas**: as outras 93 só têm código da carburada ou do garfo convencional, e buscar loja por esses códigos não confirma a peça da UG2, então ficam sem loja até o código UG2 aparecer (catálogo UG2 ou página de conjunto). Restam, portanto, 93 fichas principais sem compra, por falta de código UG2 e não de loja. Crosland, BikeAparts e MySpareMarket não foram rodados (sem código novo para procurar). Antes: restam 96 fichas principais sem compra (muitas sem código UG2 confirmado); Mercado Libre CO e MX, Crosland, BikeAparts e MySpareMarket não foram rodados.

---

## P33: cotas das peças que alimentam modelos, pelos códigos da UG2

**Por que existe.** Vários modelos ainda usam suposição onde uma cota de peça resolveria, e nenhum anúncio aberto até agora trouxe cota (só os diâmetros dos mestres, saídos do catálogo da UG2). Com os códigos certos da UG2, vale procurar **ficha técnica, peso e medida** pelo código, no fabricante, em lojas de reposição e em fóruns.

**Alvos, com o código da UG2 e a pendência que fecham:**
- **P05 (monoshock):** `JF122134` (monoshock, Endurance) e `DT122029` (balança): comprimento olho a olho, curso do amortecedor, distância dos olhais ao pivô, constante da mola. Destrava a decisão A ou B do monoshock (`docs/lotes/p05-cenarios-monoshock.md`).
- **P26 (injeção):** `JL611204` (corpo de borboleta): diâmetro do furo da borboleta; `JG611007` (injetor): **vazão estática em cc/min**, resistência, nº de furos (o mesmo injetor serve à Duke 200 e à RC 200: fichas de KTM e de injetores equivalentes valem como pista); `AA201375` (bomba): vazão e pressão.
- **P27 (arrefecimento):** `JL601234` (núcleo do radiador) e `JP601235` (ventoinha): dimensões do núcleo, diâmetro e potência da ventoinha, kW de dissipação.
- **P28 (motor):** massa do kit de pistão e da biela. Ache os códigos do kit de bloco e pistão e da biela no `dados/catalogo-ug2.json` (pranchas "Cylinder Block and Piston" e "Crankshaft") e busque anúncios com **peso do produto** (não de envio) ou ficha de pistão de reposição (Wiseco, Vertex, Athena para 72 mm).
- **P02 e P08:** Ø dos pistões das pinças (`JL132013`, `JR131883`) e relação da manete e do pedal.

**Ler antes:** `AGENTS.md` (regra "Fontes em marketplaces": cota achada vira fato com método "documento" ou "foto-calibrada", confiança média, com a URL; foto de anúncio só vira medida com escala conhecida na imagem; não invente número); `dados/fatos.json` (os fatos que cada alvo substitui e o contrato); `docs/margens.md` (**regra de validação**: escreva a regra antes de rodar qualquer modelo; só vale como validado o dado publicado que o modelo previu sem ter sido usado para montá-lo; especificação de peça usada para montar o modelo não valida nada).

**Fazer:** para cada alvo, procure como na P32 (Chrome do dono, código entre aspas, página aberta). Quando achar cota: troque o fato (valor, faixa, `metodo`, fonte com URL e trecho, `confianca`), rode `python3 ref/gerar_casos.py`, `npx vitest run`, e **diga o efeito** nos experimentos que usam o fato (como foi feito com os mestres: E002 e E016), no plano e no caderno.

**Pronto quando:** cada alvo tem cota achada, com fonte, ou a pendência diz o que foi procurado e onde; os testes passam; os efeitos nos modelos estão no plano.

**Não fazer:** chamar de "validado" um modelo que usou a cota para se montar; trocar um fato sem rodar `gerar_casos.py`; tratar peso de envio como peso de peça; contornar CAPTCHA.

**Andamento (21/12/2026, parcial: nenhuma cota achada, nenhum fato trocado).** Busca na web aberta (buscador + leitura de páginas), por código e por modelo (NS200/Pulsar, KTM Duke 200 como pista), para todos os alvos. Resultado por alvo:
- **P05 (monoshock):** `JF122134` e `DT122029` não aparecem em nenhuma página. Anúncios da Endurance/Kalpurze para a NS200 (códigos Bajaj JF122000/JF122012/JL122006) não trazem comprimento, curso do amortecedor nem constante da mola. Só reaparece o curso de **roda** de 120 mm (Bajaj Sri Lanka, "Nitrox monoshock with 120mm"), que já é o fato `balanca.curso`. A decisão A ou B do monoshock continua sem dado novo.
- **P26 (injeção):** nada para `JG611007` nem `JL611204`; a vazão do injetor da Duke 200 não está publicada (só do Duke 390: 251,8 cm³/min a 3 bar, outro motor, não usado); furo da borboleta sem fonte (o buscador só devolve borboletas de pós-venda de outras motos); bomba `AA201375` sem vazão.
- **P27 (arrefecimento):** nenhum anúncio com dimensão do núcleo, diâmetro ou potência da ventoinha para `JL601234`/`JP601235`.
- **P28 (motor):** nenhum peso de pistão ou biela publicado (anúncios de kit 72 mm e 77 mm só dão pino de 17 mm x 49 mm de comprimento, de kit de pós-venda; virabrequim completo ~3 kg, que não separa a biela). Wiseco/Vertex/Athena não listam peso.
- **P02/P08:** nenhuma página dá o Ø dos pistões das pinças (anúncios de pastilhas e de kit de reparo não trazem cota).
Bloqueios: Autodoc e eauto devolvem 403/vazio ao robô; Mercado Livre, Crosland e o resto não foram abertos nesta rodada. **Falta:** repetir no Chrome do dono (Claude in Chrome), código entre aspas no Mercado Livre BR/CO/MX e em fichas de kit de pistão (Wiseco/Vertex 72 mm com "weight"), sem contornar CAPTCHA. Efeito nos modelos: nenhum (nenhum fato mudou, `gerar_casos.py` não precisou rodar).

**Rodada 2 (21/12/2026, Chrome do dono, Google com o código entre aspas + páginas abertas + manuais locais).** Resultado: **1 fato novo, nenhuma cota de geometria.**
- **Achado:** resistência do injetor 12 ± 0,6 Ω a 20 °C (Training Notes, p. 135) → fato `eletrica.injetor_resistencia` (documento, alta). É elétrica, não a vazão; nenhum modelo muda; `gerar_casos.py` rodado sem diferença nos casos.
- **Injetor `JG611007`:** achado em Mittal, Triggi, Mercado Livre, Peças Rota e blink2bike (que o lista também para KTM), mas nenhuma página traz vazão em cc/min. **Corpo de borboleta `JL611204`:** Crosland (Peru), Mi moto (México) e 99rpm só vendem; nenhum dá o furo. **Bomba `AA201375`:** anúncios do Brasil, Alibaba, AliExpress e Amazon.in sem vazão; a pressão e o volume já são fatos (`injecao.bomba_pressao`, `injecao.bomba_volume_10s`; a nota da p. 49–50 dá "3.5 Bar" e "2.5 Kg/cm2", incoerentes entre si, já registrado).
- **Ventoinha `JP601235`:** Shopee e Mercado Libre MX só preço, sem diâmetro nem watts. **Núcleo `JL601234`:** nada. **Monoshock `JF122134`/`DT122029`:** nada; os manuais só trazem a pressão de gás como item de revisão.
- **Pistão e biela:** anúncios dão só peso de caixa/envio (0,25 kg e 308 g do conjunto de pós-venda; 0,88 lb do kit no eBay), que não é peso de peça: **não usado**. **Pinças (`JL132013`, `JR131883`):** os manuais só dizem que os pistões vêm no kit de reparo; os "35 mm" achados são de outra moto (Nissan).
- **Manuais locais conferidos** (`Training Notes`, `Training note 200NS`, serviço FI ABS, serviço da carburada, estação de serviço): nenhuma cota para os alvos acima além da resistência.
- **Falta:** nenhum desses alvos tem fonte pública achável por busca; só uma ficha de fabricante (injetor Bosch/Delphi equivalente, borboleta) ou medida do dono resolveria, e o dono não vai medir. Sugestão: manter o monoshock como cenário A/B e a vazão do injetor como suposição com faixa.


**Rodada 3 (21/12/2026, fotos de detalhe do dono).** Das 25 fotos, olhei as de detalhe (mola e base do monoshock, reservatório, pinça traseira, caixa de fusíveis, tampa do radiador, vista de cima sem o banco do carona). **Cotas de geometria: nenhuma.** Os detalhes não têm escala conhecida na imagem (sem régua, sem peça de medida oficial ao lado; a cabeça de parafuso e a porca não servem, porque o tamanho da chave não tem fonte), e nas fotos de lado o monoshock fica escondido pelo quadro e pela balança. O cabo de 1,20 m só serve para a moto inteira de lado (a ~15 % de erro por perspectiva), então diâmetro de mola, de pistão da pinça e comprimento do amortecedor seguem sem cota. **Fatos: 6 novos**, de texto impresso na própria moto: a etiqueta da caixa de fusíveis (F1 7,5 A painel; F2 15 A bomba, relé e bobina; F3 15 A iluminação; F4 15 A chave de corte; F5 7,5 A ECU do ABS e CAN; F6 15 A ventoinha), `eletrica.fusivel_f1` a `f6`, com a foto versionada em `manuais/img/dono/caixa-fusiveis.jpg` (sem metadados, sem identificador) e a função da ficha `eletrica.chicote` atualizada. **Conferência:** a tampa do radiador da UG2 traz "1.4 bar" impresso, coerente com os 137 kPa da carburada (`arrefecimento.tampa_pressao` ganhou a nota; valor igual). Gravado em `ref/catalogo/lote26_fotos_dono.py`. **Para ter cota de detalhe:** foto com régua ou paquímetro ao lado, no plano da peça (mola do monoshock com o cabo de 1,20 m encostado, pinça com uma régua); a foto 08 (vista de cima) mostra um pé do dono e a 14 o número do motor: não versionadas.

## P35: navegação do site, do ponto de vista de quem visita

**Pedido do dono (24/12/2026).** Unir todas as partes do site com uma página inicial e navegação fluida. **O foco é quem usa o site, não a programação.** Em dúvida entre o que é mais fácil de programar e o que é mais claro para o visitante, vale o segundo.

**O que atrapalha hoje:**
- Quem chega em `/moto/` cai no simulador de câmeras e não descobre que existe um laboratório.
- O catálogo e a manutenção estão escondidos dentro do laboratório, onde ninguém os procuraria.
- O laboratório abre direto no E001, sem dizer o que há ali; o menu de Peças mostra 22 links de uma vez.
- Quem estuda um assunto (freio, óleo) não tem caminho da aula para a peça, a manutenção ou o experimento.

**Os módulos, pelo que a pessoa quer fazer:**

| A pessoa quer | Módulo | O que encontra ao entrar | Endereço |
|---|---|---|---|
| Escolher por onde começar | Início | Um cartão por módulo, com uma frase cada | `/moto/` |
| Entender como funciona | Aulas | A visão geral "da gasolina à roda" e as aulas, como hoje | `/moto/aulas/` |
| Ver a moto por dentro | Peças | Moto inteira em 3D, catálogo, 7 sistemas em 3D e o modelo sobre a foto | `/moto/pecas/` |
| Cuidar da moto | Manutenção | 13 guias em 5 grupos: motor; transmissão e freios; suspensão e rodas; elétrica; tanque, banco e apoios | `/moto/manutencao/` |
| Testar a física | Laboratório | 19 experimentos em 4 grupos: frear; acelerar e transmitir; motor e elétrica; equilíbrio e suspensão. E a sensibilidade | `/moto/lab/` |
| Planejar e mexer livremente | Simuladores | Um cartão por simulador; câmeras é o primeiro de muitos | `/moto/simuladores/` |

**Onde entra coisa nova:** se responde a uma pergunta de física, com fontes, é laboratório. Se a pessoa mexe livremente para planejar ou experimentar, é simulador.

**Regras de navegação (valem para todas as telas):**
- A mesma barra no topo, na mesma ordem: Início, Aulas, Peças, Manutenção, Laboratório, Simuladores. O módulo atual fica marcado.
- O visitante sempre sabe onde está e volta ao índice do módulo com um clique.
- Nomes em linguagem comum. Códigos internos (E017, F5, SENS) podem aparecer, mas nunca sozinhos.
- O link diz o que a pessoa vai encontrar ("Ver o radiador na moto"), não "clique aqui".
- Link antigo salvo nos favoritos continua chegando ao conteúdo certo.
- Tudo funciona no celular, no claro e no escuro.

**Não fazer:** encher a página inicial de links para aulas ou experimentos avulsos (isso é papel do índice de cada módulo); ligar assuntos só porque o título é parecido; mexer em física ou fatos.

### P35.1 Início, módulos e barra comum

**Fazer:** a página inicial, a barra comum e a tela de entrada de cada módulo, com catálogo, 3D e manutenção fora do laboratório. Título provisório do início: "Dominar NS200 por dentro". A página inicial só ocupa a raiz junto com a P35.2; até lá fica em `/moto/inicio/`.
**Pronto quando** alguém sem contexto (juiz subagente, com a página aberta) consegue, partindo do início e sem ajuda:
1. dizer em poucos segundos o que é o site e o que há em cada módulo;
2. achar a ficha de uma peça, um guia de manutenção e um experimento sobre frear, sem entrar em módulo errado;
3. ir de qualquer módulo a outro com um clique, em computador e celular.

E ainda: nenhuma imagem ou modelo 3D deixa de carregar, os endereços antigos chegam ao lugar certo e o console fica sem erros.

**Feito (24/12/2026).** Início em `/moto/inicio/`, barra comum (`comum/barra.js`) em todas as telas, e Peças e Manutenção com endereço próprio (`lab/src/modulos.ts`; montagem em `.github/montar-site.sh`). Os endereços antigos redirecionam. Cada módulo tem tela de entrada, trilha que acompanha a rolagem e saída no fim da página; a busca de peças aceita frase ("pastilha do freio"). `tests/navegacao.mjs` abre 69 telas em computador e celular. Dois juízes sem contexto concluíram as 7 tarefas de cada um sem entrar em módulo errado (computador: início 4, navegação 4; celular: 4 e 3,5, de 5); as correções vieram depois e **não foram julgadas de novo**.

**Apontado pelos juízes e deixado aberto:** textos internos nas telas ("nível L1", "responda no caderno" com nome de arquivo, "peças paramétricas da F5"); ordem das aulas na visão geral (4, 2, 1, 3) e na lista (a 11 antes da 10, a 12 no fim); lista de peças muito longa sem filtro; rótulos sobrepostos no 3D do arrefecimento; as duas pastilhas dianteiras parecem compras separadas. A falta de ligação entre aula, peça, guia e experimento é a P35.3.

### P35.2 Simuladores

**Fazer:** a tela de Simuladores com o cartão "Câmeras"; o simulador atual passa para `/moto/simuladores/cameras/`, com a barra comum, e o início assume `/moto/`. Não anunciar simuladores que ainda não existem.
**Pronto quando:** quem usava o simulador em `/moto/` o encontra a partir do início sem procurar; os conjuntos de câmeras que a pessoa salvou continuam lá; ele funciona como antes em 2D, 3D, exportar e importar, também no celular; um simulador novo entra só com um cartão, sem mudar a barra.

**Feito (24/12/2026).** O início está em `/moto/` (`/moto/inicio/` redireciona), a lista em `/moto/simuladores/` e o de câmeras em `/moto/simuladores/cameras/`. As câmeras, o esterço e o conjunto salvos no endereço antigo aparecem iguais no novo; exportar, importar, 2D e 3D conferidos, também no celular simulado. Simulador novo: uma pasta e um `<li>` em `simuladores/index.html`. Um terceiro juiz concluiu 7 de 7 tarefas (computador 4,5 e 4,5; celular 4 e 3,5). Corrigidos depois dele, sem novo julgamento: fim da aula do motor em corte sem saída, link de origem da foto de manual quebrado, ordem da busca, nome da aula nos botões. Ele repetiu dois itens da P35.1 que seguem abertos: a ordem das aulas e as tabelas apertadas no celular.

### P35.4 Tema no site todo e desenhos do início

**Feito (24/12/2026, pedido do dono).** Um botão claro/escuro na barra (`comum/barra.js`), com uma escolha só para todos os módulos; sem escolha, vale o tema do aparelho. O fundo escuro passou a ser o mesmo em todos. Cinco desenhos em SVG no início (`comum/icones.css`): no computador só se mexem com o mouse ou o foco do teclado no cartão, no celular sempre, e ficam parados para quem pede menos movimento. Conferência em `tests/tema.mjs`. Um juiz deu de 3 a 4,5 aos desenhos e 4 a cada tema; os defeitos dos desenhos e o fundo escuro foram corrigidos depois, sem novo julgamento.
**Depois (24/12/2026):** o mapa e a vista 3D do simulador de câmeras também ficam claros no tema claro, com os campos em tons mais escuros e a sobreposição escurecendo em vez de clarear.
**Aberto:** na visão geral das aulas, a seta da etapa 5 aponta para o vazio.

### P35.3 Seguir um assunto entre os módulos

**Fazer:**
1. Na aula, o link aparece **no ponto em que o assunto surge**. Exemplo, aula 6: ao falar do radiador, "Ver o radiador na moto"; ao falar da ventoinha, "Testar: ela dá conta em marcha lenta?"; no fim, o guia de manutenção do arrefecimento.
2. Em peças, manutenção e laboratório, o caminho de volta: "Entenda na aula 6".
3. No fim das páginas, uma faixa "em outros módulos": Entenda, Veja no lugar, Cuide, Teste.

Pares candidatos, tirados só dos títulos (ler o conteúdo antes de ligar): aula 5 e E018 (óleo); aula 6 e E017 (arrefecimento); aula 7 e E013 (embreagem); aula 8 e E015 (corrente); aula 13 e E012 (elétrica); aula 15 e E002 (freios).
**Pronto quando:** em cada assunto ligado, dá para passar por aula, peça, manutenção e experimento e voltar, sem usar o menu; todo link leva ao assunto prometido; onde não há par, não aparece link.

**Feito (24/12/2026).** 17 assuntos numa lista só, `comum/assuntos.js`, lida pelas aulas e pelo programa do lab. Na aula, o link sai abaixo do texto do passo e, ao tocar numa peça, junto do desenho; em peças, manutenção e laboratório, "Entenda antes: Aula N" abaixo do título; no fim, a faixa "Este assunto em outros módulos". Quem volta à aula cai no passo em que estava, e "Cuidar" abre no trecho do guia. A moto em 3D passou a caber no celular. Conferência em `lab/test/assuntos.test.ts` e `tests/assuntos.mjs`. Um juiz deu 3,5 (seguir o assunto), 4 (links cumprem) e 3,5 (aparência); as falhas principais foram corrigidas depois e não foram julgadas de novo.
**Sem par, sem link:** aulas 9 e 11, E008 e E011. Assuntos incompletos: ciclo e potência não têm peça nem guia; válvulas, escape e pneus não têm experimento; o diagnóstico só tem guias.
**Aberto:** a E001 abre com aceleração zero, então a pergunta só se responde ao mexer no controle; o sensor de roda quase some na moto em 3D; o texto da tela da moto é técnico e não fala da peça pedida; a aula 6 diz 110 °C para a luz e a E017 usa 115 °C, e só o guia explica.

### Nota técnica (P35)

- Continua um só workflow de publicação: o `pages.yml` já publica tudo junto. Só muda a base do build e a cópia dos arquivos; a base se repete no `ci.yml`.
- Peças, Manutenção e Laboratório compartilham o projeto `lab/`; hoje as rotas estão em `lab/src/main.ts` (`#CAT`, `#MOTO`, `#MAN`, `#F5...`), e esses endereços precisam redirecionar.
- Maior risco: imagens e GLB de `lab/public/`, hoje servidos em `/moto/lab/`. `lab/public/pecas/` tem o mesmo nome do módulo novo.
- O `glossario.html` da raiz tem links relativos para arquivos que só existem em `aulas/`: trocar por redirecionamento para `aulas/glossario.html`.
- Ao mover o simulador, ajustar `tests/verificar.mjs`, `tests/pacote-juiz.mjs` e o `README.md`.
- `dados/grafo.json` já liga sistemas, experimentos e páginas 3D: serve de base para os pares da P35.3.

---

## P36: embreagem em 3D movida pela manete (teste do padrão "mecanismo vivo")

Pedido do dono (24/12/2026): testar num sistema e, se ficar bom, repetir nos outros em paralelo. Regra escrita antes de modelar em `docs/margens.md` (P36).

**Feito (24/12/2026).** Em Peças > Trem de força (`#F5-TREM/embreagem`): 12 peças da embreagem da UG2 (`lab/src/pecas/embreagem.ts`), manete de 0 a 100 %, corte de um quarto com seção hachurada, vista explodida, setas de força e passeio de 6 passos. O que serve para outros sistemas está em `lab/src/ui/mecanismo.ts`. O arranjo antigo estava invertido: o platô fica do lado do motor e as molas empurram a placa para fora. São 3 molas na UG2 (4 na carburada).

| Critério da regra | Resultado |
|---|---|
| Pilha de discos na altura publicada (25,4 a 26,4 mm) | sim: 26,0 mm (confere a contagem; não valida a física) |
| Juízes explicam só pelo desenho o que gira, o que para e quem aperta | sim, 3 de 3 na rodada 6 (na rodada 1, um errou o sentido da haste) |
| Nenhuma peça atravessa outra (manete solta, no meio, puxada, e explodida) | sim, `lab/test/embreagem3d.test.ts` |
| Forma com média de 3,5 ou mais | sim, **3,67** na rodada 6, com três juízes às cegas. Antes: 3,12, 3,47 e 3,44 com o modelo simples, 3,48 na rodada 4 e 3,52 na 5, anulada |
| Medidas supostas marcadas na tela | sim, tabela na página |
| Celular (390 px) e computador sem erro no console | sim |

**Platô e cubo refeitos (24/12/2026)** no Blender (`ref/blender/embreagem_ug2.py`), a partir da leitura da prancha 17 por dois agentes sem contexto. O cubo antigo tinha 3 furos redondos que a foto não mostra; agora as torres do platô passam pelas janelas e as molas se apoiam em copos nos braços (dedução, marcada como suposta na página). O teste de colisão também confere que os modelos do Blender cabem nos simples. A ficha ganhou a vista "3/4 de trás". Laudo: `docs/lotes/conferencia-p36-embreagem.md`.

**Juízes às cegas:** subagentes comuns recebem a lista de commits, que pode trazer a nota anterior e o corte. Para julgar, usar agentes do tipo Explore, que não a recebem.

**Fica aberto, sem impedir o resto:** platô em 3,17 sozinho e cesta em 3,33 (falta foto melhor da UG2); a folga aparece pouco; no passo 3 o corte ainda não passa por uma torre.
**Não desenhado:** tampa e alavanca (só a embreagem é cortada), rampas da embreagem deslizante (nenhuma foto mostra com clareza), óleo e calor.
**A conferir:** a foto da prancha 17 mostra 5 discos de fricção soltos; os 6 vêm do catálogo da carburada e da altura do pacote.

## P37: raio dos discos da embreagem (E013)

As fotos do manual (p. 6-13), com a altura do cubo como escala, dão raio externo de cerca de 55 mm (`embreagem.raio_disco_foto`). A E013 supõe 62 mm, faixa 58 a 68 (`embreagem.raio_externo`), fora do que a foto mostra. Raio menor significa menos torque suportado.
**Fazer:** achar uma cota publicada do disco (anúncio com medida) ou medir a foto com uma segunda escala; atualizar o fato, rodar a E013 e a sensibilidade de novo.
**Pronto:** raio com fonte, e a conclusão da E013 revista. **Não fazer:** trocar o valor só pela foto sem registrar a mudança em `docs/margens.md`.

**Feito (25/12/2026).** Cota em anúncio (Newfren F1453R, KTM 200 Duke; a Bajaj vende o kit da NS200 BS4/BS6 como "Ktm 200"): 110 × 91 mm. Os fatos passaram a 55 e 45,5 mm, a E013 foi de 0,60 para 0,56 no limite e de 1,02 para 0,95 nova: com as molas supostas até a nova patinaria, então só a perda de 42 % vale. A UG2 (kit 36JP0149) segue sem cota publicada.

## P38: freio dianteiro como mecanismo vivo

Pedido do dono (24/12/2026): repetir o padrão da P36 num sistema só, para medir o custo antes de fazer vários em paralelo. Regra escrita antes de modelar em `docs/margens.md` (P38).

**Feito (24/12/2026):** no ar em `#F5/pinca`: pinça, disco e cilindro da manete modelados no Blender, movidos pela manete, com corte, vista explodida, setas e passeio de 6 passos. Passou nos cinco critérios; forma em 3,67 de 5 por três juízes às cegas, na segunda rodada (a primeira deu 3,44). Só verificação. Custo: cerca de 34 minutos, 7 agentes e 450 mil tokens deles. Ficou abaixo: manete com cilindro mestre, 3,00. Laudo: `docs/lotes/conferencia-p38-freio.md`.

## P39 e P40: freio traseiro e suspensão traseira como mecanismos vivos

Pedido do dono (24/12/2026): dois sistemas em paralelo, um agente em cada; o julgamento e a publicação ficam na sessão principal. Regra escrita antes de modelar em `docs/margens.md` (P39 e P40).

**Feito (24/12/2026):** no ar em `#F5-FREIOT/pinca` e `#F5-SUSPT`, com peças modeladas no Blender, corte, vista explodida e passeio de 6 passos. Os dois passaram nos cinco critérios. Forma por três juízes às cegas, na segunda rodada: freio 3,79 de 5 (a primeira deu 3,31) e suspensão 3,56 (a primeira deu 3,61). Só verificação. Ficaram abaixo de 3,5: suporte da pinça, pedal, balança, esticadores e pontas da balança. O encurtamento do amortecedor foi corrigido no mesmo dia pela P05: 48 mm para 120 mm na roda. Laudo e custo: `docs/lotes/conferencia-p39-p40.md`.

## P41 e P42: lubrificação e arrefecimento como mecanismos vivos

Pedido do dono (24/12/2026): os dois em paralelo, um agente em cada; o julgamento e a publicação ficam na sessão principal. Regra escrita antes de modelar em `docs/margens.md` (P41 e P42).

**Feito (24/12/2026):** no ar em `#F5-OLEO/dentro` e `#F5-ARREF/dentro`, com peças modeladas no Blender, corte, vista explodida e passeio de 6 passos. Forma por três juízes às cegas: lubrificação 3,75 de 5 na primeira rodada; arrefecimento 3,60 na segunda (a primeira deu 3,50). Só verificação. Ficaram abaixo de 3,5: reservatório, mangueiras e tampa da bomba d'água; a tampa da tela do óleo (3,00) foi refeita depois e não foi julgada de novo. Laudo e custo: `docs/lotes/conferencia-p41-p42.md`.

## P43: abertura do termostato na E017

Achado na P42 (24/12/2026). O modelo (`abertura` em `lab/src/modelos/arrefecimento.ts` e o par em `ref/`) abre a válvula de 86 a 90 °C. O manual de serviço (p. 4-5 e 4-16) diz que ela **começa** a abrir entre 86 e 90 °C e só fica toda aberta entre 94 e 98 °C. O fato `arrefecimento.termostato_pleno` (96 °C) já existe e não entra no modelo.
**Fazer:** usar `termostato_abre` e `termostato_pleno` na abertura, no TypeScript e no Python; regerar os casos; rodar a E017 e a sensibilidade; comparar com as conclusões de hoje (temperatura de equilíbrio a 30 °C, quando a ventoinha liga) e com os critérios já julgados em `docs/margens.md`. A página `#F5-ARREF/dentro` segue o modelo e muda junto: conferir textos e gráfico.
**Pronto:** casos e testes concordando em 1e-6, e a diferença nas conclusões escrita no caderno e no histórico. **Não fazer:** mudar a margem de validação depois de ver o resultado.

**Feito (24/12/2026), só verificação:** a abertura vai de 88 a 96 °C no TypeScript e no Python. Parado a 30 °C, o equilíbrio subiu de 89,8 para 94,6 °C. Não mudaram: a ventoinha não liga na base, liga em 28 % dos sorteios, e as faixas de velocidade da P11.2. Tabela completa em `experimentos/E017-arrefecimento.md`; 3D e textos seguem o modelo novo.

## P44: o que decide a ventoinha com a moto parada

Surgiu na P27 (24/12/2026). Na E017, o combustível em marcha lenta (`motor.potencia_combustivel_lenta`, 2,5 a 5 kW, suposto) e o radiador sem vento (`arrefecimento.ua_radiador_parado`, 5 a 20 W/K, suposto) fazem mais de 70 % da incerteza.
**Fazer:** procurar consumo **medido** em marcha lenta de moto de 150 a 250 cm³, a líquido e com injeção (g/h ou ml/h), e a troca de um radiador pequeno sem vento. Pistas que não abriram em 24/12/2026: estudo do CRRI em sete cidades da Índia (ResearchGate, 403), resumo da PCRA (servidor fora do ar) e o texto completo do estudo de Hanói (pago). Escrever a regra em `docs/margens.md` antes de mudar fato.
**Pronto:** ao menos um dos dois fatos com fonte publicada e a E017 rodada de novo, ou a busca registrada como sem resultado. **Não fazer:** ajustar os fatos para a ventoinha ligar porque os donos relatam isso.

**Feito (2026-12-25), com a busca sem resultado.** Nenhuma medida de 150 a 250 cm³ a líquido com injeção, nem ensaio de radiador sem vento; os fatos ficam. As medidas de motos menores (Hanói, Ahmedabad) e os dois limiares (~340 g/h ou radiador abaixo de ~7,4 W/K) estão no caderno da E017. A tabela do CRRI por cilindrada apareceu só no resumo de um buscador, e as páginas não abriram: não foi usada.

## P45 e P46: injeção e elétrica como mecanismos vivos

Pedido do dono (24/12/2026): os dois em paralelo, um agente em cada; o julgamento e a publicação ficam na sessão principal. Regra escrita antes de modelar em `docs/margens.md` (P45 e P46). O motor de partida com a embreagem dele fica fora da P46.

**Feito (24/12/2026):** no ar em `#F5-INJ/dentro` e `#F5-ELET/dentro`, com peças modeladas no Blender, corte, vista explodida e passeio de 6 passos. Forma por três juízes às cegas: elétrica 3,58 de 5 na primeira rodada; injeção 3,67 na segunda (a primeira deu 3,50). Só verificação. As páginas antigas tinham erros, corrigidos: o estator é preso na tampa do magneto, não na carcaça; só o saldo da bateria passa pelo fusível de 30 A; o injetor fica no corpo de borboleta; a polia do cabo e o motor de passo ficam à esquerda. Laudo e custo: `docs/lotes/conferencia-p45-p46.md`.

## P47: fatos em que os manuais divergem

Achado ao modelar a P45 e a P46; nada foi mudado nos fatos nem nos modelos.

- **Ligação do estator:** o diagrama de carga da nota de treinamento desenha triângulo; o modelo da E012 supõe estrela.
- **Tensão em vazio (55 V a 4.000 rpm):** é do manual da carburada, de outro estator; a corrente de 17,2 A é da versão com injeção. A E012 junta as duas.
- **Bateria:** na prancha 50 da UG2 ela parece ter perto de 150 mm de comprimento; o fato usa 105 mm (a faixa vai até 150).
- **Bomba:** 110 ml em 10 s na nota de treinamento e 180 ml no manual; pressão de 2,5 a 2,9 bar no manual e 3,5 bar na nota.
- **Fazer:** conferir cada um na fonte, escolher o da UG2, escrever a regra em `docs/margens.md` antes de mudar e refazer os casos da E012 (Python e TypeScript).
- **Pronto quando:** cada fato tem uma fonte da variante certa ou a divergência escrita nele, e a E012 diz se a conclusão mudou.
- **Não fazer:** ajustar o modelo para acertar os 17,2 A, que já entram na montagem dele.

**Feito (2026-12-25).** Estator: estrela e triângulo dão a mesma conta. 55 V: sem dado da FI; a E012 diz que com tudo ligado a marcha lenta descarrega de 30 a 70 V, mas só com o farol carregar em marcha lenta pede ~51 V. Bateria: 150 mm pela ficha da Exide XLTZ9. Bomba: fica 2,5 a 2,9 bar (a tabela da nota de treinamento se contradiz) e a aula 4, que mostrava 3,5 bar, foi corrigida; vazão fica 110 ml em 10 s. Escrito em cada fato.

## P48 e P49: câmbio e comando de válvulas como mecanismos vivos

Pedido do dono (24/12/2026): os dois em paralelo, um agente em cada; o julgamento e a publicação ficam na sessão principal; a P47 espera. Regra escrita antes de modelar em `docs/margens.md` (P48 e P49). Rotas: `#F5-TREM/cambio` e `#F5-TREM/valvulas`.

Feito (24/12/2026): no ar nas duas rotas. Forma em 3,78 (terceira rodada) e 3,69 (segunda) de 5, por três juízes às cegas. Só verificação. Laudo em `docs/lotes/conferencia-p48-p49.md`.

## P50: divergências do câmbio e das válvulas

Ler: "Divergências encontradas" em `docs/lotes/conferencia-p48-p49.md`. Fazer: conferir cada uma nos manuais e pranchas; corrigir o fato ou a página antiga (`trem-forca.ts`, `lote18.ts`, `inj-viva.ts`) onde a fonte decidir, e rotular como suposto onde não decidir. Pronto: cada divergência resolvida ou anotada no fato, testes passando. Não fazer: inventar cota; mudar `trans.distancia_eixos_cambio` sem registrar o que muda nos modelos de conta.

**Feito (2026-12-25).** A fonte decidiu três: a ordem das marchas no eixo (1ª, 6ª, 4ª, 3ª, 5ª, 2ª; manual da carburada, p. 9-28) em `trem-forca.ts` e nos garfos de `lote21.ts`; a corrente do comando (34 e 17 dentes; lado direito, p. 5-17) em `lote18.ts`; a injeção passou a usar 6,5 mm de abertura e a biela do fato. Ficaram supostos e anotados: a distância entre os eixos (62 mm, faixa agora 44 a 75; não entra em conta) e os parafusos da placa dos balancins (a foto mostra um, a prancha da UG2 lista dois).

## P51: conferir as fontes da manutenção

**Feito (01/01/2027):** 251 itens das 17 páginas conferidos contra os PDFs por quatro juízes sem contexto, e os 61 alterados por um quinto: 56 divergências corrigidas ou escritas na página. Nenhum torque errado, mas havia instruções erradas: o pino das pastilhas traseiras, os parafusos da tampa do filtro de ar, o óleo do manual BR (20W50, e não 10W50), o intervalo do dreno da caixa de ar e os passos da corrente e do garfo. **Sem conferir:** os ajustes depois do quinto juiz e cinco itens cuja fonte é foto, anúncio, cálculo ou livro; se as coberturas laterais têm 2 parafusos por lado ou no total.

Ler: `dados/manutencao/`, `manuais/`. Fazer: um juiz sem o contexto da sessão abre, para cada intervalo, valor e torque, o documento e o local citados e diz se o número está lá e é da variante dita. Pronto: cada divergência corrigida ou escrita no texto da página. Não fazer: inventar intervalo ou torque.

## P52: E013 com a embreagem da UG2

A E013 modela a embreagem BS IV: 4 molas, sem assistência. A moto é UG2: prancha 17 do catálogo de 03/2026, com 3 molas (`YJP88015`), mola prato (`JL551407`), rampas assistida e deslizante. A P37 mostrou que, com as molas supostas (200 N cada), até a embreagem nova patinaria; para não patinar, a conta pede ≥ 210 N por mola (4 molas) e ≥ 359 N para segurar no limite de serviço.
**Fazer:** procurar força ou rigidez publicada das molas e o ângulo das rampas (anúncios, catálogos de peças paralelas); decidir a regra em `docs/margens.md` antes de mudar o modelo.
**Pronto:** E013 representando a UG2, ou o motivo de não dar, na página e no caderno. **Não fazer:** ajustar mola ou atrito só para a margem passar de 1.

**Feito (25/12/2026), pelo "motivo de não dar".** Não há força, rigidez nem altura montada publicada das molas da UG2, nem ângulo das rampas (manuais, catálogo e busca em anúncios). A UG2 não é modelada; a página, o caderno e o guia dizem por quê e mostram o que vale sem as molas: aperto total de pelo menos ~840 N (671 a 1118 N na faixa do atrito). Só verificação.

## P53: raio interno no desenho da embreagem

**Feito (01/01/2027):** discos com as cotas do anúncio (fricção 110 × 91 mm, sexto disco 109,5 × 100, aço 110), anéis com a largura da foto, cubo sem os rebaixos que ela não mostra e colisões sem exceção. **Não seguido à letra:** os dentes do aço ficam em 40,9 a 43,7 mm, pela foto da UG2, e não nos 42,75 a 45,25 da peça da KTM 200 Duke. Juízes às cegas: fricção 4,17, aço 3,83, anéis 4,5 e cubo 3,5. Nenhum fato mudou. Só verificação.

O desenho (`lab/src/pecas/embreagem.ts`, `M`) usa faixa de atrito de 48 a 55 mm e dentes do cubo até 47 mm. A cota achada na P37 dá 45,5 mm por dentro, e discos de aço com dentes de 42,75 a 45,25 mm.
**Fazer:** ajustar discos, cubo e os modelos do Blender a essas cotas; conferir colisões e julgar de novo.
**Pronto:** desenho com as cotas publicadas e o teste de colisão passando.

## P54: partida elétrica como mecanismo vivo

Pedido do dono (25/12/2026): provar a skill `mecanismo-vivo` num sistema novo. Regra escrita antes em `docs/margens.md` (P54).
**Fazer:** motor de partida (só por fora), engrenagens de redução com o limitador de torque, embreagem de partida e rotor, em `#F5-ELET/partida`, seguindo a skill.
**Pronto:** os cinco critérios da regra, o laudo em `docs/lotes/conferencia-p54.md` com o que faltou na skill, e a skill corrigida.
**Feito (25/12/2026), só verificação.** No ar em `#F5-ELET/partida`. Passou na segunda rodada (forma 3,73; a primeira deu 3,43). Laudo em `docs/lotes/conferencia-p54.md`; a skill ganhou as armadilhas que o agente achou.

## P55: piloto de passeio melhor, na partida

Pedido do dono (25/12/2026). Regra escrita antes em `docs/margens.md` (P55). Medir tempo e tokens, total e por subagente.
**Fazer:** julgar movimento e entendimento; palco de estúdio comum; animação em linha do tempo com câmera guiada; passeio em forma de pergunta com "e se falhar?".
**Pronto:** os critérios da regra, ou o laudo dizendo o que não passou, com o custo medido em `docs/lotes/conferencia-p55.md`.
**Feito (25/12/2026), só verificação.** Passou nos quatro critérios; as duas versões no ar (`#F5-ELET/partida` e `#F5-ELET/partida-nova`). Custo e críticas em `docs/lotes/conferencia-p55.md`. O dono compara antes de levar o padrão aos outros sistemas.
**Decisão do dono (25/12/2026).** Ficou a versão nova sem listras e rastros, como única em `#F5-ELET/partida`, com troca de passo contínua. O padrão está na skill `mecanismo-vivo`.

## P56: refazer o alternador por dentro no padrão da partida

Pedido do dono (25/12/2026), para fazer em outra sessão. **Comando:** `/mecanismo-vivo refazer F5-ELET/dentro` (ou "faça a P56", que é o mesmo).
**Fazer e critério de pronto:** a skill `mecanismo-vivo`, seção "Refazer um mecanismo". Laudo em `docs/lotes/conferencia-p56.md`.
**Não fazer:** chamar de "validado"; inventar número sem fonte; apagar a versão atual antes de o dono escolher.
**Feito (25/12/2026), só verificação.** Passou nos quatro critérios (5, 5 e 5 acertos contra 4, 4 e 3; 6 de 6 preferem a nova). A nova está em `#F5-ELET/dentro-nova` e a atual em `#F5-ELET/dentro`. O dono não gostou da nova (peças "num quadro ou numa mesa", eletricidade "grosseira"), aprovou esboços, e a nova foi refeita no mesmo dia: a aula acontece dentro da moto translúcida e o fio inteiro acende. Essa segunda passou no entendimento (5, 5 e 5) e **não passou na comparação às cegas** (2 de 6 preferem a nova; a regra pedia 5). O dono escolheu a nova (veja abaixo). De passagem, corrigido um travamento da página da partida. Laudo em `docs/lotes/conferencia-p56.md`.
**Decisão do dono (25/12/2026).** Ficou a nova, com o regulador aberto e os seis diodos na cena 5, sozinha em `#F5-ELET/dentro`; a original saiu (está no git). Só verificação: 5, 5 e 5 no entendimento e 5 de 6 na comparação da cena 5.

## P57: alternador por dentro com painel ao lado e tela cheia

Pedido do dono (25/12/2026), a partir de um esboço que ele viu e completou. **Comando:** "faça a P57".
**Por quê:** o 3D ficou excelente, mas a página empilha tudo. A 1440 × 900, o gráfico do passo começa cerca de 1.400 px abaixo do topo, recolhido, e muda sem ninguém ver.
**Ler:** `lab/src/ui/f5alternador.ts` (montagem no fim do arquivo, `livre()`, `doVista()` e `desvio`), `passeio()` em `lab/src/ui/mecanismo.ts` e os blocos `.palco3d`, `.passeio` e `.alt-*` de `lab/src/estilo.css`.

```
NA PÁGINA (a partir de ~1.100 px)            TELA CHEIA
+---------------------------+-----------+    +-----------------------------------------+
| cena 3D      [Tela cheia] | 1 2 3 4 5 6|    |                        [Recolher >] [Sair]|
|                           | pergunta  |    |                          +-------------+ |
|                           | resposta  |    |        ASSUNTO           | Passo 4 de 6| |
|                           | Saiba mais|    |   no centro da área      | pergunta    | |
| rotação | legenda         | GRÁFICO   |    |        livre             | GRÁFICO     | |
+---------------------------+           |    |                          | Ant. | Próx.| |
| Pausar --o---- marcos     | Ant.|Próx.|    |                          +-------------+ |
+---------------------------+-----------+    | rotação | legenda                        |
| Mexer sozinho: demais controles       |    | Pausar --o------ marcos    [Controles]  |
| recolhidos: números, medidas, fotos   |    +-----------------------------------------+
+---------------------------------------+    recolhido: fica só uma aba "< Passo 4 de 6"
```

**Fazer:**
1. **Duas colunas** a partir de cerca de 1.100 px: cena à esquerda, painel de cerca de 380 px à direita. A página vai de 1.180 a até 1.560 px só nesta rota. Abaixo disso, empilhado: cena, linha do tempo, passo, gráfico aberto.
2. **Painel do passo:** números de 1 a 6 clicáveis, pergunta, resposta, "Saiba mais" e o gráfico do passo aberto. "Anterior" e "Próximo" fixos no pé; se faltar altura, só o miolo rola. Os passos 1 e 2 não têm gráfico: o "Saiba mais" vem aberto.
3. **Controles:** linha do tempo, "Pausar", marcos e "E se…?" colados à cena. Os demais (rotação, vista explodida, farol, ventoinha, nomes, o que ver) em "Mexer sozinho", logo abaixo.
4. **Tela cheia:** botão na cena e tecla F (não quando o foco está num campo); sai com o botão ou Esc. Leva painel, linha do tempo, marcos, rotação e legenda; "Controles" abre os demais. Sem a API do navegador (iPhone), a cena ocupa a janela por CSS. Entrar e sair não muda o passo, o instante nem a resposta dada.
5. **Assunto no centro (pedido do dono):** na tela cheia, o que o passo mostra fica no centro da área livre, a que o painel e as barras não cobrem.
6. **Painel flutuante recolhe e expande (pedido do dono):** um botão, também por teclado (`aria-expanded`). Recolhido, sobra uma aba com o número do passo, e a área livre passa a ser a largura toda: o assunto desliza até o novo centro, sem salto, e volta ao expandir. O estado se mantém ao trocar de passo.
   Caminho: `livre()` já define a área livre, e `desvio` já leva a câmera até o centro dela; basta `livre()` descontar o painel. Conferir também com a câmera solta (`camSolta`) e no meio de uma troca de passo.
7. `passeio()` serve a outras dez páginas: o que mudar nele entra como opção, sem alterá-las.

**Pronto quando:**
- A 1440 × 900 e a 1280 × 720, cena, pergunta e gráfico aparecem juntos sem rolar a página, nos passos 3 a 6.
- Na tela cheia, nos seis passos, com o painel aberto e recolhido, o centro da vista (o alvo da câmera projetado) fica a no máximo 2 % da largura e da altura do centro da área livre, e nada importante fica sob o painel. Medido, não só olhado.
- Recolher e expandir a meio de um passo não reinicia a animação nem salta a câmera.
- Conferido em 1920, 1440, 1280 e 1024 px e no celular, nos temas claro e escuro, pelo teclado e sem erros no console. As outras páginas com passeio seguem iguais.
- Testes, tipos, build e `tests/navegacao.mjs` passam; "Fechamento" do `AGENTS.md`.

**Não fazer:** mudar peças, luzes, animação ou textos dos passos; levar o novo arranjo às outras páginas (o dono decide depois de ver esta).
**Feito (25/12/2026).** Painel do passo com o gráfico aberto ao lado da cena, controles colados a ela, tela cheia (botão, F, Esc) e painel que recolhe, em `lab/src/ui/f5alternador.ts` e no fim de `lab/src/estilo.css`; `passeio()` ganhou a opção `numeros`, e as outras páginas não a usam. Medido com `ref/navegador/tela-cheia.mjs` em 1920, 1440, 1280, 1024 e 390 px, claro e escuro: assunto a menos de 0,2 % do centro da área livre nos seis passos, painel aberto e recolhido. A API de tela cheia foi conferida à parte, num Chrome com janela (o Chrome sem interface a recusa).
**Sem conferir:** iPhone de verdade (só a forma sem a API, simulada) e leitor de tela. **Limites:** no celular em tela cheia, o gráfico só aparece inteiro rolando o painel; nos passos 1 e 2, sem gráfico, o "Saiba mais" abre só depois da resposta (decisão do dono, 25/12/2026; o plano pedia aberto desde o começo).

## P58: uma página só para a elétrica

Pedido do dono (25/12/2026), com o esboço aprovado por ele. **Comando:** "faça a P58" (ou "faça a etapa 1 da P58").
**Ler:** `docs/lotes/p58-eletrica-unica.md` inteiro (é o plano: propósito, desenho, decisões, lista do que não pode se perder, etapas e critérios); a skill `mecanismo-vivo`; os laudos `conferencia-p54.md` a `conferencia-p56.md`.
**Fazer:** as etapas 1 a 7, em ordem, com um commit em cada. A página nova fica em `#F5-ELET/nova`. Na etapa 3, mostrar ao dono uma imagem de cada capítulo. A etapa 8 (trocar as rotas e apagar as antigas) só depois da escolha dele.
**Pronto:** os critérios do plano, com laudo em `docs/lotes/conferencia-p58.md`.
**Não fazer:** mudar textos, contas ou peças; apagar as três páginas antes da escolha do dono; levar o arranjo a outros sistemas.
**Feito (25/12/2026), só verificação.** O dono escolheu a nova. Ela é `#F5-ELET` (`lab/src/ui/f5unica.ts` e `lab/src/ui/eletrica/`); `/partida`, `/dentro`, `/mexer` e `/desmontar` abrem no ponto certo, e `/nova` segue valendo. As três antigas saíram (última versão com as quatro: commit `76bce91`). Passou em sete dos oito critérios; no de desempenho, o modo Mexer fica abaixo da elétrica no lugar. Laudo: `docs/lotes/conferencia-p58.md`.
**Fica em aberto:** o Mexer anda a 39 % da antiga elétrica no lugar a 1280 px, e a 50 % a 390 px, sem placa de vídeo.

## P59: o farol da UG2 é de LED

Achado em 25/12/2026, ao corrigir a aula 13. O manual do usuário da UG2 (`manuais/MU Pulsar 200 NS FI ABS UG2 2025.pdf`, ficha técnica) e a ficha da BR (`manuais/DIGITAL_a4_vertical_ns200_sem_preco.pdf`) dizem farol de LED, sem a potência. A E012 (`eletrica.farol`, 55 W), a peça 3D e a ficha `eletrica.farol` usam a lâmpada H4 da FI ABS USD de 2023.
**Fazer:** procurar a potência publicada do farol da UG2 (código na prancha 46 do catálogo UG2; anúncios). Com o dado, atualizar o fato, `dados/casos/` e a E012. Sem o dado, manter os 55 W e mostrar na E012 e na página o que muda com uma faixa suposta de LED. Corrigir nome e nota da peça e da ficha.
**Pronto:** E012, aula 13, peça 3D e ficha dizem a mesma coisa sobre o farol, com fonte ou com "suposição".
**Não fazer:** inventar a potência; chamar de validado.

**Feito (25/12/2026), só verificação.** A potência do LED (JL401029) não está nos manuais da UG2, no folheto nem no site da Bajaj, nem em anúncio achado pelo código; lojas da Colômbia e um blog brasileiro repetem a H4 ou 35/35 W na ficha da UG2, contra os manuais, e não contam. A base segue em 55 W. Fato suposto `eletrica.farol_led` (24 W, 15 a 36, pela RS200 de 2025, outra moto), controle e tabela na E012, caixa em `#F5-ELET`, nota no alternador por dentro. Peça, grafo, ficha (que recebeu a `u46.9`), manutenção e aula 13 dizem LED; a lâmpada saiu das duas cenas 3D. Se a etiqueta do farol da moto trouxer os watts, é só trocar o fato.

## P60: a marcha lenta da UG2 é 1500 rpm

**Feito (01/01/2027):** `motor.rot_marcha_lenta` em 1500 ± 100 rpm (manual do usuário da UG2, PDF p. 11). E012 com tudo ligado: a H4 ainda descarrega (−2,1 A) e o LED suposto de 24 W passa de −0,9 A a um empate (+0,1 A), que depende da potência real do farol. E018: 11,2 para 12,0 kPa. Só verificação; nenhum veredito de validação mudou.

Achado em 25/12/2026, na P59. `motor.rot_marcha_lenta` é 1400 ± 50 rpm, do manual de serviço da FI ABS anterior. O manual do usuário da UG2 e o manual BR dizem 1500 ± 100 rpm, e pela ordem das fontes a UG2 vem primeiro.
**Fazer:** escrever a regra em `docs/margens.md`; trocar o fato (1500, faixa 1400 a 1600, com a fonte da UG2); rodar `ref/gerar_casos.py` e reexecutar o que usa o fato (E012, E017, E018 e as páginas 3D; procure por `rot_marcha_lenta`), com antes e depois nos cadernos. Procurar também "1400" escrito à mão em páginas, aulas e manutenção.
**Pronto:** fato com fonte da UG2, testes passando e cadernos com antes e depois.
**Atenção:** na E012 muda a resposta. Com LED de 24 W, a marcha lenta com tudo ligado passa de descarregar 0,9 A para um empate (+0,1 A); com a H4, de 3,0 para 2,1 A.

## P61: a bateria no lugar dela

**Feito (25/12/2026).** Pedido do dono, com foto: a bateria do 3D atravessava o amortecedor traseiro. Agora fica sob o banco do piloto, inclinada, com o borne + na frente. Regulador, relé, ECU, caixa de fusíveis e cânister também mudaram de lugar, e os cabos foram refeitos (`lab/src/pecas/eletrica.ts`, `elet-moto.ts`, `elet-unica.ts`, `injecao.ts`). Um teste confere que a bateria e a caixa não tocam o amortecedor nem a balança com a roda no começo, na altura parada e no fim do curso.
**Fonte:** figuras do chicote da nota de treinamento da FI ABS (versão anterior; p. 28 a 34 impressas), com a escala do entre-eixos. O manual BR da UG2 se contradiz: a p. 34 põe a bateria sob o banco dianteiro, a p. 55 sob o do passageiro; a foto do dono confirma a p. 34.
**Corrigido no mesmo dia, com mais duas fotos do dono:** na primeira versão (z = 0,685 m, 22°) metade da bateria aparecia no vão acima da roda, na vista "O caminho da carga". Nas fotos, abaixo do tubo de baixo do quadro só se vê a mola. Agora x = 0,365 m, z = 0,778 m e 27°; cânister, caixa de fusíveis e ECU também subiram. A altura segue a carenagem do 3D, que é mais alta que a moto; pelas fotos, o limite de baixo é 0,735 m. O teste novo usa a carenagem (`carenagem` em `lab/test/glb.ts`): nada disso pode aparecer por fora, de nenhum dos lados.
**Ordem dos bancos:** garupa primeiro, depois piloto (dono e manual BR, p. 34), no Desmontar e na manutenção.
**Fica aproximado:** as posições são lidas em figura, sem medida na moto. É só verificação, não validação.

## P62: molde das páginas de Peças

Pedido do dono (25/12/2026): `#F5-ELET` é o padrão das outras páginas de Peças. Plano aprovado por ele, na versão completa. **Comando:** "faça a P62" (ou "faça a etapa 1 da P62").
**Ler:** `docs/lotes/p62-molde-pecas.md` inteiro (é o plano: estado atual, desenho, etapas, critérios e riscos); a skill `mecanismo-vivo`; `lab/src/ui/f5unica.ts` e `lab/src/ui/eletrica/`; para o piloto, `lab/src/ui/f5freiot.ts`.
**Fazer:** as etapas 1 a 6, em ordem, com um commit em cada: rede de segurança, mudar de lugar o que já é separado, extrair a página-base, exemplo mínimo e teste, guia, piloto em `#F5-FREIOT/nova`.
**Pronto:** os critérios do plano, com laudo em `docs/lotes/conferencia-p62.md`. A troca da página do freio traseiro espera a escolha do dono.
**Não fazer:** refazer as outras páginas; mudar textos, contas ou peças; pôr no molde o que só um sistema usa.

## P63: o resto das páginas de Peças no molde

Pedido do dono (26/12/2026): migrar todas em sequência, com subagentes, sem perguntar; a nova vira a principal e a antiga fica em `<rota>/legada`. **Comando:** "faça a P63.4" (um módulo).
**Ler:** `docs/lotes/p63-migracao-pecas.md` (plano, tabela de rotas e o que cabe a quem constrói e a quem julga); a regra, as perguntas e o gabarito em `docs/margens.md`.
**Pronto (em cada módulo):** os cinco critérios da regra, com laudo em `docs/lotes/conferencia-p63.<n>.md`.
**Não fazer:** mudar peças, GLB, contas ou fatos; mexer nos arquivos das páginas antigas; dois módulos ao mesmo tempo.

## P64: destino do óleo aliviado

**Feito (01/01/2027):** nenhum manual diz onde o óleo da válvula de alívio acaba. Grafo, ficha, caderno E018, página, aula 5 e glossário dizem isso com o mesmo texto; a página supõe a entrada da bomba. Decidiria: uma foto do corpo da bomba aberto, com os dois furos.

**Ler:** `docs/lotes/conferencia-p63.7.md` ("Decisões antes de construir"). A nota de treinamento (p. 63) mostra a válvula na saída da bomba sem desenhar o destino; o manual de serviço (p. 7-10) só diz que ela é embutida na bomba.
**Fazer:** procurar o destino nos manuais (ordem das fontes) e em anúncios da bomba aberta; alinhar `dados/grafo.json`, o catálogo, o caderno e a página `#F5-OLEO`.
**Pronto:** os quatro dizem a mesma coisa, com a fonte, ou dizem que é suposto.
**Não fazer:** afirmar destino sem fonte.

## P65: filtro em linha e código da bomba

**Feito (01/01/2027):** a bomba da UG2 é a AA201375 (prancha 41, item 6), no grafo e na ficha. O filtro em linha tem um texto só: o plano da UG2 manda trocá-lo a cada 15.000 km, e a prancha 41 desenha sob o tanque um cilindro com engates, sem número; o desenho em 3D ficou na P103.

**Ler:** `docs/lotes/conferencia-p63.8.md` ("Decisões antes de construir"), manual da UG2 (PDF p. 49) e catálogo da UG2, seções 18 e 41.
**Fazer:** achar onde fica o filtro de gasolina em linha (ou registrar que as fontes não mostram); trocar o código `JL171856` do `grafo.json` pelo `AA201375` se o catálogo confirmar.
**Pronto:** grafo, catálogo e `#F5-INJ` concordam.
**Não fazer:** desenhar o filtro em lugar inventado.

## P66: redução primária

**Feito (01/01/2027):** `trans.primaria` é 72/22, dos dentes (manual de serviço, PDF p. 18). As saídas mudam até 0,03 % e nenhum veredito muda.

**Fazer:** acertar o fato para 72/22 (ou dizer por que o publicado difere), regenerar os casos se o modelo usar o fato e rodar Python e TypeScript.
**Pronto:** fato e dentes concordam dentro do arredondamento publicado.

## P67: ventoinha com a moto parada

**Feito (01/01/2027):** no passo da ventoinha a moto chega, o sinal fecha e ela para; só então o líquido esquenta e a ventoinha liga. Três de três juízes sem contexto entendem. Só verificação. Os detalhes que eles criticaram ficaram na P105.

**Ler:** `docs/lotes/conferencia-p63.6.md` (resultado das duas rodadas).
**Fazer:** no passo da ventoinha de `#F5-ARREF`, tornar "moto parada" visível no desenho, sem texto que responda; julgar de novo com três juízes sem contexto.
**Pronto:** três de três respondem que ela liga com o líquido quente e a moto parada ou lenta.
**Não fazer:** mexer nas outras perguntas.

## P68: a casca da moto como a UG2 do dono

**Status:** feito (27/12/2026). Laudo em `docs/lotes/conferencia-p68.md`.

Pedido do dono (27/12/2026). A casca de terceiros (`ns200-casca.glb`) é da Pulsar NS200 antiga: farol e máscara, garfo convencional, discos ondulados, painel de ponteiro, para-lamas, escape, lanterna e largura do guidão diferem da UG2.
**Ler:** a regra em `docs/margens.md` ("P68") e `CREDITOS.md`.
**Fazer:** (1) baixar as fotos do site da Bajaj (giro de 14, quatro cores, galeria) com origem; (2) achar a câmera de cada foto, separar as malhas e corrigir entre-eixos, pneus e guidão; (3) encaixar discos, pinças, amortecedor e balança já modelados; (4) refazer garfo invertido, para-lama, farol e máscara, painel e guidão; (5) refazer escape, tampas do radiador, protetor inferior, lanterna, suporte de placa e para-lama traseiro; (6) em `#MOTO`: "só a moto" com casca sólida, quatro cores (Cocktail Wine Red como padrão), botões de vista e comparação com a foto no mesmo ângulo; (7) conferir, julgar e publicar, também a versão translúcida.
**Pronto:** os critérios da regra, com laudo em `docs/lotes/conferencia-p68.md`.
**Não fazer:** tirar o protetor de motor (a moto do dono tem, e a foto de frente da Bajaj mostra); copiar o suporte de baú e a extensão do para-lama do dono; pôr logos, nomes ou o "200"; apagar a casca antiga (três fatos do monoshock vêm dela); chamar a forma de medida.

## P69: acabamento da casca UG2 e peças do raio X

**Ler:** `docs/lotes/conferencia-p68.md`, a regra da P69 em `docs/margens.md` e os scripts `ref/blender/casca_ug2.py` e `casca_ug2_pecas.py`.
**Pedidos do dono (27/12/2026):** (a) farol refeito como peça única (JL401029, prancha 46); (b) tampa do tanque; (c) setas traseiras com a lente para fora; (d) tampa lateral abaixo do banco fechada dos dois lados, com a tela em cavidade; (e) escapamento visível quando se gira a moto por baixo; (f) esticador da corrente em disco com ranhuras (JL122001 e JL122009, prancha 26); (g) conjunto do amortecedor pela foto do dono; (h) tela cheia em `#MOTO`, nas duas visões. Quando faltar referência, procurar no catálogo e em marketplaces.
**Fazer também:** borda da aba do tanque, bico do para-lama dianteiro, lâmina solta acima do pisca, cilindro claro atrás do painel, sulcos do pneu, lanterna; em "Peças por dentro", refazer em L1 o silencioso, o farol e o painel.
**Pronto:** os critérios da regra, com laudo em `docs/lotes/conferencia-p69.md`.
**Não fazer:** ajustar a forma olhando para as quatro fotos separadas; pôr logos ou o "200"; chamar a forma de medida; publicar as fotos de `capturas/`.
**Estado:** feita em 27/12/2026, sem cumprir a nota de forma da regra (3,50, pedia acima de 3,5).

## P70: casca UG2, o que ainda é a malha da artista

**Ler:** `docs/lotes/conferencia-p69.md` ("O que os juízes ainda apontam") e `ref/blender/casca_ug2_detalhe.py`.
**Fazer:** refazer como peça nova, pelas dez fotos de modelagem e pelos anúncios: a viga do quadro com o cotovelo, as tampas do motor e o contorno do radiador, a quilha numa lâmina contínua, a aba do tanque com quina viva, a corrente com placas em oito e os espelhos. Comparar em zoom com a foto antes e depois.
**Pronto:** a regra da P69 (`docs/margens.md`), incluída a nota de forma acima de 3,5, com três juízes novos numa rodada só marcada antes.
**Não fazer:** repetir juízes sem mudar a forma; ajustar olhando para as quatro fotos separadas; pôr logos ou o "200".
**Estado:** feita em 28/12/2026, sem cumprir a nota de forma (3,50) nem os itens "tampas do motor" e "espelhos". Os dois foram corrigidos depois, sem novo julgamento.

## P71: casca UG2, tanque, máscara, radiador, banco e rabeta

**Ler:** `docs/lotes/conferencia-p70.md` ("O que os juízes ainda apontam") e os três scripts `ref/blender/casca_ug2_*.py`.
**Referências:** comece com `/referencias P71`. Capa do tanque e abas vermelhas já estão nas fichas `u54.1b`, `u54.2b` e `u54.3b`; na ChapaMotoParts há também acabamentos do farol, do painel e do radiador, carenagens do farol, bolha, bancos, alças, rabeta e lanterna.
**Fazer:** refazer o tanque e a aba como peça nova (a casca da artista ainda está por baixo), a máscara mais estreita com os recortes do farol, o contorno do radiador e os vãos em volta do motor, o banco separado das laterais e a rabeta mais fina.
**Pronto:** a regra da P70, com três juízes novos numa rodada só; os itens incluem as tampas do motor e os espelhos, que ficaram corrigidos sem julgamento.
**Não fazer:** repetir juízes sem mudar a forma; ajustar olhando para as quatro fotos separadas; pôr logos ou o "200".
**Estado:** feita em 28/12/2026 e reprovada; o site ficou com a casca da P70.

## P72: casca UG2, corrigir o que reprovou na P71

**Ler:** `docs/lotes/conferencia-p71.md` ("O que falta") e `ref/blender/casca_ug2_corpo.py`. Os scripts atuais geram a casca da P71, que não está no site.
**Fazer:** os seis pontos do laudo: lanternas na ponta da rabeta, subindo pela lateral; aba em lâmina longa com vinco e almofada larga atrás do tanque; grade com aletas largas e radiador escondido pela capa; vão da caixa da bateria fechado; costas do espelho sem peças atravessadas; bordas serrilhadas.
**Pronto:** regra própria em `docs/margens.md`, escrita antes de mexer, com três juízes novos numa rodada só, contra a casca publicada (P70). `elet-unica.test.ts` passa com a casca nova.
**Não fazer:** afrouxar a regra da P71 para publicar a casca reprovada; ajustar olhando para as quatro fotos separadas; pôr logos ou o "200".

**Feito (28/12/2026):** seis pontos corrigidos e casca nova no site; o item dos espelhos reprovou. Laudo: `docs/lotes/conferencia-p72.md`.

## P76: casca UG2, banco, aba, vincos do para-lama e ombros

**Ler:** `docs/lotes/conferencia-p75.md` ("O que os juízes ainda apontam" e "Ressalvas") e `docs/lotes/regua-juizes.md`.
**Fazer:** banco com o topo plano e a quina da tentativa da P75 **e** a frente abaulada e a borda ondulada da P74; parte de cima da aba larga e cheia, com fenda fina e vincos longos embaixo; pico e vincos no dorso do para-lama; ombros da máscara com quinas e degrau, e a reentrância na borda de baixo da aba da bolha.
**Pronto:** regra própria em `docs/margens.md`, escrita antes, contra a casca da P75, com a mesma régua e o mesmo texto, juízes novos numa rodada só; arquivo em até 9,0 MB (está em 8,94).
**Não fazer:** ajustar olhando para as quatro fotos separadas; pôr logos ou o "200"; comparar notas de rodadas diferentes.

## P75: casca UG2, o que ficou da P74

**Ler:** `docs/lotes/conferencia-p74.md` ("O que os juízes ainda apontam" e "Ressalvas") e as funções que ele cita.
**Fazer, primeiro a régua:** imagens do modelo no mesmo ângulo da foto (câmera do giro e, para a peça solta, câmera achada pelos furos e cantos), nota de 1 a 5 no lugar do sim ou não, e a mesma instrução, guardada no laudo. **Depois as peças:** braço de trás do para-lama largo e em diagonal; bolha de lados retos com degrau; ombros facetados; bojo com vinco e fenda fina na aba; cava larga e quina do topo no banco.
**Pronto:** regra própria em `docs/margens.md`, escrita antes, contra a casca da P74, com juízes novos numa rodada só; arquivo em até 9,0 MB.
**Não fazer:** ajustar olhando para as quatro fotos separadas; pôr logos ou o "200"; comparar a nota nova com os sins da P72 à P74.

## P74: casca UG2, para-lama e acabamento

**Ler:** `docs/lotes/conferencia-p73.md` ("O que os juízes ainda apontam"), `paralama`, `farol` e `cobertura` em `ref/blender/casca_ug2_detalhe.py`, `ABA`, `CHIFRE` e `GARUPA` em `casca_ug2_corpo.py`, e as fotos `52JL2584`, `JL181704`, `JL184000`, `52JL2620`, `52JL2621` e `JL191004` do catálogo.
**Fazer:** perna do para-lama larga, inclinada para trás e de ponta cortada; braço de trás recortado, com orelha e furo; ponta da frente mais redonda; queixo da máscara maior, com os rasgos; bolha que fecha em V aberto; entrada de ar mais estreita e chapa da aba com bojo e vinco; frente do banco mais baixa, com a cava funda.
**Pronto:** regra própria em `docs/margens.md`, escrita antes, com três juízes novos numa rodada só, contra a casca da P73; arquivo em até 9,0 MB.
**Não fazer:** ajustar olhando para as quatro fotos separadas; pôr logos ou o "200"; imagens de julgamento fora da pasta do projeto.

## P73: casca UG2, espelho e acabamento

**Ler:** `docs/lotes/conferencia-p72.md` ("O que falta"), `ref/blender/casca_ug2_pecas.py` (`guidao`) e as fotos `JL231601` do catálogo.
**Feito (P73.1, 28/12/2026):** braço das costas do espelho. Se voltar a ele: ponta do braço mais romba, sulco mais fino e comprido, cantos da carcaça mais marcados e luva cônica.
**Fazer:** perna do para-lama em chapa facetada e o ressalto do alto; banco do garupa mais fino e inclinado; aba do tanque mais alta; máscara com facetas; arquivo da casca de volta a perto de 9 MB sem perder forma visível.
**Pronto:** regra própria em `docs/margens.md`, escrita antes, com três juízes novos numa rodada só, contra a casca publicada (P73.1).
**Não fazer:** ajustar olhando para as quatro fotos separadas; pôr logos ou o "200"; imagens de julgamento fora da pasta do projeto (os avaliadores não conseguem ler).

## P77: tensor da corrente do comando por dentro

**Ler:** ficha `p05.9` em `dados/catalogo/motor.json`; manual de serviço, p. 5-13 e 5-14; "Cam Chain Tensioner" na nota de treinamento da FI ABS; `ref/blender/valv_ug2.py` (tensor); `lab/src/ui/valvulas/`; skills `referencias` e `mecanismo-vivo`.
**Fazer:** procurar foto da peça real pelo código JC101034; modelar o que há dentro (haste, rosca, mola e fuso), em sólidos fechados; mostrar em `#F5-TREM/valvulas` o tensor em corte e separado, com o movimento da haste ligado ao giro do parafuso; corrigir o texto da página, que fala numa "trava" sem dizer qual. Os manuais mandam girar o parafuso no sentido horário para recolher e travar a haste: conferir se o mecanismo é de rosca antes de desenhar.
**Pronto:** regra própria em `docs/margens.md`, escrita antes de modelar; forma com média de 3,5 ou mais, por três juízes às cegas; nenhuma peça atravessa outra, montada, em movimento e separada; medidas sem fonte marcadas como supostas na tela; página sem erro no computador e em 390 px.
**Não fazer:** inventar cota interna sem rotular como suposição; dizer "validado"; mudar a forma das outras peças do comando.
**Feito (31/12/2026):** laudo em `docs/lotes/conferencia-p77.md`. Contas em `lab/src/pecas/tensor-vivo.ts`, forma em `ref/blender/valv_ug2.py`, teste em `lab/test/tensor3d.test.ts`.

## P79: tensor, o que os juízes ainda apontam

**Feito (01/01/2027):** garras de 2,7 mm, anel de trava na canaleta, fundo com anel plano largo, lente que mostra por que a haste não gira e seta de giro em arco (`valv_ug2.py`, `tensor-vivo.ts`, `valvulas/cena.ts`). Haste que não gira, 3 de 3; forma 3,61 contra 3,33 da P77. **Não passou:** na vista da boca, garras e anel não convenceram os juízes, e dois de três preferiram ali a forma da P77 (P109). Só verificação; laudo `docs/lotes/conferencia-p79.md`.

**Ler:** `docs/lotes/conferencia-p77.md` ("O que os juízes ainda apontam"); `tensor()` em `ref/blender/valv_ug2.py`; as seis fotos do JC101034.
**Fazer:** garras da boca do corpo grossas, com o anel de trava embutido; funil do fundo mais estreito, com o anel plano largo; mostrar no corte por que a haste não gira; seta de giro que pareça curva.
**Pronto:** regra própria em `docs/margens.md`, escrita antes, com três juízes novos numa rodada só, na mesma luz e contra a forma da P77; `tensor3d.test.ts` e `tensor-ficha.test.ts` passam. A ficha muda junto, porque usa as mesmas malhas.
**Não fazer:** inventar cota interna sem rotular; mexer nas outras peças do comando.

## P80: catálogo, peças em volta do tensor

**Ler:** a P78; `lab/src/ui/valvulas/solta.ts`; pranchas 5 (carburada) e 4 (UG2).
**Fazer:** mostrar nas fichas `p05.*` e nas correspondentes `u4.*` as malhas de `valv-comando.glb`; dar modelo simples às que não têm; tirar "(conjunto)" do nome do tensor e dizer o que vem e o que não vem com ele.
**Pronto:** cada peça das duas pranchas mostra o 3D ou diz por que não; os testes conferem que as malhas existem e que o simples e o detalhado têm quase o mesmo tamanho; páginas sem erro.
**Não fazer:** modelar peça nova em Blender; dizer "medido".

## P81: catálogo, modelos 3D já disponíveis nos outros sistemas

**Ler:** a P78 e a P80 (`partes`, `mesmaDe` e `porDentro` em `modelo3d`, `docs/contratos.md`); `lab/src/ui/valvulas/solta.ts`; o `pecas.ts` ou `apoio.ts` de cada sistema, que diz a ficha de cada malha e onde ela fica.
**Situação em 31/12/2026:** há malhas detalhadas de quase todos os sistemas em `lab/public/pecas/detalhado/`, mas fora do comando só três fichas as mostram (`p36.6`, `u17.5` e `u17.9`).
**Fazer, um sistema por vez:**
1. Válvulas e motor: `valv-valvulas.glb` e `valv-motor.glb` (balancins, válvulas, molas, retentores, pistão, biela, virabrequim), e a `roda_virabrequim` de `valv-comando.glb` (`p07.8`).
2. Câmbio: `cambio-*.glb`. 3. Freios: `freio-d-*.glb` e `freio-t-*.glb`. 4. Suspensão traseira: `susp-t-*.glb`.
5. Arrefecimento: `arref-*.glb`, com o parafuso KAEQ0620 (`p13.14`), que na UG2 também prende o tensor. 6. Óleo: `oleo-*.glb`. 7. Injeção: `inj-*.glb`. 8. Elétrica e partida: `elet-*.glb` e `partida-*.glb`.
Generalizar `pecasSoltas` para receber o arquivo, o lugar e as cores de cada sistema. Peça sem modelo simples ganha um em L1. A mesma peça com outra ficha na UG2 usa `mesmaDe`.
**Pronto:** para cada sistema, uma lista de malha → ficha; toda ficha com malha própria a mostra, com link para a página do sistema; malha sem ficha fica anotada; testes e páginas sem erro.
**Não fazer:** modelar forma nova; mostrar em ficha malha que é só contexto (carcaça cortada, óleo, gás, setas); trocar o nível (L1, A) por causa disto.

## P82: câmbio, pinhão da corrente com o passo certo

**Feito (01/01/2027):** o pinhão da página do câmbio ganhou o passo da corrente 520: 71,3 mm no meio dos roletes, antes 57,1 (`ref/blender/cambio_ug2.py`, `cambio-saida.glb`), com teste na malha. O diâmetro do rolete (10,16 mm, ISO 606) não tem documento no projeto; largura, cubo e parafusos são supostos. **Sem conferir:** a folga com a tampa do pinhão. A troca na moto inteira fica na P107. Só verificação.

**Ler:** `ref/blender/cambio_ug2.py` (`roda_corrente(14, 12.7, …)`); `lab/src/pecas/cambio-viva.ts`; a ficha `trans.pinhao`.
**Situação:** na P81 a ficha do pinhão mostrou a diferença: a malha tem 65 mm de diâmetro, contra 71,3 mm de diâmetro primitivo de um pinhão 520 de 14 dentes. A ficha avisa.
**Fazer:** refazer só o pinhão com o passo de 15,875 mm e conferir placa, parafusos, colar e a cena do câmbio, que pode ter sido enquadrada para o menor.
**Pronto:** diâmetro primitivo de 71,3 mm na malha; página do câmbio sem atravessar nada; a nota da ficha sai.
**Não fazer:** mudar a distância entre os eixos do câmbio.

## P85: peças que ficaram sem 3D na P84

**Ler:** a seção da P84 em `docs/lotes/malhas-fichas-p81.md`; pranchas 3, 4, 34 e 35 da UG2 e 10, 36 e 37 da carburada.
**Situação:** as fichas mostravam a malha de outra peça. A página das válvulas ainda desenha a placa da carburada, presa por um parafuso M5; a da UG2 é curva e tem dois M6.
**Fazer:** modelar, por script, a placa `u3.7` com os parafusos `u3.8`, a placa-guia `u4.3`, o espaçador curto `p36.21`, os contrapinos (`p37.16`, `u35.16`, `p10.6`) e a presilha `p37.19`. Procurar foto antes; sem foto, a prancha dá a forma e a escala é suposta.
**Pronto:** cada ficha mostra a sua peça; a página das válvulas usa a placa da UG2; juízes às cegas para a placa e a guia.
**Não fazer:** mudar os eixos dos balancins ou a corrente.

**Feito (31/12/2026):** laudo em `docs/lotes/conferencia-p85.md`. As oito fichas mostram a sua peça. A placa e os dois M6 da UG2 entraram na página das válvulas; o espaçador II, na suspensão traseira; o contrapino montado, no freio traseiro. As peças que só a ficha mostra estão em `valv-avulsas.glb` e `freio-t-avulsas.glb`. A placa (3,2) e a guia (3,0) ficaram abaixo da meta de 3,5 dos juízes.

## P86: rodas de liga leve pelas fotos

**Ler:** o ramo final de `ref/blender/susp_t_ug2.py` (malha `aro`); `lab/src/pecas/freio-d.ts` (roda dianteira em formas simples); fichas `roda.t`, `roda.d`, `p32.3` e `u30.4`; pranchas 30 e 34 da UG2 e 32 da carburada.
**Referências (já nas fichas `roda.t`, `u30.4` e `roda.d`):**
- Traseira, principal: as quatro fotos `JR131246-roda-traseira-ml-*` (anúncio indicado pelo dono, roda nova em fundo branco: três quartos dos dois lados, perfil e frente). Falta a quinta foto do anúncio, as costas de frente; a `chapa-4` cobre.
- Traseira usada: `JR131246-roda-traseira-chapa-*`; boa para comparar a silhueta, porque é outra roda e outra câmera.
- Dianteira: `JR131040-roda-dianteira-chapa-*`.
- As duas em desenho: prancha 30 da UG2 e `99rpm-wheel-rim.jpg`. A forma é a mesma nas fotos e na prancha.

**Situação (31/12/2026, pedido do dono):** o modelo não parece com a peça.

| Parte | Nas fotos | No modelo da traseira |
|---|---|---|
| Raios | cinco em Y: dois braços saem juntos do cubo, com um rebaixo entre eles, abrem e dobram de novo perto do aro; dez pontas; face com uma aresta ao longo | dez hastes retas, aos pares, do cubo ao aro |
| Cubo | tambor largo, com janelas retangulares de canto redondo no lado. Do lado do disco: seis apoios usinados, seis furos redondos na face e um anel central com três furos (roda fônica). Do lado da coroa: aberto, com seis nervuras até o alojamento do rolamento | cilindro fino e liso, com uma flange |
| Aro | abas, degraus e canal fundo no meio; furo da válvula | faixa quase lisa, com marcas soltas |
| Encontro do raio com o aro | pé que alarga e se funde | ponta que atravessa a faixa |

A dianteira não tem modelo detalhado: a página do freio dianteiro desenha um toro e dez caixas retas. O cubo dela é menor, com cinco janelas na face.
**Fazer:**
1. Inventário por um juiz sem contexto: raios, dobras, janelas, apoios e perfil do aro.
2. Script no Blender para as duas rodas, com o raio em Y feito uma vez e repetido cinco. Tamanhos: 2,5 × 17 e 3,5 × 17, da prancha 32 da carburada; conferir se a UG2 mantém. O resto pela escala do aro nas fotos.
3. Pôr a traseira no lugar da atual (suspensão traseira e trem de força) e a dianteira na página do freio dianteiro e nas fichas `roda.d` e `p32.3`; separar cubo e aro só se a peça real for separada (nas fotos é uma só).
4. Comparar com as rodas da casca da moto inteira, que são do modelo do artista, e dizer se precisam de pendência própria.

**Pronto:** silhueta de frente das duas rodas comparada com foto que não serviu para modelar (`ref/blender/comparar_foto.py`); 3 juízes às cegas, média ≥ 3,5 ou o motivo na ficha; nada atravessa disco, balança, garfo nem corrente; páginas da suspensão, do freio dianteiro e do trem de força sem ficar lentas.
**Não fazer:** extrudar contorno de foto; mudar pneu, raio de rolagem, massa ou inércia; desenhar a etiqueta e as letras.

**Feito (31/12/2026), um agente por roda sobre a base comum `ref/blender/rodas_base.py`:** traseira em `roda_t_ug2.py` (`susp-t-roda.glb`: suspensão traseira, trem de força e fichas `roda.t`, `u30.4`, `p32.5`); dianteira em `roda_d_ug2.py` (`roda-d.glb`: página do freio dianteiro e fichas `roda.d`, `p32.1`, `p32.2`, `p32.3`). Inventários por juízes sem contexto em `docs/lotes/p86-inventario-*.md`.
- **Silhueta com a câmera da foto** (perspectiva ajustada, giro fixado pela válvula): traseira 0,962 na `chapa-4`, que ficou fora do acerto dos braços, e 0,92 a 0,94 nas outras três; dianteira 0,953 a 0,965, mas as três fotos dela serviram ao inventário. O `comparar_foto.py`, que só tem vista reta, dava 0,55 a 0,62: a roda se repete a cada 72 graus e o giro dele caiu no par errado (visto pelo dono). A conta nova está em `ref/blender/comparar_perspectiva.py`. Com a câmera certa apareceu um erro real: o Y da traseira estava cerca de 5 mm estreito, e foi corrigido.
- **Juízes às cegas**, três, ordem trocada: traseira 4,1 (a antiga, 1,6); dianteira 4,1 (as formas simples, 1,1). Os três viram o lado aberto do cubo traseiro como tampado; a malha está inteira, e era a imagem sem sombra. Com sombra, um quarto juiz deu 4 ao cubo e aos raios e não viu defeito.
- **Suposto:** interior dos cubos, fundo das canaletas dos braços, espessuras de parede, sulcos do pneu. Só verificação, nada medido. Diferente da foto: sem letras em relevo; pés dos braços no aro mais secos que na peça.
- **Moto inteira:** as rodas da casca já têm os cinco Y dobrados; não precisam de pendência.

## P87: peças em volta das rodas novas

**Ler:** a P86; pranchas 31 e 34 da UG2; `lab/src/pecas/freio-d.ts` (`abs.fonica_d`, `abs.sensor_d`); `lab/src/pecas/freio-t.ts` e `ref/blender/freio_t_ug2.py` (disco); docstring de `roda_d_ug2.py`.
**Situação:** com a forma certa do cubo, apareceram posições supostas que não batem.
1. Dianteira: a roda fônica (raio 51 a 65, y de -46,5 a -49,5) atravessa as lombadas do cubo em cerca de um terço da volta, e o sensor fica dentro do volume dele. O raio da fônica é suposição nos fatos.
2. Traseira: as fotos põem os apoios do disco perto de y = -61 e raio 61; o disco da página do freio traseiro está em y = -85, com parafusos em raio 66. Sobram cerca de 22 mm. Só se vê se as duas malhas forem postas juntas.
3. Rolamentos: a UG2 lista KPBC6202 na dianteira (15 × 35 × 11) e KPBC6302 na traseira (15 × 42 × 13). Os diâmetros de fora batem com os alojamentos lidos nas fotos (35 a 36 e 42), mas o furo é de 15 mm, e os eixos do modelo têm 17.
**Fazer:** achar foto do disco com a roda fônica montados (skill `referencias`) e a posição do disco traseiro na balança; corrigir os fatos com fonte; mover fônica, sensor e disco traseiro (com a pinça) para o lugar que as fotos mostram; conferir o diâmetro dos eixos e pôr os rolamentos 6202 e 6302 com o tamanho de norma; ligar as fichas `u31.3` e `u34.16`.
**Pronto:** nada atravessa o cubo com a roda girando, na dianteira e na traseira; o disco traseiro encosta nos apoios; testes de colisão cobrindo os dois casos.
**Não fazer:** mudar o raio efetivo dos freios ou outro fato dos modelos físicos só para o desenho encaixar.

**Feito (31/12/2026):** rodas fônicas, sensores e disco traseiro refeitos pelas fotos e postos no lugar (gerador comum `ref/blender/abs_ug2.py`); disco e pinça traseiros 22 mm para dentro, encostados no cubo; eixos de 15 mm; 6202 e 6302 de norma nas duas rodas e nas fichas `u31.3` e `u34.16`. A página do freio traseiro ganhou a roda detalhada, e a moto inteira foi refeita. Colisão com a roda girando em `lab/test/roda-vizinhas.test.ts`. Raio efetivo dos freios e modelos físicos não mudaram.
**Ficou:** sensor (2,75) e parafusos (3,25) abaixo da meta de 3,5 dos juízes; vão dos espaçadores traseiros suposto; retentor traseiro sem desenho. Só verificação; laudo `docs/lotes/conferencia-p87.md`.

## P88: imagens de referência em tela cheia

**Pedido do dono (31/12/2026):** ao clicar numa imagem de referência, abrir ali mesmo um visualizador em tela cheia, com nome, descrição, avançar, voltar e uma grade com todas.
**Feito:** `lab/src/ui/galeria.ts`, ligado num ponto só (`main.ts`): toda imagem dentro de `<figure>` entra sozinha, junto com as do mesmo quadro (fichas do catálogo e páginas dos sistemas, inclusive as versões anteriores). Na página de prancha, passa por todas as pranchas do catálogo, com link para cada uma. Também amplia, vai à tela cheia do aparelho, aceita teclado e dedo, e o botão de voltar do celular fecha as imagens. Ctrl+clique e botão do meio continuam do navegador. A rodinha do mouse aproxima e afasta no ponto do cursor (também + e −). Conferência: `tests/galeria.mjs`.
**Fora:** a foto de comparar na moto inteira (`.moto-foto`), que faz parte da cena.

## P89: unidade do ABS em 3D detalhado

**Feito (31/12/2026):** unidade JR131984, suporte, guia das mangueiras, coxins e parafusos em 3D detalhado (`ref/blender/abs_unidade_ug2.py`, `abs-unidade.glb`) nas páginas dos dois freios, na ficha e em `#MOTO`, com cada mangueira na ligação dela (ordem pela nota de treinamento da FI USD, p. 126 e 127, e pela prancha 37). 18 fotos registradas. Juízes às cegas: 3,83 (unidade 4,00; suporte 3,67), com as mesmas fotos que serviram para modelar. Só verificação; laudo `docs/lotes/conferencia-p89.md`.
**Suposto:** `abs.x` foi a 0,89 m (suposição: o desenho da nota dá uns 0,94, mas ali o suporte bate no radiador do 3D); `abs.altura` a 0,706 m (lida no desenho, confiança baixa); o caminho das mangueiras. A escala vem da cabeça do parafuso banjo (14 mm), com erro possível de uns 6 %.
**Sem conferir:** a folga com o quadro, que não existe como peça própria, e a das mangueiras com a casca. Os dois parafusos da unidade (`u3.8`) não aparecem em `#MOTO`.

**Pedido do dono (31/12/2026):** a unidade do ABS (JR131984) é a peça do sistema que ficou sem 3D detalhado. Pedido repetido no mesmo dia, junto com a caixa do filtro de ar (P97).
**Ler:** prancha 37 da UG2 (`lab/public/catalogo/fotos/ug2-37.jpg`); ficha `abs.unidade`; a P87; `lab/src/pecas/freio-d.ts` (`abs.unidade`, `r.abs` e as pontas das mangueiras) e `freio-t.ts`; `ref/blender/freio_d_ug2.py` e `abs_ug2.py`; skill `mecanismo-vivo`.
**Situação:** nas páginas dos dois freios, na moto inteira e na ficha, a unidade é uma caixa roxa de 90 × 75 × 65 mm com um cilindro embaixo. Tamanho e forma são supostos, e o cilindro não aparece nas fotos nem na prancha. A ficha só tem foto da unidade antiga, de um canal (JL131929).

**Referências achadas (ChapaMotoParts, usadas, abrem com `ref/catalogo/chapamoto.py --fotos`; ainda não registradas na ficha):**

| Peça | Anúncio | Fotos que servem |
|---|---|---|
| Unidade | `00531606`, `/central-abs-dominar-ns-200-2025-2026-original` | 1 a 4 (a 1 tem a moto ao lado; a 4 é o conector de perto) |
| Unidade, mais ângulos | `00515363`, `/central-abs-dominar-d200-2023-2025-original` | 1 a 6 |
| Suporte (JF113852) | `00531679`, `/suporte-central-abs-dominar-ns-200-2025-2026-original` | 1 a 3 |
| Mangueiras | `00531626`, `/kit-cano-mangueiras-do-abs-dominar-ns-200-2025-2026-original` | 1 a 3 |

**O que as fotos mostram, à primeira vista (confirmar no inventário):** bloco de alumínio usinado, com rebaixos ao longo; numa face, duas tampas redondas grandes e furos pequenos nos cantos; quatro ligações com parafuso oco (banjo), com marca azul em algumas; tampa preta de plástico, chanfrada, com presilhas; conector preto de duas fileiras de pinos, que passa da ponta do bloco.
**Fazer:**
1. Registrar as fotos nas fichas `abs.unidade` e na do suporte (skill `referencias`), e procurar cota ou peso publicados. Sem cota, tirar a escala do parafuso banjo ou de outra peça de tamanho conhecido na mesma foto.
2. Inventário por um juiz sem contexto: bloco, tampa, conector, furos e ligações.
3. Script no Blender com bloco, tampa, conector e os quatro parafusos banjo em malhas separadas; suporte, guia das mangueiras (JF131975), coxins e parafusos da prancha 37.
4. Pôr no lugar da caixa nas páginas dos dois freios e na moto inteira. A prancha põe a unidade sobre o suporte, com as ligações para cima; ligar cada mangueira à sua entrada ou saída (manete, pinça dianteira, pedal, pinça traseira). Se nenhuma fonte disser qual é qual, escolher uma ordem e rotular como suposição.
5. Conferir as fichas dos itens 4 a 13 da prancha 37 e ligar o 3D às que existirem.

**Pronto:** nada atravessa quadro, tanque nem mangueiras; cada mangueira termina na sua ligação; 2 a 3 juízes às cegas, com média ≥ 3,5 ou o motivo na ficha; a ficha abre com a peça nova; as páginas dos freios seguem leves e sem erro de console.
**Não fazer:** desenhar o miolo (válvulas, bomba, motor) como se fosse visto, porque nenhuma foto o mostra: se entrar numa vista por dentro, só como esquema, rotulado; extrudar contorno de foto; mudar a conta do ABS (E007) ou a posição `abs.x` e `abs.altura` sem fonte; usar a unidade de um canal como modelo.

## P90: ver de perto na moto inteira em 3D

**Feito (31/12/2026):** dois cliques ou dois toques levam a câmera à peça e o giro passa a ser em volta dela; rodinha e pinça aproximam no cursor; seis botões "Ver de perto"; "Ver a moto inteira" desfaz (`lab/src/ui/moto.ts`). O que tapa o foco vira vulto, por pedaço solto e não por corte, com botão para desligar (`lab/src/ui/moto-pedacos.ts`). Tocar no disco ou no cubo prende o foco no eixo da roda. Rodas da P86 na casca, com os discos e as rodas fônicas da P87, os raios na posição da foto de lado (`rodas()` em `casca_ug2.py`): arquivo de 9,2 para 9,5 MB. Conferido por `tests/moto-cheia.mjs`: só com os dois cliques, o disco traseiro ocupa 57 % da altura e o dianteiro 74 %, com desvio zero ao girar.
**Fica dito:** só verificação. Nas quatro fotos separadas, com as câmeras paradas, a silhueta média foi de 0,919 para 0,917: a roda da foto está em outra posição de giro em cada lado, e o aro antigo fechava mais o vão. Rodas aliviadas (cerca de um terço dos triângulos); a unidade inteira está nas fichas. Em "Peças por dentro", as rodas ainda são as formas simples (P91, lote 2).

**Pedido do dono (31/12/2026):** ao conferir o disco traseiro em `#MOTO`, teve dificuldade, porque a câmera aponta para o centro da moto.
**Ler:** `lab/src/ui/moto.ts` (câmera, `VISTAS`, `irPara`, `voar`, plano de perto em `quadro`); `lab/src/ui/sistema/pagina.ts` (zoom no cursor e dois cliques, que já funcionam lá); `ref/blender/casca_ug2.py` e a P86, para as rodas.
**Situação:** a câmera gira e aproxima sempre em torno do centro da moto. Arrastar com o botão direito desloca a moto, mas a página não avisa. Em `#MOTO/<peça>` a câmera já começa perto, porém com a moto transparente e a peça em forma simples.
**Fazer, nesta ordem (cada parte serve sozinha):**
1. **Foco.** Rodinha e pinça aproximam no cursor; dois cliques (toque duplo no celular) levam a câmera até o ponto tocado, e girar passa a ser em volta dele; botão "Ver a moto inteira" desfaz. Vale nos dois modos. Dizer isso numa linha curta na tela. Pôr junto as rodas da P86 no lugar das do modelo do artista (lote 1 da P91, se ainda não tiver sido feito), senão o zoom mostra a parte antiga; se pesar demais no arquivo, dizer quanto e deixar como pendência.
2. **Botões "Ver de perto".** Segunda fileira, abaixo das vistas: roda dianteira, roda traseira, motor, painel e guidão, suspensão, escapamento. Cada um com centro, ângulo e distância escolhidos olhando a tela.
3. **Esconder o que tapa.** Com um ponto em foco, o que fica entre ele e a câmera fica transparente, com botão para ligar e desligar. A casca vem agrupada por acabamento, não por peça: usar os pedaços soltos, como a página já faz para tirar pedaços da moto, ou um corte perto da câmera; escolher o que ficar mais claro na tela.

**Pronto:** o disco traseiro ocupa mais da metade da altura do quadro com dois cliques e pouca rodinha, e continua no meio ao girar uma volta; o mesmo na roda dianteira, no motor e no painel; as vistas prontas e "Comparar com a foto" voltam ao enquadramento de hoje; de perto, nada some cortado pela câmera nem pisca nas faixas da pintura; funciona no celular, na tela cheia e pelo teclado (os botões); `tests/moto-cheia.mjs` cobre foco e volta; console sem erros.
**Não fazer:** lupa, que só amplia a imagem; câmera livre, em que é fácil se perder; mudar as câmeras da comparação com as fotos.

## P91: moto inteira em 3D só com peças da UG2

**Lotes 3 a 6 feitos (01/01/2027):** traseira, chapa sob o tanque, suportes, pedaleiras, câmbio e cilindro mestre de trás refeitos como na UG2; `mapa_antigas.py` imprime "ANTIGOS 0" (eram 168 pedaços). Passam 5 de 9 peças; para-lama de trás, capa da corrente, suporte do garupa e cilindro mestre de trás ficam em 3,0 (P136). A silhueta média das 14 fotos sobe de 0,9168 para 0,9177; a das 4 guardadas cai 0,0005. Só verificação; laudo em `docs/lotes/conferencia-p91.md`. Falta o lote 7 (peças por dentro sem malha).

**Pedido do dono (31/12/2026):** trocar todas as peças da moto inteira em 3D pela versão UG2.
**Ler:** `lab/src/ui/moto.ts`; `ref/blender/casca_ug2.py` (`INTEIROS`, `fica`, `mecanica`) e os `casca_ug2_*.py`; as P68, P76, P86, P89 e P90; skills `referencias` e `mecanismo-vivo`; `docs/lotes/regua-juizes.md`.
**Situação (levantada em 31/12/2026):** a tela tem duas metades, e cada uma tem o seu problema.

**A. "Só a moto".** Depois da P95 (01/01/2027) são 169 pedaços e 21,3 mil faces. Depois do lote 1 (P90), 189 pedaços com 22,7 mil faces, de 450,6 mil (uns 5 % das faces), ainda vêm do modelo da artista, da Pulsar antiga, esticados para caber nas fotos. Em vermelho em `docs/lotes/p91-mapa-antigas.webp`, refeito por `ref/blender/mapa_antigas.py`:

| O que ainda é antigo | Onde achar a da UG2 |
|---|---|
| Para-lama traseiro interno e o arco de trás, com os suportes | ChapaMotoParts 00531712 e 00515549; o arco, a procurar |
| Tampas laterais | carenagem lateral: 00531748, 00531749, 00515557 e 00515558 |
| Carenagem e chapas entre o tanque e o radiador, dos dois lados; caixa sob o tanque | a identificar na prancha antes de buscar; suportes da carenagem: 00531654 e 00531655 |
| Suportes de pedaleira ("bacalhau"), dianteiros e traseiros | 00531639, 00531640, 00515303, 00515304 e 00515305 |
| Pedaleiras do piloto e pedal de câmbio | 00531632, 00531633, 00515296 e 00515297; pedal, a procurar |
| Chapa sob o banco, cabos atrás da coluna, parafusos e peças pequenas soltas | conferir se existem na UG2; se não, tirar |

Esses pedaços ficaram na P68 porque pareciam iguais nas fotos da moto inteira; nenhum foi comparado com a peça solta. Não quer dizer que todos estejam errados.

**B. "Peças por dentro".** São 196 peças em formas simples (L1), feitas de caixas e cilindros. Para 113 delas já existe malha detalhada, que as páginas dos sistemas usam e esta tela não. As outras 83 não têm malha: entre elas, garfo, guidão e mesas, unidade do ABS (P89), mangueiras, farol, painel, lanterna, caixa do filtro de ar, cavaletes, pedaleiras, coroa e corrente. Além disso, 91 das 196 estão em fichas sem código da UG2: na maior parte falta só ligar à prancha, mas é preciso conferir se a peça é a mesma.

**Fazer, em lotes, cada um publicado sozinho:**
1. **Rodas:** feito na P90 (31/12/2026).
2. **Feito em 01/01/2027:** 132 das 206 peças aparecem com a malha das páginas dos sistemas (eram 12), no lugar em que a página as desenha; as outras 74 não têm malha (lote 7). Seis arquivos aliviados por região (`lab/public/pecas/moto/`), baixados só ao abrir o modo: 4,1 MB, contra 11,7 de antes. Código em `lab/src/pecas/por-dentro.ts` e `lab/src/ui/por-dentro.ts`; `lab/test/moto-por-dentro.test.ts` acusa peça com malha em forma simples. Ao mudar uma malha de origem, refazer com `GERAR=1 npx vitest run test/moto-por-dentro.test.ts`. Só verificação. Restam dois engasgos curtos na carga (até 0,28 s com a máquina cheia). O pedido era: **peças por dentro com malha pronta:** carregar as 113 no lugar das formas simples, pelo mesmo caminho das fichas (`modelo3d.detalhado`), com carga só ao abrir o modo e versão aliviada se pesar. Clique, destaque e explosão continuam.
3. **Por fora, a traseira:** para-lama, arco e suportes.
4. **Por fora, o meio:** carenagem e chapas junto ao tanque. As tampas laterais têm pendência própria (P95); a capa do tanque entrou em 31/12/2026.
5. **Pés:** suportes, pedaleiras e pedal de câmbio.
6. **Miúdos:** conferir um a um; refazer ou tirar.
7. **Peças por dentro sem malha:** conferir o código da UG2 na prancha e modelar as principais; abrir pendência própria para as que forem grandes. A P89 já cobre a unidade do ABS.

Nos lotes 3 a 5: fotos da peça solta, inventário por juiz sem contexto, script no Blender e silhueta contra foto que não serviu para modelar.
**Pronto:** `mapa_antigas.py` imprime "ANTIGOS 0"; toda peça de "Peças por dentro" é da UG2 ou está numa lista escrita, com o motivo; silhueta nas fotos separadas igual ou melhor que a de hoje; juízes às cegas com média ≥ 3,5 por peça nova, ou o motivo no laudo; nada atravessa nada nas rodas; arquivo da casca em até 9,5 MB (já está em 9,49, depois das rodas: peça nova entra no lugar da antiga ou alivia outra) e a tela abre no celular sem travar; o texto "De onde vem esta moto" conta a verdade nova.
**Crédito:** a base e a deformação partiram do modelo da artista (CC BY-NC). Mesmo sem malha dela, manter o crédito até o dono decidir.
**Não fazer:** extrudar contorno de foto; ajustar olhando para as fotos separadas; pôr logos ou o "200"; chamar de medida; apagar a casca antiga (três fatos do monoshock vêm dela).

## P92: 3D das peças que já têm foto

**Pedido do dono (31/12/2026):** o suporte do motor 56JL0601 já tem fotos e segue sem 3D detalhado; procurar as outras peças no mesmo caso e modelar.
**Ler:** `lab/src/pecas/simples-da-malha.ts` e `ref/catalogo/lote27_malhas.py` (como a ficha ganha malha); `ref/blender/abs_ug2.py` e `solidos.py`; skills `referencias` e `mecanismo-vivo`; `docs/lotes/regua-juizes.md`.
**Situação (31/12/2026, antes dos suportes):** 67 fichas têm foto que não é de prancha e não têm 3D detalhado (lista viva: `python3 ref/catalogo/foto_sem_3d.py`). Olhadas uma a uma:

**A. Só modelar: 10 fichas com 3 a 7 fotos da peça e nenhuma forma própria.** É o centro desta pendência, nesta ordem:

| Ordem | Peça | Código UG2 | Ficha | Fotos |
|---|---|---|---|---|
| feito (31/12/2026) | Suportes do motor, esquerdo e direito, com as chapas do radiador | 56JL0601, 56JL0701, JL111092, JL111093 | `p26.1`, `p26.2`, `p26.7`, `p26.8`, `u24.9` | 12 novas |
| feito (31/12/2026) | Tampa da embreagem | 36JL0227 | `u15.1` | 7 |
| feito (31/12/2026) | Tanque interno | JL171116 | `u41.1` | 5 |
| feito (31/12/2026) | Tampas laterais, esquerda e direita | 52JL1940 e 52JL2019 | `u54.9`, `u54.10` | 5 de cada; falta pô-las na moto inteira (lote 4 da P91) |
| feito (01/01/2027) | Tampa central do tanque | JL171048 | `p43.17` | 4 |
| feito (01/01/2027) | Moldura interna da rabeta | JL181214 | `p44.10` | 5 |
| feito (01/01/2027) | Aba do painel | JL181712 | `u43.6` | 5 |
| feito (01/01/2027) | Defletores internos do radiador | 56JL244X e 56JL254X | `u55.8`, `u55.13` | nas fotos das tampas do radiador |

**B. A forma já existe na moto inteira: 27 fichas.** Foram feitas na P68 a P75 com estas mesmas fotos, mas só vivem dentro do arquivo da casca. Falta separar cada uma num GLB, fechar as costas quando a foto mostrar, e ligar à ficha:
- tanque: capa (`u54.1` a `u54.1d`): feita de novo, das fotos, em 31/12/2026; faltam as abas (`u54.2b`, `u54.3b`) e a tampa (`u42.26`);
- frente: farol, painel, bolha (`u46.1`), moldura (`u46.6`), máscaras laterais (`u54.4b`, `u54.5`), para-lama (`u54.11`), retrovisor (`p39.21`), garfo (`garfo.tubos`);
- traseira: bancos (`p25.1`, `p25.7`), rabeta (`u54.6b`, `u54.6c`), alça (`u53.4`), lanterna (`p54.1`);
- meio: grade do radiador (`p15.1`), tampas do radiador (`p41.1`, `p41.8`), quilhas (`u54.7`, `u54.8`), curva do escape (`u20.3`) e silencioso (`u20.6`, JL591342).

Peça que só muda de cor usa a mesma malha. Nas que os juízes reprovaram (para-lama, bolha, banco, aba), levar a nota para a ficha; a forma continua na P76.

**C. Uma foto só, peça simples: 9 fichas.** Velas (`p24.1`, `p24.2`), tubos do guidão (`direcao.guidao`, `p39.7`), discos da embreagem, rolamento do acionador (`p18.14`), interruptor do freio (`p34.9`), ECU e chave de ignição (`p39.18`). Dá para fazer com medida de norma ou de fato já registrado; dizer na ficha que o outro lado é suposto.

**Fora desta pendência:** unidade do ABS (P89); 12 fichas que só têm o desenho de conjunto da 99rpm, e a corrente, que só tem a foto do kit: precisam de foto antes (cavaletes, protetor da corrente, cubo da coroa, e outras; a caixa do filtro de ar já tem fotos e virou a P97; os cavaletes têm anúncio na ChapaMotoParts: 00531634 e 00531637); carcaça do motor (`u10.2`) e quadro (`u25.1`), cujas fotos mostram o motor montado e não a peça; e quatro peças da embreagem antiga, sem código da UG2 (`p18.7` a `p18.10`).

**Feito em 31/12/2026, suportes do motor:** `ref/blender/suporte_motor_ug2.py`, dois GLB (`suporte-motor-e` e `-d`). O direito tinha dez fotos na ChapaMotoParts (00531652 e 00515311); a lista dizia, errado, que só havia desenho. O braço é espelho do esquerdo (números de fundição JL113400 e JL113401, e os mesmos pontos servem às fotos dos dois lados); a chapa do radiador é diferente em cada lado e foi feita à parte. Quatorze pontos em cinco fotos deram a posição das pontas (erro médio 1,5 px); a escala vem dos furos M8 e é suposta. Silhueta nas mesmas cinco fotos: IoU de 0,83 a 0,86 (só verificação, porque as fotos serviram para montar). Juízes às cegas, terceira rodada: braço 3,4 e 3,5; chapa esquerda 3,5 e 3,0; chapa direita 3,0 e 3,0. As duas chapas ficam abaixo da meta, com o motivo na ficha. Ainda não estão na moto inteira (P91).

**Feito em 01/01/2027, fim do grupo A:** tampa central do tanque (`tampa_central_ug2.py`), moldura interna da rabeta (`moldura_rabeta_ug2.py`), aba do painel (`aba_painel_ug2.py`) e defletores do radiador (`defletor_radiador_ug2.py`), nas fichas; todas menos a moldura, que fica escondida, também na moto inteira. Juízes às cegas, segunda rodada: defletores 3,67, na meta; tampa 3,33, moldura 3,0 e aba 2,67, abaixo, com o motivo na ficha (P115). A peça LH do defletor (56JL244X) vai no lado **direito** da moto, e a RH no esquerdo: pranchas 40 e 55, gravação no verso e fotos do giro. Escalas com erro de 3 a 8 %; espessuras supostas. Só os defletores tiveram foto que não serviu para modelar. Silhueta média nas 14 fotos do giro igual (0,910); casca com 3,66 MB. Só verificação.

**Carcaça do motor (`u10.2`), o que falta (31/12/2026):** as 12 fotos são do motor montado; a ChapaMotoParts não tem a carcaça solta. Por fora dá para fazer em nível A; por dentro só há o desenho pequeno da prancha 10 e as medidas dos rolamentos. Antes de modelar, procurar foto da carcaça aberta (JL541025, 52JL1822, 36DT0085, JL501129).

**Feito em 31/12/2026, embreagem da UG2:** `ref/blender/embreagem_pecas_ug2.py` → `emb-pecas.glb`, um exemplar de cada peça, repetido pela ficha e pela página do trem de força: discos de fricção (`u17.6`), discos de aço (`u17.7`), placa levantadora (`u17.8`), molas (`u17.10`), parafusos (`u17.11`) e o par de anéis da mola anti-trepidação (`u17.15`, `u17.16`). Nenhuma loja tem foto destas peças: a referência é a foto da prancha 17, desdobrada em ângulo e raio.
- **Correção no que já existia:** os discos de aço têm 30 dentes, e não 36 (contagem igual nos cinco discos; o mesmo programa acertou o número em discos sintéticos de 24 a 45 dentes), com a raiz em 0,79 e a ponta em 0,74 do raio. O cubo, o platô e o modelo simples foram refeitos para engrenar; a faixa de atrito do desenho passou de 48 para 45,5 mm, o dado do anúncio (a foto dá 45,4). O parafuso ficou com os 22 mm da prancha.
- **Em aberto:** a foto mostra cinco discos de fricção; o sexto, estreito, sai da altura do pacote no manual (25,4 a 26,4 mm).
- **Juízes às cegas, segunda rodada:** fricção 4,0 e 4,0; aço 4,0 e 4,0; anel 3,5 e 4,0; mola 3,5 e 3,5; placa 3,0 e 3,5; parafuso 2,5 e 3,0; cubo 3,0 (um juiz). Placa, parafuso e cubo ficam abaixo da meta, com o motivo na ficha; só mudam com foto melhor.
- As fichas `p18.7` a `p18.10` são da moto antiga (quatro molas) e ficam de fora.

**Feito em 31/12/2026, tampa da embreagem (`u15.1`, 36JL0227):** `ref/blender/tampa_embreagem_ug2.py` → `tampa-embreagem.glb`, 14 malhas, por fora e por dentro; o visor do óleo (`u15.8`) usa duas delas. Escala pelos parafusos M6 × 30 (±6 %); altura total pelo motor montado (±5 mm). Silhueta: IoU de 0,98 nas três fotos usadas para montar e 0,981 e 0,975 nas duas reservadas, quase do mesmo ângulo e com a borda procurada perto do modelo: só verificação. Juízes às cegas: 3,75 e 3,75 na primeira rodada; 3,75 e 4,0 depois das correções. O anúncio diz 2023 e não mostra o código; a forma bate com a prancha 15. Não modelados: eixo com alavanca (`u15.5`), roscas e letras da fundição.

**Feito em 31/12/2026, tanque interno (`u41.1`, JL171116):** `ref/blender/tanque_ug2.py` → `tanque-interno.glb`, 17 malhas. Escala pelo círculo de furos da tampa do tanque (uns 4 % de erro possível). As cinco fotos entraram no ajuste (IoU de 0,945 a 0,971), então não há foto reservada; a figura da prancha 41 deu 0,918 com a câmera por pontos. Volume interno de 13,5 L contra 12 L do manual, sem ajustar: não valida. Juízes às cegas: 3,25 e 3,25; 3,4 e 3,4; 3,5 e 3,6 na terceira rodada. Restam a ponte lisa demais, os rebaixos da frente rasos e o tubo do gargalo de parede fina.

As duas entraram na moto inteira em 31/12/2026 (abaixo).

**Feito em 31/12/2026, tampas laterais:** `ref/blender/tampas_laterais_ug2.py`, dois GLB (`tampa-lateral-e` e `-d`; casca, tela furada, moldura, cinco parafusos, dois pinos). A direita é o espelho da esquerda, menos a torre do pino da frente. Silhueta de 0,95 a 0,97 (só verificação: são as fotos do ajuste). Juízes às cegas: 3,3 e 2,9; 3,4 e 2,75; na terceira rodada 3,1 e 3,1, **abaixo da meta**: vincos moles, lado de dentro ondulado, ponta de trás aguda. A função das duas fichas foi escrita. Trocar as da casca por elas é a P95.

**Feito em 31/12/2026, capa do tanque, e o tanque e a tampa da embreagem na moto inteira** (pedido do dono: posicionar o tanque pela capa e pela boca):
- **Capa:** `ref/blender/capa_tanque_ug2.py` → `capa-tanque.glb`, pintada por fora e fosca por dentro. Dez fotos da ChapaMotoParts (seis novas, 00515522, em `u54.1d`) e duas da Part On Wheels, que vende a mesma peça para a NS160 e a NS200 de garfo invertido. Os manuais só trazem desenho e código; a NS200 antiga tem outro código. Juízes às cegas: 3,1 e 2,8; na segunda rodada 3,2 e 3,1, **abaixo da meta**: vincos do topo ondulados atrás do furo, aresta lateral mole, peça preta com pouco relevo. A terceira rodada é a P94.
- **Lugar:** achado nas fotos do giro: furo da boca em x 0,817 e z 0,992 m, inclinado 9,6°. A casca o tinha 45 mm à frente e com 17°. A escala vem do raio do furo.
- **Tanque (`u41.1`):** preso à capa pelos quatro parafusos, boca 26 mm abaixo do furo, 6° de inclinação. O casco fica a 2,8 mm da capa no ponto mais justo; o flange passa 0,5 mm, os prisioneiros 1,9 e os suportes de trás 4,9: contato de montagem ou erro de forma, não separado. Os parafusos correspondentes são leitura das fotos.
- **Tampa da embreagem (`u15.1`):** na casca, pelos parafusos em duas fotos (erro médio 0,7 px); as fotos dão a peça 5,5 % menor que a ficha, dentro da incerteza dela. Em "Peças por dentro", no eixo da embreagem desenhada.
- **Moto inteira:** capa e tampa da embreagem novas na casca; em "Peças por dentro", `#MOTO/u41.1` e `#MOTO/u15.1` abrem a peça em destaque com a malha detalhada. Silhueta com as câmeras paradas: média de 0,908 para 0,909 na moto toda e de 0,936 para 0,942 na região do tanque, melhor em 13 das 14 fotos (só verificação: várias serviram ao ajuste).

**Fazer:** em cada peça, inventário por juiz sem contexto a partir das fotos, script no Blender com escala por furo, parafuso ou medida conhecida, GLB, ficha ligada e conferência com foto que não serviu para modelar. Publicar por grupo: A de duas em duas, depois B, depois C.
**Pronto:** as 10 do grupo A e as 27 do B abrem na ficha com 3D detalhado e com a nota dos juízes (média ≥ 3,5, ou o motivo escrito); as do grupo C feitas ou com o motivo; `foto_sem_3d.py` só lista o que está em "Fora desta pendência"; as peças do grupo A que aparecem por fora entram também na moto inteira (P91).
**Não fazer:** extrudar contorno de foto; pôr logos, "NS" ou "DTS-i" em relevo; chamar de medida; modelar pela foto do kit ou do desenho da loja como se fosse foto da peça.

## P93: peças 3D com superfícies curvas facetadas

**Feito em 31/12/2026:** `ref/blender/facetas.py alisar` gravou as normais nos 39 arquivos: de 84 a 100 % das arestas suaves facetadas para 0 %, com quina viva acima de 32 graus. Os triângulos das 617 malhas são idênticos aos de antes, bit a bit. A pasta caiu de 89 para 50 MB, porque sumiram os vértices repetidos. `solidos.exportar`, `embreagem_ug2.py` e `borracha_coroa.py` já alisam ao exportar, e `lab/test/facetas.test.ts` acusa quem voltar facetado. Resta, em peças com união rasa entre dois cilindros (banjo do freio traseiro), uma mancha leve de sombra na junção.

**Origem (31/12/2026):** o agente que modelou a tampa da embreagem notou que o sombreado suave não saía no arquivo. Conferido com `ref/blender/facetas.py`: em 39 dos 47 GLB de `lab/public/pecas/detalhado/`, de 84 % a 100 % das arestas suaves (3 a 30 graus) têm normais separadas, ou seja, tubos e domos aparecem em facetas. Estão lisos as duas rodas, os quatro das válvulas, a tampa da embreagem e o tanque.
**Causa provável:** `shade_auto_smooth`, em `solidos.exportar` e nos scripts que o repetem, não tem efeito com o Blender sem janela. A saída que funcionou está em `tampa_embreagem_ug2.py` e `tanque_ug2.py` (normais gravadas uma a uma).
**Ler:** `ref/blender/solidos.py`, `roda_d_ug2.py` (normais), `lab/src/ui/pecas-soltas.ts`.
**Fazer:** corrigir `exportar` com ângulo de quina de uns 32 graus; gravar as normais nos GLB já publicados sem mudar a forma (pós-processamento do próprio arquivo, para não rodar tudo de novo); conferir por imagem antes e depois.
**Pronto:** `facetas.py` abaixo de 10 % em todos; triângulos e dimensões iguais aos de hoje; arquivos do mesmo tamanho ou menores; quinas vivas continuam vivas; testes passam.
**Não fazer:** mudar a forma, os nomes das malhas ou as notas dos juízes.

## P94: capa do tanque, terceira rodada

**Feito (01/01/2027):** capa refeita em `ref/blender/capa_tanque_ug2.py`: vincos do topo em curva única, painel da frente quase plano, assentos dos parafusos rebaixados, peça preta com encaixe. Juízes às cegas 3,5 e 3,5, na meta, no limite (a antiga, 3,0 e 3,0); silhueta do giro igual (0,9098); casca com 3,78 MB. Os suportes de trás do tanque ainda entram 5 mm na capa: o acerto é no tanque (P125). Só verificação; laudo em `docs/lotes/conferencia-p94.md`.

**Pedido do dono (31/12/2026):** deixar registrado para fazer depois. A capa (`u54.1` a `u54.1d`) está publicada e no lugar certo, mas com 3,2 e 3,1 de 5 dos juízes, abaixo da meta de 3,5.
**Ler:** `ref/blender/capa_tanque_ug2.py`; a parte "capa do tanque" da P92; `docs/lotes/regua-juizes.md`. Fotos: `56JL222V-…`, `JL171825-capa-tanque-preta-…` e `56JL227T-partonwheels-…` em `lab/public/catalogo/fotos/`.
**Fazer, nesta ordem:**
1. **Vincos do topo:** na peça são duas dobras retas que saem de junto do furo e somem aos poucos para trás. No modelo ondulam e acabam em gancho, com um degrau atravessado atrás do furo. Causa provável: a grade de controle é grossa ali; três tentativas só de alisar não resolveram, então refinar a grade ou tratar cada vinco como uma curva única.
2. **Peça preta de trás:** painel central mais saliente, com quinas; janelas mais largas e fundas.
3. **Aresta do lado:** viva da ponta da peça preta até o canto da frente.
4. **Menores:** rebaixo do parafuso direito, bico da frente, orelhas de fixação grandes demais, canais por dentro mais fundos.
5. **Encaixe do tanque:** hoje o flange de solda passa 0,5 mm da capa, os prisioneiros do sensor 1,9 mm e os suportes de trás 4,9 mm. Separar o que é contato de montagem do que é erro de forma, com as fotos do tanque montado (`JL171116-tanque-interno-montado-…`, com os coxins de borracha).
**Pronto:** dois juízes novos às cegas com média ≥ 3,5, ou o motivo na ficha; furo, origem e escala no mesmo lugar; folga do tanque igual ou melhor, com cada contato explicado; casca (`ns200-ug2.glb`) regravada, até 9,5 MB, e silhueta nas fotos do giro igual ou melhor; testes passam.
**Não fazer:** mudar a posição do furo sem foto que peça; desenhar o nome em relevo ou logos; extrudar contorno de foto; chamar de medida.

## P95: tampas laterais novas na moto inteira

**Feito (01/01/2027):** tampas 52JL1940 e 52JL2019 na moto inteira, aliviadas e sem esticar, no lugar das antigas (`tampas_laterais` em `casca_ug2.py`). A beirada da viga e a borda do banco foram relidas nas fotos e cederam lugar; entrou a chapa do subquadro onde o suporte da pedaleira se prende (profundidade suposta). `mapa_antigas.py`: de 189 para 169 pedaços, nenhum das tampas. Silhueta média igual (0,9097 e 0,9098); casca com 9,49 MB, no limite (P100). Juízes às cegas: forma 4 e 4, encontro com as vizinhas 3 e 3, contra 2 e 2 da antiga; o bico do banco foi corrigido depois, sem novo julgamento. Só verificação.
**Fica para a P91:** a chapa preta entre a capa do tanque e a tampa, que ainda é a antiga (lote 4), e os olhais do suporte da pedaleira, que as fotos pedem 13 a 16 mm mais para trás (lote 5).

**Pedido do dono (31/12/2026):** deixar registrado para fazer depois. As tampas novas só aparecem nas fichas `u54.9` e `u54.10`; a moto inteira ainda usa as antigas, do modelo da artista. Saiu do lote 4 da P91.
**Ler:** `ref/blender/casca_ug2.py` (`capa-tanque` e `tampa_embreagem` mostram como pôr uma peça detalhada; `Cube.017` e `recolhe` são as tampas antigas); `corpo` em `casca_ug2_detalhe.py` (a tela e o que fica em volta); `ref/blender/tampas_laterais_ug2.py`.
**Situação:** o lugar já foi achado pela tela nas fotos: furo da orelha de cima em x 0,544, y ±0,105 e z 0,763 m. A peça vai de x 0,271 a 0,798 e de z 0,566 a 0,823; a atual para em x 0,655 e z 0,694. A aba de cima e a chapa da frente vão ocupar o lugar de outras chapas da casca, e a colisão não foi testada. A escala pode errar uns 5 %.
**Fazer:** tirar as antigas e as chapas que só imitavam partes delas; pôr as novas, aliviadas, dos dois lados; conferir o encontro com o banco, a viga do quadro, a capa do tanque e a rabeta; acertar o lugar pelas fotos do giro se precisar.
**Aberto na forma (3,1 e 3,1 de 5):** vincos moles, lado de dentro ondulado, ponta de trás aguda. Só mexer se aparecer na moto inteira.
**Pronto:** nenhum pedaço antigo das tampas em `mapa_antigas.py`; nada atravessa nada à vista, de perto e dos dois lados; silhueta nas fotos do giro igual ou melhor; casca até 9,5 MB (está em 9,34); `tests/moto-cheia.mjs` passa (com `GPU=1`, em partes, é bem mais rápido).
**Não fazer:** esticar a peça para caber; desenhar o adesivo.

## P96: a tampa da embreagem sai por fora ao separar as peças

**Feito (31/12/2026):** a tampa anda 0,043 m a mais que a peça da embreagem que mais se afasta, número tirado de `deslocar` (`pontaDaEmbreagem`, em `simples-da-malha.ts`). No máximo fica a uns 7 cm da última peça, o mesmo espaço que há em média entre as da fileira (segunda versão, a pedido do dono: a primeira parava a 28 cm). É sempre a mais externa, e a 50 % já está toda fora. Ao mexer em "Separar as peças", a câmera acompanha a peça em destaque, e a tampa abre vista mais de lado, para a fileira aparecer na ordem. Teste `lab/test/moto-separar.test.ts`, que falha com o valor antigo.
**Ordem das outras:** primária, bomba de óleo, engrenagem dela e câmbio ficam por dentro da tampa. O filtro de óleo (prancha 10) e a bomba d'água (prancha 12) têm tampa própria e, pelo manual de serviço, não precisam sair para tirar a da embreagem (p. 6-7): ficaram como estavam. No tanque, a tampa de abastecimento sobe acima dele e a bomba desce. **Fica dito:** abaixo de uns 35 % a haste ainda está dentro da tampa, como na peça montada; a boia sai pelo lado do tanque, e não pela abertura de cima (assunto da P98, que põe o sensor no lugar).

**Pedido do dono (31/12/2026):** na vista explodida de `#MOTO/u15.1`, a tampa deve ficar do lado de fora, respeitando a ordem de montagem, e não no meio da embreagem. (O pedido diz "rampa"; `u15.1` é a tampa, e é ela que aparece no lugar errado.)
**Ler:** `lab/src/pecas/simples-da-malha.ts` (`NA_MOTO`); `deslocar` em `lab/src/pecas/embreagem.ts`; a linha `dir:` em `lab/src/ui/moto.ts`; pranchas 15 a 17 da UG2.
**Causa (vista no código e na tela):** com "Separar as peças" no máximo, `moto.ts` multiplica o deslocamento de cada peça por 2,5. A tampa anda 0,12 × 2,5 = 0,30 m para a direita. As peças da embreagem, que ficam por dentro dela, andam de 0,11 m (`u17.5`) a 0,95 m (`p16.6`, a haste do acionador). A tampa para no meio dos discos.
**Fazer:**
1. Dar à tampa um deslocamento maior que o da última peça de dentro (hoje 0,381), com folga para a espessura dela. Tirar o número do maior `deslocar`, e não escrever outro à mão, para não voltar a errar quando a embreagem mudar.
2. Conferir, pelas pranchas, a ordem das outras peças que a tampa cobre do lado direito, e corrigir as que ficarem por fora dela sem motivo.
3. Conferir a mesma regra no tanque interno (`u41.1`), a outra peça de `NA_MOTO`.
4. Teste: com a separação em 25, 50 e 100 %, a tampa fica mais para fora que todas as peças da embreagem.

**Pronto:** em `#MOTO/u15.1`, separando aos poucos, a tampa sai primeiro e nenhuma peça da embreagem a atravessa; em 0 % tudo volta ao lugar; a tampa continua alcançável na tela, também no celular; testes passam e console sem erros.
**Não fazer:** mudar a posição montada da tampa; encolher a separação da embreagem em `#F5-TREM`, que usa a mesma função.

## P97: caixa do filtro de ar em 3D detalhado

**Feito (01/01/2027), com ressalva:** caixa DT581064 em 16 malhas (`ref/blender/caixa_ar_ug2.py`, `inj-caixa.glb`) em `#F5-INJ`, em `#MOTO` e nas fichas, com vista explodida na ordem da prancha 19 e o ar passando pelo duto, pelo elemento e pelo tubo. 17 fotos registradas; escala por elementos paralelos (BMC e K&N, 175 × 160 mm). Juízes às cegas: 3,6 no geral; caixa 3,9, elemento 3,8 e **tampa com duto 3,0, abaixo da meta**, porque o duto foi encurtado uns 25 % para não atravessar a unidade do ABS (P99). Só verificação. Teste `lab/test/inj-vizinhos.test.ts`.
**Sem conferir:** a folga com o quadro, que não existe como peça; cabos elétricos do modelo simples que passavam pela caixa. Os anúncios não citam o código DT581064; a forma bate com a prancha 19.

**Pedido do dono (31/12/2026):** modelo 3D da DT581064.
**Ler:** prancha 19 da UG2 (`lab/public/catalogo/fotos/ug2-19.jpg`); ficha `injecao.caixa_filtro_ar`; `lab/src/pecas/injecao.ts` (`caixaFiltro`); `SOLTAS` em `lab/src/ui/inj/cena.ts`; `ref/blender/solidos.py` e `inj_ug2.py`; `docs/lotes/regua-juizes.md`; skills `referencias` e `mecanismo-vivo`.
**Situação:** na página da injeção, na moto inteira e na ficha ela é uma caixa de 200 × 180 × 160 mm com outra menor, de tamanho, forma e lugar supostos (`injecao.caixa_filtro_x`). A ficha só tem desenho.

**Referências achadas em 31/12/2026 (ChapaMotoParts, abrem com `ref/catalogo/chapamoto.py --fotos`; ainda não registradas na ficha):**

| Peça | Anúncio | Fotos que servem |
|---|---|---|
| Caixa de baixo, com o tubo de saída | `00515515`, `/caixa-de-ar-dominar-d200-2023-2025-original` | 1 a 5 (dois lados, frente, costas e por dentro) |
| Caixa de baixo, sem o tubo | `00531750`, `/caixa-de-ar-dominar-ns-200-2025-2026-original` | 1 a 3 (a 1 tem a moto ao lado) |
| Tampa com o duto de entrada | `00515524`, `/tampa-caixa-filtro-ar-dominar-d200-2023-2025-original` | 1 a 6 (por fora, por dentro e os lados) |

As imagens seguintes de cada anúncio são de outros produtos. Falta foto do elemento (DT581062) e das juntas (DT581028): procurar. Os anúncios não citam o código DT581064; a forma bate com a prancha 19, e isso fica dito na ficha.

**O que as fotos mostram, à primeira vista (confirmar no inventário):** caixa alta de plástico preto, que afina para baixo, com o fundo inclinado e um rebaixo arredondado nas costas; saída redonda na face da frente, perto do topo; bico do respiro ao lado e dreno embaixo; quatro orelhas na boca; tampa com um X em relevo e nervuras; duto de entrada sanfonado, curvo, preso à tampa.
**Fazer:**
1. Registrar as fotos na ficha e procurar cota publicada, da caixa ou do elemento. Sem cota, tirar a escala do tubo de saída, que encaixa no corpo de borboleta já modelado, ou do parafuso M6 × 30 (KBUA0630; a medida é leitura do código, a confirmar).
2. Inventário por um juiz sem contexto.
3. Script no Blender com malhas separadas: caixa, tampa, duto, elemento, duas juntas, tubo de saída (JL581046), abraçadeiras, respiro, dreno e quatro parafusos.
4. Pôr no lugar da caixa atual em `#F5-INJ`, na moto inteira e na ficha, com a saída na boca do corpo de borboleta; transparente onde hoje é. Ligar as fichas dos itens 2 a 11 da prancha que existirem.
5. Vista explodida na ordem da prancha: parafusos, tampa com duto, junta, elemento, junta, caixa.
6. Em "O caminho do ar e da gasolina" e "Só o caminho do ar", o ar entra pelo duto, atravessa o elemento e sai pelo tubo.

**Pronto:** nada atravessa quadro, amortecedor, bateria nem tanque; a saída encontra o corpo de borboleta; 2 a 3 juízes às cegas com média ≥ 3,5, ou o motivo na ficha; `facetas.test.ts` e os outros testes passam; página leve e sem erro de console.
**Não fazer:** extrudar contorno de foto; copiar a etiqueta da loja; usar a caixa da carburada como modelo; chamar de medida; mudar a conta do consumo (E019).

## P98: tanque detalhado na página da injeção

**Feito (01/01/2027):** o tanque da UG2 está em todas as vistas de `#F5-INJ` (`inj-tanque.glb`, `ref/blender/inj_tanque.py`), com a bomba na sede, o sensor na abertura, a mangueira nova e a gasolina na forma de dentro (aproximada, como a página diz). Dois juízes às cegas preferiram o novo, 4 a 2 e 4 a 1. `injecao.bomba_x` foi de 0,72 (suposto) a 0,848 m, pela sede do tanque. Em `#MOTO` a boia sai pela abertura de cima. Só verificação.
**Sobra conhecida:** a placa da bomba entra até uns 7 mm nos parafusos das mangueiras do ABS (P99).

**Pedido do dono (31/12/2026):** em `#F5-INJ`, com "O que ver" em "O caminho do ar e da gasolina", o tanque transparente não parece um modelo 3D detalhado.
**Ler:** `lab/src/ui/inj/cena.ts` (opacidade do `tanque`, gasolina `nivel`), `pecas.ts` e `separar.ts`; `ref/blender/inj_ug2.py` (malha `tanque` e a bomba) e `tanque_ug2.py`; a entrada `tanque-interno` em `lab/src/ui/pecas-soltas.ts`; a parte do tanque na P92.
**Situação:** o tanque da página é uma caixa de cantos redondos, aberta em cima, de 218 × 118 × 86 mm, feita só para o corte da bomba. O tanque detalhado da UG2 já existe (`tanque-interno.glb`, ficha `u41.1`), com uns 440 × 296 × 259 mm, e não é usado aqui. Não é só trocar o arquivo: bomba, boia, mangueira e gasolina foram postas para a caixa pequena.
**Fazer:**
1. Usar `tanque-interno.glb` em todas as vistas em que o tanque aparece: "tudo", "gasolina", "EVAP", "Separar" e "Desmontar". Um arquivo só, sem cópia da forma.
2. Pôr a flange da bomba na `sede_bomba` do tanque e o sensor de nível na abertura dele, e refazer o caminho da mangueira até o injetor. Conferir `injecao.bomba_x` (suposto, 0,72 m) contra esse lugar: pela caixa da malha `sede_bomba`, o centro dela cai perto de 0,85 m, conta rápida a refazer; se mudar o fato, atualizar a proveniência e quem o usa.
3. Gasolina com a forma de dentro do tanque, cortada na altura do nível, no lugar da caixa amarela. O nível segue os litros do controle; se for aproximado, dizer na página.
4. Transparência que deixe ler a forma: contorno, solda, gargalo e relevos visíveis, com a bomba e a gasolina à vista por dentro, nos temas claro e escuro.
5. No corte "A bomba no tanque", usar o mesmo tanque cortado. Se a vista de perto ficar pior, manter a caixa só nela e dizer por quê.
6. Conferir as etiquetas ("Tanque", "Bomba", "Mangueira") e as câmeras `tanque`, `porTanque`, `bomba` e `evap`.

**Pronto:** visto de lado, o tanque é reconhecível como o da ficha `u41.1` e cabe sob a capa; bomba e sensor nas aberturas dele; nada atravessa o casco; a gasolina não sai do tanque em nenhum nível; conferido nas seis perguntas, em "Separar" e no celular; dois juízes às cegas preferem o novo ao atual; testes passam e console sem erros.
**Não fazer:** mudar a forma do tanque da ficha; mudar a conta do consumo; chamar de medida.

## P99: debaixo do tanque, unidade do ABS, bomba e duto de ar

**Feito (01/01/2027), com ressalva:** unidade do ABS em 0,94 m, radiador com o topo para a frente (1,022 m; 0,5675 m; 34°) e duto com 93 % do comprimento da foto, pela nota de treinamento da FI USD (p. 36, 37, 45, 47 e 126; versão anterior, painel de antes do TFT) e por um vídeo da moto sem o tanque. `inj-vizinhos.test.ts` sem exceção. Mangueiras, cabos e o cabeçote simples da injeção refeitos (34 mm mais baixo). Tampa com o duto: 3,3 dos juízes (antes 2,8), abaixo da meta de 3,5: o duto ainda faz um S que a peça solta não tem (P101). Só verificação.
**Suposto:** a altura do duto sob o tanque, o caminho das mangueiras e dos cabos e o lugar exato do radiador atrás das capas; o radiador ficou 18 mm à frente do da casca, porque ali a ventoinha batia no cabeçote do 3D. **Sem conferir:** a folga com o quadro.

**Origem (01/01/2027):** as P89, P97 e P98 puseram no mesmo lugar três peças detalhadas cujo lugar é estimado, e elas não cabem todas.
**Situação:** a placa da bomba entra até uns 7 mm nos parafusos e olhais das mangueiras da unidade do ABS e um pouco na guia delas (exceção escrita em `lab/test/inj-vizinhos.test.ts`); o duto de ar está uns 25 % mais curto que na foto, em S, para não atravessar a unidade, e a tampa dele tirou 3,0 dos juízes; a unidade está em `abs.x` 0,89, mas o desenho da nota de treinamento dá uns 0,94, onde o suporte bate no radiador, que também tem lugar suposto. Só baixar a unidade não resolve: a 0,700 m o suporte já bate no radiador e na ventoinha.
**Ler:** P89, P97 e P98; `docs/lotes/conferencia-p89.md`; nota de treinamento da FI USD, p. 126 e 127; `lab/test/abs3d.test.ts` e `inj-vizinhos.test.ts`; `arref.` em `dados/fatos.json`.
**Fazer:**
1. Procurar fotos da moto com o tanque fora (skill `referencias`) que mostrem a ordem e a distância entre radiador, unidade, duto e corpo de borboleta.
2. Acertar juntos radiador, `abs.x`, `abs.altura`, inclinação da unidade e altura da bomba, dentro das faixas dos fatos.
3. Devolver ao duto o comprimento da foto e julgar de novo só a tampa.
4. Conferir o sensor de temperatura e os cabos elétricos contra a unidade e a caixa de ar.

**Pronto:** nenhuma exceção em `inj-vizinhos.test.ts`; duto com o comprimento da foto (±10 %) e tampa com média ≥ 3,5, ou o motivo na ficha; cada lugar mudado com a fonte; testes passam.
**Não fazer:** encolher peça para caber; mudar a conta do ABS (E007) ou do consumo (E019); chamar de medida.

## P100: abrir espaço no arquivo da moto inteira

**Feito (01/01/2027):** casca da moto inteira comprimida sem perda (meshopt): de 9,49 para 3,39 MB, e de 6,09 para 2,24 MB na rede, com os mesmos 637.085 triângulos bit a bit. Em 390 px com 4G rápido simulado, a moto aparece em 6,7 s, antes 10,5 s. `ref/casca_fantasma.py` já comprime ao gravar (`lab/ferramentas/glb.mjs`), e `lab/test/glb-compacto.test.ts` acusa arquivo sem o passo. Só verificação. Em "Ver de perto: Suspensão", mudou quais peças miúdas somem (2,7 % dos pixels), porque o sorteio segue a ordem dos triângulos (P108). **Sem conferir:** celular de verdade.

**Origem (01/01/2027):** com as tampas da P95, `lab/public/pecas/terceiros/ns200-ug2.glb` tem 9.493.192 bytes, e o limite é 9,5 MB. Nenhuma peça nova cabe (P92, P94, P91 e P76) sem piorar outra.
**Situação:** o arquivo só usa `KHR_mesh_quantization`; as malhas não têm compressão (`EXT_meshopt_compression` ou Draco). Os arquivos de `lab/public/pecas/detalhado/` podem estar no mesmo caso.
**Ler:** o fim de `ref/blender/casca_ug2.py` (como o GLB é gravado); `lab/src/ui/moto.ts` e quem mais carrega o arquivo; os testes que leem GLB (`lab/test/glb.ts`, `casca-ug2.test.ts`, `moto-pedacos.test.ts`, `facetas.test.ts`); `tests/moto-cheia.mjs`.
**Fazer:** medir as opções sem perda visível (compressão meshopt, com o decodificador que já vem no Three.js; faces escondidas; duplicatas), contando o tamanho que chega ao navegador com gzip e o tempo até a moto aparecer em computador e celular; aplicar a melhor no fim do script, para valer em toda regravação; ensinar os testes a ler o formato. Dizer se vale para os arquivos de `detalhado/`, e aplicar se for o mesmo caminho.
**Pronto:** arquivo da casca com folga de 2 MB ou mais no limite atual; mesmas peças, nomes e triângulos, e posição com erro máximo escrito; imagens iguais às de antes nas fotos do giro; tempo até a moto aparecer igual ou menor; testes e `moto-cheia.mjs` passam.
**Não fazer:** aumentar o limite no lugar de resolver; tirar triângulo à vista; decodificador de outro site.

## P101: inclinar a admissão e devolver a forma do duto

**Feito (01/01/2027):** admissão inclinada 26° (medido em quatro figuras da versão anterior: 30°, de 26 a 34°), duto num plano só com 317 mm, sem o S, e os dois pares fora da lista. Cabeçote simples e sensor da página da injeção a menos de 15 mm do lugar. **Não chegou à meta:** a tampa com o duto ficou em 2,97 (a anterior, 2,27), com o motivo na ficha: o motor do 3D está uns 36 mm alto e não sobra altura debaixo do tanque (P116), e o cotovelo ficou fechado demais. Só verificação; laudo em `docs/lotes/conferencia-p101.md`.

**Origem (01/01/2027):** na P99 o duto voltou ao comprimento da foto, mas faz um S na saída da caixa, e a tampa ficou em 3,3. No 3D, corpo de borboleta, injetor, tubo e caixa estão na horizontal; a p. 39 da nota de treinamento e as fotos da tampa (o duto sobe uns 27°) indicam uns 30° com a frente para baixo.
**Junto:** na página da injeção, o cabeçote simples e a boca da admissão ficam 60 a 70 mm longe do lugar do cabeçote detalhado, e o sensor de temperatura difere por isso (P102); acertar aqui.
**Junto (P106):** a caixa de ar entra no amortecedor e o coletor na junta da tampa (dois pares da lista em `lab/test/apoio/pares-por-dentro.ts`). O triângulo virabrequim, entrada e saída do câmbio parece girado uns 50° em relação à foto da p. 89 do manual de serviço da FI ABS: conferir junto com o lugar do motor.
**Ler:** P97, P98 e P99; nota de treinamento da FI USD, p. 36, 37, 39, 45 e 47; `lab/src/pecas/inj-caixa.ts`, `inj-viva.ts`, `injecao.ts`; `ref/blender/caixa_ar_ug2.py`; `lab/test/inj-vizinhos.test.ts`.
**Fazer:** medir o ângulo em duas figuras ou mais, com a faixa; conferir também o lugar do motor, que no 3D parece uns 3 cm acima e 1 cm à frente do desenho de lado, e decidir se ele entra aqui ou vira pendência própria; girar o conjunto junto, com a saída na boca do cabeçote; refazer duto, mangueira, cabos e câmeras; julgar de novo só a tampa com o duto.
**Pronto:** ângulo com fonte e faixa; duto sem o S, com o comprimento da foto (±10 %); tampa com média ≥ 3,5, ou o motivo na ficha; nenhuma exceção no teste dos vizinhos; seis perguntas, cortes e "Separar" conferidos em tela larga e no celular.
**Não fazer:** mudar a conta do consumo (E019); mover o motor sem medir o efeito nas outras páginas; chamar de medida.

## P102: sensor de temperatura na face de trás do cabeçote

**Feito (01/01/2027):** o sensor foi para a face de trás do cabeçote, à direita e abaixo da boca da admissão (UG2, prancha 2, item 7), no arrefecimento, na injeção e na moto inteira, com o fio até a central. As distâncias à boca são supostas (±10 mm). Na injeção a posição na moto ainda difere 60 a 70 mm, porque o cabeçote simples dali não está no lugar do detalhado (P101). Só verificação.

**Origem (01/01/2027):** visto na P99. A prancha 2 da UG2 mostra o sensor de temperatura do motor na face de trás do cabeçote; o modelo simples o desenha na frente.
**Ler:** prancha 2 da UG2; `arref.sensor_temperatura` em `lab/src/pecas/` e em `dados/catalogo/`; as páginas do arrefecimento, da injeção e a moto inteira.
**Fazer:** confirmar na prancha e no manual de serviço; pôr no lugar em todas as telas, com o fio; conferir textos e etiquetas que dizem onde ele fica.
**Pronto:** mesma posição em todas as telas, com a fonte na ficha; nada atravessa nada; testes passam.
**Não fazer:** mudar a conta do arrefecimento (E017).

## P103: filtro de gasolina em linha

**Feito (01/01/2027):** filtro em linha e duas mangueiras desenhados onde a prancha 41 da UG2 mostra, com ficha, vista própria e manutenção. **A dúvida continua, escrita na ficha:** o plano da UG2 manda trocar a cada 15.000 km, a prancha o desenha sem número, e o manual BR só o lista para a Dominar 250 e a 400. O DT171814 é da versão anterior, a confirmar (P117). Tamanho, lugar exato e caminho das mangueiras são supostos. Só verificação; laudo em `docs/lotes/conferencia-p103.md`.

**Origem (01/01/2027):** P65. O plano de manutenção da UG2 manda trocar o filtro a cada 15.000 km, e a prancha 41 desenha sob o tanque um cilindro com engates, sem número na lista. O 3D vai direto da bomba ao injetor.
**Ler:** P65 e P98; prancha 41 da UG2 (PDF p. 85 e 86); o texto do filtro no grafo e na ficha; `lab/src/pecas/inj-viva.ts` e `ref/blender/inj_tanque.py`. Pista da versão anterior: filtro DT171814.
**Dúvida a resolver primeiro:** o manual BR (PDF p. 67, itens 8 e 8a) lista o filtro em linha só para a Dominar 250 e a 400, e não para a NS200; o plano da UG2 o lista. Se a moto do dono não tiver o filtro, a pendência vira só acertar os textos.
**Fazer:** procurar foto e código (skill `referencias`); desenhar o filtro e os tubos no lugar que a prancha mostra; pôr em "O caminho da gasolina", em "Separar" e na ficha; ligar à página de manutenção.
**Pronto:** a gasolina passa pelo filtro no desenho; nada atravessa nada (`inj-vizinhos.test.ts`); código confirmado ou a dúvida escrita.
**Não fazer:** dar como da UG2 o código da versão anterior sem fonte.

## P104: pino das pastilhas traseiras

**Feito (01/01/2027):** o pino das pastilhas traseiras foi para o lugar dele na pinça (`lab/src/pecas/freio-t.ts`), com as duas travas, e perdeu o código 30 1910 38, que é do pino do garfo do mestre. Não tem número próprio nas pranchas: vem na pinça JR131883. Só verificação.

**Origem (01/01/2027):** P51. Em `lab/src/pecas/freio-t.ts`, o comentário e a fonte do `freio.t.pino` citam os itens 14 e 16 da prancha 37, que são o pino do garfo do cilindro mestre e a trava dele.
**Fazer:** conferir a peça na prancha 37 e no manual de serviço (PDF p. 258); corrigir código, ficha, nome e fonte; ver se a peça desenhada na pinça está no lugar certo, na página e na moto inteira; criar a ficha do outro pino, se faltar.
**Pronto:** cada pino com o seu código, lugar e fonte; testes passam.
**Não fazer:** mudar a conta do freio (E016).

## P105: detalhes do passo da ventoinha

**Feito (01/01/2027):** o termômetro marca os 98 °C do fato, o vento virou risco branco e o ar da ventoinha, flecha verde-água, com uma cor para cada coisa. Três de três juízes entenderam na primeira rodada (viram nomes de pastas, sem nada sobre a mudança). Ficaram duas críticas pequenas: o sentido do vento é pouco claro e falta a marca de desligar (92 °C). Só verificação.

**Origem (01/01/2027):** críticas dos juízes da P67: a temperatura de ligar não está marcada no termômetro; as setas do vento e as da ventoinha são iguais; o rosa marca roda, pá e giro ao mesmo tempo.
**Fazer:** marca da temperatura de ligar no termômetro, tirada do fato; vento e ventoinha com aspecto diferente; uma cor para cada coisa.
**Pronto:** juízes sem contexto dizem a que temperatura ela liga e o que é vento e o que é ventoinha; claro, escuro e celular conferidos.
**Não fazer:** setas sobre fios; texto que responda à pergunta do passo.

## P106: peças que se atravessam em "Peças por dentro"

**Feito (01/01/2027):** tela do óleo, termostato, escape, velas e bobinas foram para onde os manuais mostram, e fios e galerias ficaram livres; as distâncias exatas são supostas. De 176 pares que se tocavam ficaram 104, todos em `docs/lotes/pares-p106.md` com o motivo, e `lab/test/atravessam.test.ts` acusa par novo. 14 são erros que esperam a P101 (2), a P111 (10) e a P112 (2). Só verificação. (Os "254" da origem contavam os dois sentidos: eram 142 pares.)

**Origem (01/01/2027):** com as malhas do lote 2 da P91, os pares que se atravessam caíram de 417 para 254, mas ficaram à vista conflitos entre páginas que supuseram cada uma o seu lugar: a tela de óleo, a galeria de recalque e a do câmbio atravessam o tambor seletor; o tubo de escape simples atravessa o termostato, a tampa dele e a mangueira de derivação; as velas atravessam o comando; as bobinas, o corpo de borboleta.
**Ler:** P91 (lote 2); `lab/test/moto-por-dentro.test.ts` (`LONGE`); `lab/src/pecas/oleo*.ts`, `cambio*.ts`, `valv-viva.ts`, `arref-viva.ts`; manuais de serviço (cárter, bomba de óleo, tambor seletor, cabeçote).
**Fazer:** listar os 254 pares por script e separar encaixe de montagem, folga de desenho e erro; decidir cada erro pelo manual, e não pela página mais fácil de mudar; acertar a página do sistema e a moto inteira juntas; teste com a lista do que pode se tocar, e por quê.
**Pronto:** os quatro casos acima resolvidos ou com o motivo escrito; nenhum par novo sem estar na lista; páginas de óleo, câmbio, válvulas e arrefecimento conferidas; testes passam.
**Não fazer:** encolher peça para caber; mudar conta de experimento.

## P107: balança, amortecedor e pinhão em "Peças por dentro"

**Feito (01/01/2027):** balança, amortecedor e as peças deles entraram em "Peças por dentro" na posição da moto parada, e o pinhão é o da página do câmbio, com o passo da 520. Os arquivos da tela foram de 4,10 para 4,29 MB. Só verificação.

**Origem (01/01/2027):** a balança e o amortecedor têm malha (`susp-t-*.glb`) e nunca entraram nessa tela. O pinhão usa a forma da página do trem de força, porque o do câmbio estava pequeno para a corrente 520 (P82).
**Fazer:** pôr a balança, o amortecedor e as peças deles no lugar da moto parada, na ordem certa ao separar; depois da P82, usar o pinhão corrigido.
**Pronto:** clique, destaque e separação funcionam; nada atravessa a roda, a caixa de ar nem a corrente sem estar na lista da P106; arquivos da tela seguem leves.
**Não fazer:** mudar os fatos do monoshock (P05).

## P108: comprimir `detalhado/` e fixar o sorteio

**Origem (01/01/2027):** P100. O mesmo passo leva `lab/public/pecas/detalhado/` de 65,4 para 27,6 MB (na rede, de 39,0 para 18,7), com posição exata e erro de normal de até 0,006°. Não foi aplicado porque outros trabalhos estavam regravando arquivos dali.
**Fazer:** com nenhuma outra tarefa mexendo em `detalhado/`, rodar `node lab/ferramentas/glb.mjs comprimir lab/public/pecas/detalhado/*.glb` e, em `lab/`, `GERAR=1 npx vitest run test/moto-por-dentro.test.ts test/fichas-malhas.test.ts`. Em `lab/src/ui/moto-pedacos.ts`, sortear as amostras em ordem que não dependa da ordem dos triângulos no arquivo.
**Pronto:** todos os testes; cada página de sistema com imagem igual à de antes; regravar a casca não muda quais peças somem (teste).
**Não fazer:** arredondar a posição: com 0,009 mm de erro, 55 testes de colisão falham.

## P109: tensor, vista da boca

**Feito (01/01/2027):** tensor com sulco fundo entre a placa e as garras, canaleta do anel sem quinas quebradas, borda do flange em arco, furo do fundo de 9,2 mm e ponta de 14,4 mm (`valv_ug2.py`), julgado com a câmera da foto (`ref/blender/perspectiva_pecas.py`). Boca 3 a 0, média 3,67 contra 2,83 da P79; fundo 4,17 e de lado 3,50. **Não passou:** anel de trava sem degraus, 1 de 3 (P113). Só verificação; laudo `docs/lotes/conferencia-p109.md`.

**Origem (01/01/2027):** P79. Na vista da boca, os três juízes ainda acham as garras finas, e dois de três preferem a forma da P77.
**Ler:** `docs/lotes/conferencia-p79.md`; `tensor()` em `ref/blender/valv_ug2.py`; as seis fotos do JC101034.
**Fazer:** aprofundar o sulco entre a placa e as garras; limpar os degraus perto do anel; arredondar a borda do flange; rever o fundo (na foto os setores claros acabam em 9,2 mm de diâmetro, e o furo do modelo tem 10 mm por causa do tampão). Julgar com a câmera em perspectiva da foto (`ref/blender/comparar_perspectiva.py`), porque parte da diferença pode vir da imagem sem perspectiva.
**Pronto:** regra escrita antes; três juízes novos numa rodada; boca com maioria para a forma nova e média ≥ 3,5, ou o motivo na ficha; `tensor3d.test.ts` e `tensor-ficha.test.ts` passam.
**Não fazer:** inventar cota interna sem rotular; mexer nas outras peças do comando.

## P110: platô da embreagem em 3D

**Feito (01/01/2027):** a foto da prancha 17 mostra a face do motor, com o platô de pé sobre as torres (a sombra diz; seis juízes concordam). Platô refeito em `ref/blender/embreagem_plato_ug2.py`: centro saliente, colar, três pares de cavidades e torres fundidas à base. Face do motor 3,5 (antes 2,0), na segunda rodada; face das torres, sem foto, 2,83 de plausibilidade. Não achei foto melhor; alturas e torres são supostas. O limite de triângulos de "Peças por dentro" foi de 620 para 640 mil. Só verificação; laudo `docs/lotes/conferencia-p110.md`.

**Origem (01/01/2027):** P53. Os seis juízes dizem que a foto não mostra as torres altas do modelo (YJP88014): notas 2 na face das torres e 2,83 na do motor. A foto sugere colar grosso e fundo, borda em degrau e cinco ou seis cavidades.
**Fazer:** procurar foto melhor (skill `referencias`); decidir qual face a prancha 17 da UG2 mostra; rever as torres, que são supostas.
**Pronto:** média ≥ 3,5 ou o motivo na ficha; sem colisão, montada e separada; a tampa continua a mais externa na moto inteira.
**Não fazer:** mudar conta de experimento; extrudar contorno de foto.

## P111: linha da corrente, largura da balança e lugar do pivô

**Feito (01/01/2027):** corrente a 101 ± 4 mm do meio e pivô em 563; 401 mm; balança refeita por fora da corrente e da coroa (juízes: 3,67). Os 10 pares saíram da lista. Só verificação; mesmo laudo da P121.

**Origem (01/01/2027):** P106. A corrente a 105 mm do meio da moto e a largura da balança são supostas e não combinam: a balança entra 14,7 mm na coroa e 7,4 mm na corrente, que ainda passa na altura do pivô. A torre do silencioso e a mangueira do freio traseiro também cruzam a balança. São 10 dos 14 erros da lista.
**Ler:** `docs/lotes/pares-p106.md`; `lab/test/apoio/pares-por-dentro.ts`; P05 (monoshock); pranchas da balança, da roda traseira e do quadro na UG2; fotos do giro por trás e por baixo.
**Fazer:** achar a linha da corrente por fonte ou por foto com escala (pneu, cubo, coroa) e acertar a balança e o pivô com ela; desviar a mangueira e a torre.
**Pronto:** os 10 pares saem da lista ou ganham o motivo escrito; páginas do trem de força, da suspensão traseira e do freio traseiro conferidas; testes passam.
**Não fazer:** mudar os fatos do monoshock sem fonte nem a conta de experimento; encolher peça para caber.
**Da P122 (01/01/2027):** nas fotos do giro, com as câmeras novas, o pivô da balança fica a 401–405 mm do chão; no 3D está a 381.

## P112: tampa da bomba d'água e cilindro mestre dianteiro

**Feito (01/01/2027):** bomba d'água à frente da tampa da embreagem, por cinco parafusos; cilindro mestre 13 mm mais para fora. Os dois pares saíram. **Falta** a altura do mestre, que depende do guidão (P132). Sem juízes. Só verificação; `docs/lotes/bomba-mestre-p112.md`.

**Origem (01/01/2027):** P106. A tampa da bomba entra 6,7 mm na tampa da embreagem, e o cilindro mestre, 11,7 mm no tubo direito do garfo.
**Fazer:** acertar os dois lugares pelas fotos do giro e pelas pranchas da UG2.
**Pronto:** os dois pares saem da lista; páginas do arrefecimento, da embreagem e do freio dianteiro conferidas; testes passam.

## P113: tensor, acabamento

**Feito (01/01/2027):** garras, rebaixo, rasgos e giro de 30° aprovados, melhor que a P109 nas três vistas. **O anel de trava não passou** (0 de 3): ficou com um degrau pequeno (P134). Laudo em `docs/lotes/conferencia-p113.md`.

**Origem (01/01/2027):** P109. A forma já passou da meta nas três vistas; sobraram detalhes que os juízes apontaram.
**Ler:** `docs/lotes/conferencia-p109.md`; `tensor()` em `ref/blender/valv_ug2.py`; fotos 1 a 3 do JC101034.
**Fazer:** tirar os degraus nas pontas do anel de trava; arredondar os cantos das garras e levá-las a 2,4 mm; rebaixo inclinado ao lado da fenda; abrir em curva os rasgos do fundo; girar 30° a estrela e a chave, como na foto 2 (mexe no rasgo do parafuso, na ponta da mola e num teste).
**Pronto:** regra escrita antes; três juízes numa rodada, com o anel aprovado por maioria e nenhuma vista abaixo da P109; `tensor3d.test.ts` e `tensor-ficha.test.ts` passam.
**Não fazer:** inventar cota interna sem rotular.

## P114: embreagem, copos das molas e altura das torres

**Feito (01/01/2027):** as molas entram em copos: a foto da UG2 (prancha 17, item 9) mostra o lado dos dentes, com braços lisos, para 4 de 5 leitores sem contexto; copos de 8 mm supostos. **Não chegou à meta:** cubo 3,17 e platô 2,67 dos juízes (P130). Só verificação; laudo em `docs/lotes/conferencia-p114-p118.md`.

**Origem (01/01/2027):** P110. No cubo da Pulsar N250 (`YJR05011`), as molas entram em copos fundos voltados para o motor, e o disco de aço da UG2 (`YJR05012`) tem o mesmo código do da N250. Se o cubo da UG2 for igual, as molas assentam mais para dentro, a placa desce e as torres encurtam uns 10 mm, o que combina com a sombra da foto e com o parafuso de 22 mm.
**Ler:** `docs/lotes/conferencia-p110.md` e a lista "não lidos" do relatório, em `docs/fontes-sites.md`; a nota de treinamento da Pulsar 250; prancha 17 da UG2.
**Fazer:** decidir pela fonte; se confirmar, rever cubo, molas, placa, acionador e torres juntos, e julgar de novo.
**Pronto:** decisão escrita com a fonte; sem colisão com a manete solta, no meio e puxada; tampa a mais externa na moto inteira.
**Não fazer:** mudar o comprimento da mola (44,6 mm) nem conta de experimento; usar cota da N250 como se fosse da NS200.

## P115: tampa central, moldura da rabeta e aba do painel, acabamento

**Origem (01/01/2027):** P92, grupo A. Ficaram abaixo da meta de 3,5: aba do painel 2,67, moldura 3,0 e tampa central 3,33.
**Ler:** os scripts das três peças, `ref/blender/pele.py` e `chapas.py`; `docs/lotes/conferencia-p92-*.jpg`; `docs/lotes/regua-juizes.md`.
**Fazer, nesta ordem:** aba do painel (pernas em placas planas de canto vivo, pescoço largo, lábio da boca, degraus da borda); tampa central (vincos vivos na chapa do meio, bolso do parafuso da ponta fechado, raiz da lingueta); moldura (dentes dos engates, canal em V com fundo e parede).
**Pronto:** média ≥ 3,5 em cada uma ou o motivo na ficha; moto inteira regravada com a silhueta igual ou melhor; testes passam.
**Não fazer:** extrudar contorno de foto; logos.

## P116: lugar do motor

**Feito (01/01/2027), menos o câmbio:** motor no lugar lido em sete figuras, por uma origem só (`refTrem`): virabrequim a 377 mm do chão (era 396) e cilindro a 10° (era 20°). Válvulas, admissão, arrefecimento, óleo, elétrica e partida foram juntos; tampa do filtro com o duto em 3,53 (era 2,97), no limite da meta. O câmbio ficou de fora porque a distância entre os eixos dele varia de 36 a 59 mm nas figuras (P121). Só verificação; laudo em `docs/lotes/conferencia-p116.md`.

**Origem (01/01/2027):** P101 e P106. A figura de lado dá o virabrequim a 776 mm e 360 mm de altura, contra 772,6 e 396,3 no 3D, e o cilindro a 9°, contra 20°. O triângulo virabrequim, entrada e saída do câmbio está girado de 30 a 50° (foto da p. 89 do manual de serviço da FI ABS).
**Ler:** `docs/lotes/conferencia-p101.md` e `ref/blender/medir_admissao.py`; `docs/lotes/pares-p106.md`; P111; notas de treinamento e manual de serviço (motor de lado); fotos do giro, com a carcaça que já está na casca da moto.
**Fazer:** medir de novo em três figuras ou fotos ou mais, com a faixa, e comparar com a carcaça da casca; listar tudo o que depende do lugar (câmbio, óleo, embreagem, partida, válvulas, injeção, arrefecimento, elétrica, corrente, escape); mover o conjunto de uma vez, por uma origem só; refazer malhas, cortes, câmeras e textos. Depois, subir o teto da tampa do filtro, levar o duto a uns 27° com a curva entre as duas formas julgadas, e julgar de novo a tampa.
**Pronto:** lugar com fonte e faixa; nenhuma página com peça solta do lugar; lista dos pares que se atravessam igual ou menor; a distância do pinhão à coroa continua a da corrente de 108 elos; testes passam.
**Não fazer:** mudar conta de experimento; mover só uma parte; chamar de medida.

## P117: código e cotas do filtro em linha

**Feito (01/01/2027):** dúvida mantida. O DT171814 é vendido novo para a NS 200 FI, sem citar a UG2, e nenhum anúncio traz cota. Só a concessionária, pelo chassi, ou olhar debaixo do tanque resolve.

**Origem (01/01/2027):** P103. Os anúncios do Mercado Livre México e do eBay recusaram o acesso sem navegador; os endereços estão em `docs/fontes-sites.md`.
**Fazer:** abrir os anúncios no navegador de verdade, sem contornar CAPTCHA; registrar código, versão e cotas; acertar a ficha e o tamanho do desenho.
**Pronto:** código da UG2 confirmado, ou a dúvida mantida com o que se achou.

## P118: embreagem assistida e deslizante em 3D

**Feito (01/01/2027):** rampas no platô e no cubo, com o sentido preso ao giro por teste; passos 8 e 9, controle "Quem empurra quem" e três situações em `#F5-TREM/rampas`; Aula 7, glossário e fichas ligados. Três de três juízes sem contexto explicam acelerar e reduzir só pelas telas. Ângulo, folga e afastamento supostos, ditos na tela e sem número: as fotos do cubo YJP88009, achadas na P130, mostram as rampas dele e confirmam o sentido; as do platô seguem a Dominar 400, rotulada. Conferido no navegador em 1200, 390 e 360 px, claro e escuro.

**Pedido do dono (01/01/2027):** nenhuma tela mostra o mecanismo funcionando. Hoje só a Aula 7 o explica, em texto ("Embreagem deslizante (slipper)"); `#F5-TREM/embreagem` e a E013 apenas o citam e dizem que as rampas não foram desenhadas.
**Divergência resolvida (01/01/2027):** o dono testou a moto dele, UG2 2026/27, e ela tem as duas funções. Bate com o manual do proprietário de outubro de 2026 (`Pulsar_NS200_JL31.pdf`, p. 38 do PDF: "Assist & Slipper", manete leve, sem tranco ao reduzir, leve pulsação na manete é normal). A ficha de 2025 (`MU Pulsar 200 NS FI ABS UG2 2025.pdf`) só cita a "Slipper Clutch"; não se sabe se a de 2025 já era assistida. O texto da Aula 7 já foi corrigido.
**Ler:** P52, P53, P110 e P114; `docs/lotes/conferencia-p110.md` (cubo da N250 e conjunto da Dominar 400, da mesma família); `lab/src/pecas/embreagem.ts`, `lab/src/ui/embreagem/`; skills `mecanismo-vivo` e `referencias`.
**Fazer, no mesmo trabalho da P114 e depois dela** (o cubo e as molas certos vêm antes das rampas):
1. Procurar foto das rampas no cubo e no platô (NS200 UG2; senão, a mesma família, rotulada).
2. Desenhar as rampas dos dois lados e pôr três situações na página da embreagem: acelerando (a força do motor sobe a rampa e aperta os discos), reduzindo de uma vez (a roda empurra, a outra rampa afasta o platô e os discos patinam) e manete puxada. Um controle do sentido e do tamanho do torque, com o afastamento ampliado e dito.
3. Pelo menos uma pergunta no roteiro, com vista de perto das rampas, e o que o piloto sente: manete leve, sem tranco, leve pulsação.
4. Ligar com a Aula 7 (`comum/assuntos.js`), trocar a nota da página que diz que as rampas não foram desenhadas, e pôr os termos no glossário.
**Pronto:** três juízes sem contexto explicam, só pela tela, o que acontece ao acelerar e ao reduzir de uma vez (regra escrita antes, maioria para passar); nada se atravessa nas três situações nem ao separar; celular, claro e escuro conferidos; testes passam.
**Não fazer:** inventar ângulo, força ou torque de escape: sem fonte, é desenho rotulado como suposto e sem número; mudar a conta da E013; passar peça da N250 ou da Dominar 400 por peça da NS200.

## P119: peças amassadas na moto inteira

**Pedido do dono (01/01/2027):** em `#MOTO`, separada a 100 %, a placa levantadora, o cubo, os discos de aço e o platô tinham detalhes grosseiros, bem diferentes das fichas.
**Feito (01/01/2027):** a forma estava a menos de 0,3 mm da ficha; o errado era a direção da luz. O alívio tirava os chanfros finos e guardava as normais deles, e as faces planas ficavam com a luz torta (97 % da área da placa levantadora, 89 % do cubo). O peso que devia impedir isso estava na unidade errada. `lab/test/apoio/aliviar.ts` agora refaz as normais depois do alívio e usa o peso certo; vale para todas as peças que vêm de malha. Os arquivos de `pecas/moto/` foram de 4,6 para 5,4 MB, e o limite, de 5 para 6. Teste novo em `moto-por-dentro.test.ts`. Comparação em `docs/lotes/conferencia-p119.jpg` (antes, depois e ficha). Só verificação.

## P120: endereço que guarda a visão da moto inteira

**Feito (01/01/2027):** o endereço de `#MOTO` e de `#MOTO/<peça>` guarda a visão (câmera, modo, cor, separação, transparência, foco e foto), com o botão "Copiar link desta visão". A conta está em `lab/src/ui/moto-visao.ts`; testes em `moto-visao.test.ts`, `moto-endereco.test.ts` e, no Chrome, `tests/moto-endereco.mjs`. Conferido no Chrome em 1300 e 390 px: câmera a 0,00 mm e imagem igual em sete visões, colar, voltar, endereço estragado e copiar. Não guarda tema, tamanho da janela nem tela cheia.

**Pedido do dono (01/01/2027):** `#MOTO/p36.6` já leva a uma peça, mas quem abre `#MOTO`, gira e entra em "Peças por dentro" continua com o mesmo endereço. Ele quer mandar o endereço do que está vendo, no lugar de um print, inclusive para relatar erro.
**Ler:** `lab/src/ui/moto.ts` (câmera, `modo`, `cor`, `comparando`, `foco`, `esconder`, controles `op` e `ex`, tela cheia); `lerRota` e `abrir` em `lab/src/main.ts`; `tests/moto-cheia.mjs`, `tests/navegacao.mjs`, `tests/assuntos.mjs`.
**Fazer:**
1. Quando a cena para (e não a cada quadro), escrever a visão no endereço, depois da rota: posição e alvo da câmera, modo, cor, separação, transparência, "esconder o que tapa" e o ponto em foco, e a foto, se estiver comparando. Só entra o que difere do que a tela já abre, com poucas casas, em formato curto e legível. Trocar o endereço sem recarregar a página e sem encher o botão "voltar" do navegador.
2. Ao abrir um endereço com visão, montar a tela igual, sem o voo de entrada por cima. Vale com peça em destaque (`#MOTO/u17.5` mais a visão) e sem. As malhas chegam depois: a câmera guardada não pode ser deslocada quando elas chegam.
3. Colar outro endereço de visão na mesma aba também funciona.
4. Um botão "Copiar link desta visão" junto de "Tela cheia", também no celular e em tela cheia, com aviso de copiado; sem permissão para copiar, mostrar o endereço para seleção.
5. Endereço estragado ou com valor fora do limite abre a tela normal, sem erro.
**Pronto:** `#MOTO` e `#MOTO/<peça>` de hoje continuam iguais; teste de ida e volta (visão → endereço → visão) com a câmera a menos de 1 mm e tudo o mais igual, montada, separada, com e sem peça; teste de endereço estragado; duas capturas, da tela original e da aberta pelo endereço, iguais na mesma janela; proporção de janela diferente mostra o mesmo ponto no centro; celular, claro e escuro conferidos; `AGENTS.md` diz como abrir e fotografar um endereço desses; testes passam.
**Não fazer:** guardar qualquer dado da pessoa ou do aparelho no endereço; mudar câmera, limites ou gestos; estender às páginas de sistema (`#F5-…`), que fica para outra pendência se esta agradar.

## P121: triângulo do câmbio

**Feito (01/01/2027):** pinhão em 636; 406 mm e eixos do câmbio a 47 mm (eram 62), por três caminhos que concordam em 13 mm; câmbio, embreagem e corrente movidos juntos, com os 643,8 mm do pinhão à coroa mantidos. E010, E011 e E015 dizem o que mudou (falta de corrente: de 16 para 1,4 mm). Juízes: 3,5. Só verificação; `docs/lotes/cambio-corrente-p121.md`.

**Origem (01/01/2027):** P116. Nas figuras o pinhão fica a 623–637 mm à frente do contato traseiro e 402 mm do chão; no 3D, a 643 e 346. A distância entre os eixos do câmbio varia de 36 a 59 mm nas figuras, fraca demais para mover.
**Ler:** `docs/lotes/lugar-motor-p116.md`, `docs/lotes/conferencia-p116.md`; P111; `trans.angulo_balanca` em `dados/fatos.json` (0,06 rad; lido, uns 0,15).
**Fazer:** achar medida melhor (carcaça aberta de frente, dentes e módulo das engrenagens, anúncio com cota); decidir pela regra da P116; se mover, levar câmbio, seletor, pinhão, corrente e balança juntos, e dizer o que muda em cada experimento que usa o ângulo.
**Pronto:** lugar com fonte e faixa, ou o motivo de não mover; a distância do pinhão à coroa continua a da corrente de 108 elos; experimentos com a mudança escrita; testes passam.
**Não fazer:** mudar conta de experimento sem dizer; chamar de medida.

## P122: casca alta em relação às rodas

**Feito (01/01/2027):** a casca estava alta só dos lados, por erro de elevação das câmeras guardadas: quadro, abas, quilha, radiador e tampas laterais desceram 10,5 mm, a tampa do magneto 15 e o escape 16,5 (`ref/blender/casca_lugar.py`); tanque, rabeta e topo do banco ficam. Motor de dentro e carcaça: de 20 para 4,6 mm em altura; silhueta de 0,9126 para 0,9173; três juízes às cegas preferiram a nova (retoques finais não julgados de novo). Só verificação; laudo em `docs/lotes/altura-casca-p122.md`.

**Origem (01/01/2027):** P116. Quadro e carcaça da casca estão 14 a 20 mm altos em relação às rodas, e o motor de dentro aparece até uns 20 mm abaixo da carcaça de fora.
**Fazer:** depois da P94, medir nas fotos do giro e acertar o que for da casca, sem perder a silhueta.
**Pronto:** motor de dentro e carcaça de fora a menos de 8 mm um do outro, ou o motivo; silhueta por foto igual ou melhor; testes passam.

## P123: caixa de ar, acabamento

**Feito (01/01/2027):** tampa e duto refeitos com a câmera corrigida; juízes 3,68 (antes 3,43 na mesma rodada). O rebaixo e o tubo curto ficam, com o motivo: o olhal do amortecedor está fora do lugar no 3D, e não a parede da caixa (P137). Só verificação; `docs/margens.md`.

**Origem (01/01/2027):** P116. Rebaixo junto ao olhal do amortecedor e tubo 7 mm mais curto são supostos; juízes ainda apontam tampa estreita vista de cima, nervuras da aba quase sumidas, colar liso e anéis rasos (3,53).
**Fazer e pronto:** tirar o que é suposto com foto ou cota; acertar os quatro pontos; nota dos juízes maior que 3,53, ou o motivo na ficha.

## P124: nomes de peça fora do quadro

**Feito (01/01/2027):** bomba d'água, vista por cima e radiador inteiros na tela, com teste da peça inteira (`vistas-inteiras.test.ts`).

**Feito (01/01/2027):** os três nomes ("Embreagem", "Roda traseira", "Três fios") cabem no quadro e saíram das exceções. **Falta:** os dois enquadramentos vistos depois (bomba d'água em `#F5-ARREF` e "Pistão" em `#F5-OLEO`).

**Origem (01/01/2027):** teste de câmera da P116. "Embreagem", na vista do câmbio (6 % para fora); "Roda traseira", no semáforo (3 %; 55 % no celular); "Três fios", no alternador de frente (13 %; 35 % no celular). Já era assim antes da P116.
**Mais dois, vistos nas telas da P116:** em `#F5-ARREF`, passo 1, a bomba d'água passa do fundo da área livre, atrás dos leitores; em `#F5-OLEO`, passo 5, o nome "Pistão: encostado" fica atrás do manômetro (a página pode declarar o manômetro em `pg.margem.quadros`, como a da injeção faz com a lente).
**Fazer e pronto:** o ponto de cada nome dentro do quadro, na tela larga e no celular, e as três exceções fora de `lab/test/vistas-motor.test.ts`.

## P125: traseira do tanque interno

**Feito (01/01/2027):** gancho e prisioneiros de trás já não entram na capa; a escala confere pelo volume (12,16 L para 12 L). Resta um par: as orelhas da ponte entram 1,2 mm nas presilhas, onde as duas se prendem; motivo em `docs/margens.md`. Só verificação.

**Origem (01/01/2027):** P94. Os suportes de trás do tanque entram 5,0 mm na capa e os prisioneiros 1,1 mm; a escala do tanque pode errar 4 %, uns 15 mm ali atrás.
**Fazer:** achar foto ou cota que prenda a escala da traseira; acertar suportes e prisioneiros no tanque, e não na capa. Se sobrar tempo, na capa: aresta do lado mais viva, painel preto mais saliente, degrau dos assentos mais nítido.
**Pronto:** nenhuma parte do tanque entra na capa, ou o motivo; lugar da bomba e da mangueira iguais; testes passam.

## P126: direção por dentro, em 3D

**Feito (01/01/2027):** `#F5-DIRECAO` no ar, com sete perguntas, corte, separação, folga da porca, batentes e trail no chão, com a conta do E009. Na UG2 os rolamentos são de esferas em gaiola (prancha 25); cáster e trail continuam os da carburada, e as fotos da UG2 (25° ± 1,5°; 78 a 98 mm) não os contradizem nem confirmam ao milímetro. Forma 3,75; três juízes entendem as cinco perguntas só pelas telas, na 2ª rodada. Conferido no navegador em 1200 e 390 px. Só verificação; supostos e não achados em `docs/lotes/conferencia-p126.md`.

**Pedido do dono (01/01/2027):** primeira de três, com a P127 e a P128. Hoje há só formas simples (`direcao.coluna`, `direcao.rolamentos`, mesas, `garfo.tubos`, `direcao.guidao`), o E009 (cáster e trail) e a manutenção (`proc.folga_direcao`, porca a 49 N·m, graxa).
**Conferir primeiro:** na UG2, o tipo dos rolamentos (esferas soltas, em gaiola ou roletes cônicos), os códigos, os batentes e a trava; e se o cáster de 26° e o trail de 85 mm, que são do manual da carburada (garfo convencional), valem para ela (garfo invertido). Sem fonte da UG2, dizer de qual versão veio, como manda a ordem das fontes.
**Ler:** `experimentos/E009-geometria-de-direcao.md`, `lab/src/modelos/direcao.ts`; `proc.folga_direcao` em `dados/grafo.json`; `dados/manutencao/suspensao.json` e `rodas_guidao.json`; pranchas 25, 38 e 39 da UG2; `docs/molde-pecas.md`; skills `mecanismo-vivo` e `referencias`.
**Fazer:**
1. Peças principais em 3D por foto: coluna com a mesa inferior, mesa superior, pistas e rolamentos, porca de ajuste, porca ou parafuso de cima, guarda-pó e o tubo da caixa de direção do quadro. Inventário por juiz sem contexto e julgamento às cegas, pela regra do projeto.
2. Página no molde de sistema, `#F5-DIRECAO`, com corte, vista explodida reversível e roteiro em perguntas: o que gira e o que fica parado; por que dois rolamentos; folga certa, frouxa e apertada demais, com o que se sente no guidão em cada uma; batentes; e o trail desenhado no chão, que muda ao esterçar.
3. Controle do esterço, com a conta do E009 (a mesma função, sem conta nova), e o procedimento da folga em "Desmontar".
4. Ligar com a Aula 16, o E009, a manutenção e as fichas em `comum/assuntos.js`; menu de Peças.
**Pronto:** dúvida dos rolamentos e da geometria resolvida ou escrita na ficha; três juízes sem contexto explicam, só pela tela, para que servem os rolamentos e como se percebe folga e aperto; nada se atravessa de batente a batente nem ao separar; celular, claro e escuro conferidos; testes passam.
**Não fazer:** inventar tamanho de folga, torque de esterço ou ângulo do batente como medida (o do E009 é calibrado pelo raio de giro, e continua dito assim); mexer na casca da moto.

## P127: aula "Quadro e direção"

**Feito (01/01/2027):** Aula 17, `aulas/17-quadro-e-direcao.html`: sete passos num desenho só, com as contas do E008 e do E009 e seis perguntas. A Aula 16 passou de 111 para os 85 mm de trail do manual. Seis juízes sem contexto acertaram as sete perguntas pelo texto e por imagens (2ª rodada: texto 3,67, desenho 3,33; os últimos acertos não foram julgados). Conferida no navegador em 1200 e 390 px, claro e escuro. Só verificação; laudo em `docs/lotes/conferencia-p127.md`.

**Pedido do dono (01/01/2027):** segunda das três; depois da P126, para levar à página dela.
**Ler:** `aulas/16-suspensao.html` (parte de geometria, para não repetir), `aulas/08-transmissao-final.html` como modelo de tamanho, `aulas/lesson.js`, `comum/assuntos.js`; E001, E009 e E010; manuais: "Perimeter type, pressed steel" (carburada), "Bastidor perimetral" (FI ABS) e "Tipo Perimetral" (UG2).
**Fazer:** aula nova no padrão das outras, com esboço antes e desenho próprio que se mexe: o que o quadro segura; perimetral (*Perimeter Frame*) comparado com berço e treliça, com as vantagens e as fontes listadas na P128; por onde a força passa ao frear, acelerar e passar num buraco; caixa de direção, cáster e trail; por que a moto se equilibra andando (efeito do trail, do giro das rodas e de quem pilota, sem dar um só como causa); cuidados e sinais de quadro torto ou de direção com folga. Perguntas no fim, glossário e ligações de assunto.
**Pronto:** os textos de geometria da Aula 16 e da aula nova não se contradizem; três juízes sem contexto respondem às perguntas só pela aula; cada número com fonte e versão; `tests/assuntos.mjs`, `navegacao.mjs` e `tema.mjs` passam; celular, claro e escuro conferidos.
**Não fazer:** dar rigidez em número (o manual da versão anterior só diz "3 vezes mais rigidez lateral" que outro quadro: citar como frase do fabricante); setas soltas sobre o desenho sem peça que as explique.

## P128: quadro em 3D, sozinho

**Feito (01/01/2027):** página `#F5-QUADRO` com o contorno perimetral, oito perguntas, as situações (frear, acelerar, lombada na frente e atrás), vantagens com fonte e o preço; quadro na ficha `u25.1` e na moto inteira. Forma: 3,5 de três juízes às cegas. Só pela tela: três juízes acertaram tudo; depois disso só etiquetas e legenda mudaram, sem juízes novos. **Nenhuma foto do quadro nu foi achada:** a forma vem de desenhos do fabricante e das fotos da UG2 com o motor montado. Espessura, interior das vigas e lado direito são supostos. Só verificação; `docs/lotes/referencias-p128.md` e `docs/margens.md`.

**Pedido do dono (01/01/2027):** terceira das três. Espera a P122 (altura do quadro na casca), a P121 com a P111 (pivô da balança) e a P127 (as forças que ele vai mostrar).
**Tipo do quadro (pedido do dono, 01/01/2027): perimetral (*Perimeter Frame*).** A página diz o nome nos dois idiomas, mostra por que se chama assim (duas vigas saem da caixa de direção, passam pelos lados do motor e chegam à região do pivô da balança) e explica as vantagens.
- **Que é perimetral:** "Tipo Perimetral" (`MU Pulsar 200 NS FI ABS UG2 2025.pdf`, p. 11 do PDF; é o documento da UG2); "Bastidor perimetral" (manual de serviço da FI ABS, p. 22 e 28); "Pressed steel, Perimeter type" (carburada, p. 18: o aço estampado só tem essa fonte, então rotular).
- **Vantagens que a Bajaj afirma** (versões anteriores à UG2; citar como frase do fabricante, não como medida): "3 veces más rigidez lateral" que o quadro da Pulsar 220, com bom manejo em alta velocidade e giros precisos (FI ABS, p. 24); quadro rígido para alta velocidade e resistência estrutural superior (FI ABS, p. 26); boa rigidez e estabilidade (`Training Notes pulsar ns200.pdf`, p. 17); com a balança, o escape sob o motor e o monoamortecedor, melhor distribuição de peso e centro de gravidade (`Training note 200NS.pdf`, carburada, p. 4: mérito do conjunto, não só do quadro).
- **Por que funciona** (fontes abertas em 01/01/2027, em `docs/fontes-sites.md`: página da Bajaj sobre a NS125 e Wikipédia): o caminho quase direto entre a caixa de direção e o pivô ajuda a manter as duas rodas alinhadas quando a moto freia, acelera e faz curva; as vigas afastadas resistem melhor à torção; o motor fica entre elas.
- **O outro lado** (também geral, a conferir): ocupa largura junto aos joelhos e pode dificultar o acesso ao motor. Dizer, para não virar propaganda.

**Ler:** ficha `u25.1` (52JL1045, 4 fotos com o motor montado) e `p27.1`; prancha 25 da UG2; `lab/public/pecas/detalhado/susp-t-quadro.glb`; quadro da casca em `ref/blender/casca_ug2*.py`; laudos da P116 e da P122; skills `referencias` e `mecanismo-vivo`.
**Fazer:** procurar fotos do quadro nu por três ângulos ou mais; modelar quadro e subchassi, com a caixa de direção da P126; marcar onde prendem motor, balança, amortecedor, apoios, tanque e banco; mostrar o contorno perimetral e as vantagens dele, ligadas ao desenho; página ou vista com três situações (frear, acelerar, buraco) que acendem o caminho da força, com a mesma explicação da aula; pôr na ficha e na moto inteira, no lugar do trecho simples.
**Pronto:** três juízes sem contexto dizem, só pela tela, que o quadro é perimetral, por quê, e duas vantagens; cada vantagem com a fonte e a versão; pontos de fixação a menos de 5 mm dos lugares do motor, do pivô e do amortecedor já no 3D, ou o motivo; juízes às cegas com média de 3,5 ou mais, ou o motivo na ficha; nenhum par novo de peças que se atravessam; testes passam.
**Não fazer:** calcular rigidez, tensão ou deformação (sem espessura dos tubos nem valor publicado para conferir); se só houver foto com o motor montado, dizer que partes foram supostas.

## P129: acertos da casca vistos na P122

**Origem (01/01/2027):** P122. A comparação com a foto em `#MOTO` ainda usa as câmeras antigas, ajustadas pela própria casca; as novas saem dos pneus e da carroceria e existem para oito fotos.
**Fazer:** achar as câmeras das seis fotos que faltam e trocar na página; tampas laterais (ponta de baixo uns 10 mm baixa, peça uns 8 mm para trás); parafuso lateral da capa (uns 52 mm à frente do lugar); para-lama dianteiro (10 a 14 mm alto) e copo do freio traseiro (uns 10 mm alto).
**Pronto:** comparação com a foto melhor ou igual em cada uma das 14; cada peça dentro da faixa da medida; notas das formas mantidas, ou julgadas de novo se a malha mudar; testes passam.
**Da P121 (01/01/2027):** a casca ainda guarda balança, amortecedor e mestre antigos; refazer com o `dados/casca-ug2-encaixes.json` novo.
**Da P131 e da P132 (01/01/2027), linhas para a casca trocar:** em `casca_ug2_detalhe.esticador`, usar `esticador_corrente` (`ec.contorno(cz)`, `ec.raio`, `ec.ponto(g, r, cz)`, graus `ec.grau(n)` de 10 a 49) e tirar o pino próprio; em `casca_ug2_pecas.py`, `guidao`: `tubo([G(0.088), G(0.143)], 0.0195, 24)`; `mestre`: origem (1,0069; −0,1780; 1,0435), girada com a barra, eixo Y do arquivo (0,2437; 0,9689; 0,0437). A forma do esticador não pode mudar: o dono diz que está certa.

## P130: cubo e platô da embreagem, acabamento

**Feito (01/01/2027):** cubo refeito pelas fotos do próprio YJP88009 (3,67) e platô com bolsos fundos atrás das torres (3,5, no limite). As fotos confirmam o sentido das rampas do cubo; ângulo, e as rampas do platô, seguem supostos. Moto inteira com 625 mil triângulos. Só verificação; laudo em `docs/lotes/conferencia-p130.md`.

**Origem (01/01/2027):** P114. Cinco de seis juízes acham a aba do cubo larga demais (na foto os dentes chegam quase à borda); as cavidades do platô são rasas e regulares demais, e o centro sai demais da aba. Cubo 3,17 e platô 2,67.
**Fazer:** rever a aba contra o diâmetro dos discos; aprofundar as cavidades pela foto; procurar a nota de treinamento da Pulsar 250 e as fotos da N250, para a profundidade dos copos e as rampas.
**Pronto:** juízes às cegas em 3,5 ou mais, ou o motivo na ficha; os testes das rampas e das peças que se atravessam continuam passando; E013 igual.

## P131: esticador da corrente errado fora da casca

**Feito (01/01/2027):** caracol também na suspensão, no trem de força, no catálogo e nas peças por dentro, com pino no braço e calço por dentro; teste acusa se a forma se separar da casca. Juízes 3,5 (antes 1). Conferido no navegador nos endereços do relato. Falta a casca chamar o módulo único `ref/blender/esticador_corrente.py` (P129). Só verificação; `docs/lotes/conferencia-p131.md`.

**Relato do dono (01/01/2027):** só está certo na moto montada (`#MOTO/p28.9?modo=moto&sep=0&foco=0,-0.063,0.3069&cam=0.089,-0.3486,0.2202&alvo=-0.0026,-0.0741,0.2809`). Está errado em:
- peças por dentro: `#MOTO?modo=dentro&cam=-0.1773,-0.5943,0.4119&alvo=0.2279,0.3476,0.1156`;
- catálogo: `#CAT/p28.9` (e o esquerdo, `p28.8`);
- trem de força e embreagem: `#F5-TREM` (aparece no passo 10, com a roda).

**Causa (conferida nas telas e no código em 01/01/2027):** há dois desenhos. A P69 refez o da casca em caracol, pelo anúncio (`esticador` em `ref/blender/casca_ug2_detalhe.py`). As peças `esticador_e` e `esticador_d` de `susp-t-balanca.glb` continuam a gota com furos redondos da P40 (`ref/blender/susp_t_ug2.py`), e esse arquivo abastece as três telas, mais `#F5-SUSPT`. Os furos vêm do desenho do catálogo; nem o anúncio nem a moto do dono os têm.
**Ler:** P69 (item f) e `docs/lotes/conferencia-p69.md`; as duas fotos `JL122001-esticador-ml-*.webp`; prancha 26 da UG2, itens 8, 9 e 13; `lab/src/ui/suspt/`, `lab/src/ui/embreagem/cena.ts`; `lab/test/roda-vizinhas.test.ts` e `roda-t3d.test.ts`.
**Fazer:**
1. Um desenho só: contorno e raios numa função única, usada pela casca e por `susp_t_ug2.py`.
2. Refazer `esticador_e` e `esticador_d` como sólidos em caracol, com a garra, os riscos em leque e a borda ondulada. Um é o espelho do outro (marcas L e R). Os números da escala entram se couberem no peso do arquivo; se não, dizer na ficha.
3. Conferir o encosto: a borda do caracol apoia no pino da balança, que precisa existir em `susp-t-balanca.glb`. Conferir também o calço (`p28.13`), hoje um losango suposto.
4. Textos: a função nas fichas passa a dizer como ajusta (girar o caracol contra o pino empurra o eixo para trás; os dois lados na mesma marca); trocar a nota "pelos desenhos da balança" e pôr as fotos do anúncio como origem da forma.
5. Refazer os gerados (fichas, moto por dentro, pares que se atravessam) e o modelo simples das duas fichas.

**Pronto:** as quatro telas do relato e `#F5-SUSPT` mostram o mesmo caracol, no computador e no celular; teste que falha se a forma da casca e a da balança se separarem de novo; garra e pino do lado certo nos dois lados da moto; juízes às cegas contra a foto com 3,5 ou mais, ou o motivo na ficha; nenhum par novo de peças que se atravessam; testes passam.
**Não fazer:** mudar a casca, que o dono diz estar certa; mudar a conta do recuo do eixo (`lab/src/modelos/corrente.ts`); chamar de medida: o tamanho vem de proporção de foto de anúncio.

## P132: direção, o que ficou da P126

**Feito (01/01/2027):** guidão, punhos, manetes, cabos e cilindro mestre por uma origem só (`BARRA`, em `lab/src/pecas/freio-d.ts`), a menos de 1 mm da barra da casca; pista e porca em 4,0. **Não achados:** batente do quadro, pino da trava, medidas dos rolamentos, cáster e trail da UG2. Com o guidão virado, cabos e mangueira não foram conferidos. Só verificação; `docs/lotes/conferencia-p132.md`.

**Origem (01/01/2027):** P126.
**Fazer:**
1. Em `#MOTO`, peças por dentro: guidão simples, manete e cilindro mestre ficam uns 15 cm abaixo do guidão da casca; levar o conjunto ao lugar, com a malha `direcao-guidao.glb`. Conferir antes o que a P112 mudou no cilindro mestre.
2. Pista do rolamento (3,33 dos juízes) e as roscas da coluna e da porca.
3. Procurar fonte para o batente do quadro (serve à P128), o pino da trava, as medidas dos rolamentos e o cáster e trail da UG2.

**Pronto:** guidão de dentro e da casca a menos de 10 mm, com cabos e mangueiras ligados; nenhum par novo de peças que se atravessam; pista em 3,5 ou mais, ou o motivo na ficha; cada fonte achada registrada, ou a busca escrita; testes passam.
**Atenção:** a moto inteira está perto do limite de 640 mil triângulos (638 mil na conta da P126): peça nova precisa aliviar outra que fique escondida.

## P133: rigidez da mola do garfo, um valor só

**Feito (01/01/2027):** as duas contas usam o par de pernas, e eram suposições diferentes; agora 14 N/mm nas duas (faixa de 9 a 22, suposto), com teste que acusa divergência. Na Aula 16 o mergulho a 6 m/s² vai de 23 para 45 mm; o E009 não muda. Constante publicada não achada.

**Origem (01/01/2027):** P127. A Aula 16 usa 28 N/mm e o E009 usa 14 N/mm, os dois supostos. Um pode ser por perna e o outro o par: conferir antes de mudar.
**Fazer:** ver o que cada conta entende por esse número; procurar fonte (manuais, anúncio da mola); guardar um fato só, com a faixa, e usá-lo nos dois lugares, no TypeScript e no Python.
**Pronto:** aula e experimento com o mesmo valor, ou a diferença explicada nos dois; casos e testes refeitos; o caderno do E009 diz o que mudou no resultado.

## P134: degrau do anel do tensor e lado da aba do cubo

**Feito (01/01/2027):** anel do tensor limpo para três juízes de três. Cubo: copos com parede do lado da aba, 3,1 (antes 2,57 na mesma rodada), ainda abaixo dos 3,5; motivo na ficha. Só verificação.

**Origem (01/01/2027):** P113 e P130.
**Fazer:** tirar o degrau do anel de trava sobre a garra esquerda; no cubo, paredes dos copos e dentes em trapézio do lado da aba (3,33).
**Pronto:** anel aprovado por maioria de três juízes; lado da aba em 3,5 ou mais, ou o motivo na ficha; rampas, pares que se atravessam e testes iguais.

## P135: o que ficou da P121, da P111 e da P112

**Feito (01/01/2027), com dois itens abaixo da regra:** a causa do aperto era a bomba de óleo no lugar errado; a troca saiu da cesta e da bomba (cinco pares a menos). Saída do radiador a 32 mm do miolo (fotos: 29 e 35), nota 4,0; balança 3,5. **Não passam:** face do emblema da tampa a 157 mm (eram 166; fotos, 143 ± 7), porque a corrente do comando não deixa entrar mais; troca e tambor, 3,0 (eram 1,67). Só verificação; `docs/lotes/conferencia-p135.md`.

**Origem (01/01/2027):** relatório das três; laudos `cambio-corrente-p121.md` e `bomba-mestre-p112.md`.
**Fazer:** tampa da embreagem (face do emblema a 143 ± 7 mm do meio nas fotos, 164 a 167 no 3D); mecanismo de troca (a chapa entra 5,9 mm na cesta da embreagem; trinco a 0,9 mm da cesta e a 2,0 da bomba de óleo); saída de baixo do radiador (15 a 20 mm abaixo da foto); reforços e curva da balança, e topo do tambor em degraus, apontados pelos juízes.
**Pronto:** cada peça dentro da faixa da medida, ou o motivo; nenhum par novo de peças que se atravessam; páginas que as usam conferidas; juízes em 3,5 ou mais onde a forma mudar; testes passam.

## P136: quatro peças da casca em 3,0

**Origem (01/01/2027):** P91, lotes 3 e 5.
**Fazer:** achar foto da peça solta do para-lama de trás (DT181416), do cilindro mestre de trás e do suporte esquerdo do garupa; refazer as três e a capa da corrente (JL181205) pelos motivos escritos nas fichas.
**Pronto:** 3,5 ou mais em cada uma, ou o motivo na ficha; silhueta das 14 fotos igual ou melhor; nada entra em roda ou pneu; testes passam.

## P137: lugar do olhal de cima do amortecedor

**Origem (01/01/2027):** P123. Na foto de uma NS200 indiana sem o tanque (`DT581064-tanque-fora-duto-yt-1.jpg`), o olhal pende de um suporte atrás da travessa do quadro, e a travessa passa atrás da caixa de ar. No 3D, ele fica dentro da parede da caixa, que por isso tem um rebaixo que a peça não tem.
**Ler:** P116, P121 e P128 (`docs/lotes/referencias-p128.md`: olhal em (499,3; 694,5), travessa em (522; 717)); fatos `monoshock.*`; E010.
**Fazer:** decidir pelas fotos se sai do lugar o olhal ou a caixa inteira; mover um deles; refazer a conta da E010, se for o olhal; tirar o rebaixo e devolver os 7 mm do tubo de ligação.
**Pronto:** caixa com a parede lisa da foto; nenhum par novo de peças que se atravessam; E010 com o antes e o depois; testes passam.
