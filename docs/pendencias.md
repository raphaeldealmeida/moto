# Pendências: runbook por código

Regras gerais em `AGENTS.md`. Para executar: "faça a P10.1" (ou `/pendencia P10.1` no Claude Code).
Os mesmos códigos aparecem no `docs/plano-v8.md` (seção Pendências). Texto completo de cada item: lá. Aqui ficam o escopo executável e o critério de pronto.
**Por onde continuar:** a ordem sugerida de execução está em `docs/plano-v8.md`, seção Pendências, "Próximas tarefas" (a próxima é a P05, que é decisão do dono).

Tipos: **dado** (achar valor com fonte), **3D** (peças L1/A com explosão), **página** (UI), **modelo** (física), **decisão** (do dono).
Status: `aberta`, `bloqueada por Pxx`, `feito (data)`.

| Código | Título | Tipo | Status |
|---|---|---|---|
| P01 | Pneu de rua medido (E006, E007) | dado | aberta |
| P02 | Freio dianteiro: alavanca, cilindro mestre, pinça, atrito (E002) | dado | aberta |
| P03 | Incerteza do 0 a 100 (E005) | dado | aberta |
| P04 | Altura do pinhão (E010) | dado | aberta |
| P05 | Monoshock: olhal de baixo e curso | dado | aberta |
| P06 | Decidir a altura do pinhão (E010 × E015) | decisão | bloqueada por P04 |
| P07 | Pressão do interruptor de óleo (E018) | dado | feito (2026-12-20) |
| P08 | Freio traseiro: cilindro mestre, pinça, pedal (E016) | dado | aberta |
| P09 | Página N1 de manutenção (levas M1 e M2) | página | aberta |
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
| P20 | F5: reprojeção do lado esquerdo e peças que faltam | 3D | aberta |
| P21 | Depois: catálogo carburado para a versão injetada, vídeos de retífica | dado | aberta |
| P22 | Freio traseiro: conferir o arranjo tirado da figura do Anexo C e achar os códigos da versão ABS | dado | aberta |
| P23 | Arrefecimento: cotas do radiador e da ventoinha, posição do reservatório e códigos da versão FI | dado | aberta |
| P24 | Lubrificação: cotas da tela e da bomba, equivalência do filtro e pressão da válvula de alívio | dado | aberta |
| P25 | Elétrica: códigos da FI, cotas de peça original, comprimento da bateria e ligação do estator | dado | aberta |
| P26 | Injeção: furo da borboleta, vazão e código do injetor, posição da bomba e dos códigos da FI | dado | aberta |
| P27 | Arrefecimento: dissipação do radiador (decide a E017 parada e a P11.2 em velocidade) | dado | aberta |
| P28 | Motor: massas do pistão e da biela e pressão de pico do ciclo | dado | aberta |
| P29 | Busca em Reddit e Amazon (bloqueados para o agente na P15) | dado | feito (2026-12-21) |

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
- **P03** E005: massa do piloto do teste, curva de torque, tempo de troca, inércia do motor (em 1ª ≈ 63 kg). Não há curva de dinamômetro publicada da NS200 atual.
- **P04** E010: altura do pinhão (`trans.angulo_balanca`). A faixa vai de −23,5 a +9,7 mm e decide se a traseira sobe ou abaixa na largada. Anúncio de pinhão com a tampa ajuda (P15).
- **P05** Monoshock: com o olhal de baixo a ~12 cm do pivô, o amortecedor só percorreria 26 mm e a mola teria ~460 N/mm. Falta o curso do amortecedor ou foto da balança sem carenagem. O curso traseiro de 120 mm está em 3 fontes Bajaj.
  - Pista da P13 (2026-12-20, só verificação): a casca não modela os olhais, mas a ponta de baixo do amortecedor fica a 0,19 m do pivô (0,16 a 0,22) e 9 cm acima da linha pivô–eixo, com o eixo a 61° e o topo para a frente (`monoshock.*_casca`, foto-calibrada, confiança baixa). Com isso: relação ≈ 0,38 (0,30 a 0,45), curso de ≈ 45 mm (36 a 54) e mola de ≈ 155 N/mm (107 a 245), perto do comum; com 0,12 m eram 26 mm e ~460 N/mm. A altura de 9 cm passa da faixa de `monoshock.altura_balanca` (0 a 6 cm). Decidir aqui se a E010 e a E011 passam a usar esses valores (e refazer o sinal da progressividade); falta foto ou anúncio da balança ou do amortecedor com os olhais e escala (P15).
- **P06** (decisão, bloqueada por P04) E010 × E015: a folga da corrente do manual só fecha com o pinhão na linha eixo–pivô (~7,8°), não nos 3,4° estimados. Apresente a decisão ao dono com os dois cenários; não decida sozinho.
- **P07** E018: pressão em que o interruptor de óleo fecha. Com o limite suposto de 30 kPa o modelo acende o alerta no quente, o que não ocorre numa moto saudável. Pista (achada na P10.3): o diagnóstico do Service Station Manual (Anexo F do `manuais/NS200-manual-consolidado.md`, "Luz de óleo piscando") diz que a luz pisca com pressão abaixo de 1 bar só com o líquido a 55–65 °C e o motor acima de 3500 rpm; confira no PDF e veja se muda a regra do alerta da E018.
  - **Feito (2026-12-20).** Conferido no PDF (Service Station Manual, p. 215 impressa) e achado o mesmo no manual da FI de 2014 (PDF p. 140): interruptor em 0,9–1,1 bar; o ícone pisca abaixo de 0,9 bar só acima de 3500 rpm com o líquido entre 50 e 60 °C. `oleo.pressao_alerta` passou de 30 kPa suposto a 90 kPa de documento, com 3 fatos novos da janela (`oleo.alerta_*`); a E018 (Python e TypeScript) acende o alerta só dentro da janela. Antes: alerta no quente em marcha lenta; depois: o interruptor indica pressão baixa, mas o painel não pisca. Validação fraca (regra escrita antes): 131 kPa a 60 °C e 3500 rpm, faixa RSS de 90,6 a 163,8 kPa, passa por 0,6 kPa. Páginas E018, F5-OLEO e Sensibilidade atualizadas.
- **P08** E016: diâmetros do cilindro mestre e da pinça traseira e alavanca do pedal (anúncio de peça ou catálogo).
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
