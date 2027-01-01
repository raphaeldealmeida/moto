# Sites com produtos e informações da Bajaj (NS200 / Dominar 200)

Lista viva, criada em 21/12/2026 na rodada de anúncios da P15. **Leia antes de procurar referência**; o passo a passo está na skill `.claude/skills/referencias/SKILL.md`. Para cada site: o que traz, se abre e o que já se aprendeu. Acrescente sites e atualize o estado ao usar. Cota só vira fato com URL, data e confiança (AGENTS.md); nada daqui foi usado como fato ainda.

Estado do acesso: **abre** (Chrome do dono ou navegador do app), **403/429** (bloqueia o agente), **bloqueado** (a ferramenta recusa o site).

## Sites a evitar (só acessórios)

Decisão do dono (28/12/2026): loja ou marca que só vende acessório não serve de referência, nem para foto nem para cota, porque o acessório cobre ou muda a peça. `ref/catalogo/fotos_anuncio.py` lê esta lista e **recusa** os endereços. Achou outro site assim? Acrescente aqui.

- `scammotoparts.com.br`: suporte de baú, protetor de motor e de radiador (visto em 28/12/2026; as sete fotos baixadas saíram)
- `givi.com.br`, `givi.it`, `shad.es`, `sw-motech.com`: baús e suportes (marcas de acessório; bloqueadas por prevenção, não vistas nas buscas)
- `puig.tv`, `rizoma.com`, `barkbusters.net`: bolhas, espelhos e protetores que trocam a peça original (idem)

## Lojas e catálogos de peças originais

| Site | O que traz | Acesso (21/12/2026) | O que já se achou |
|---|---|---|---|
| [bajajmatriz.com](https://bajajmatriz.com/) (loja Bajaj, México) | peças com SKU Bajaj, compatibilidade por modelo e versão (NS200, NS200 FI, UG, RS/AS200, Dominar 250/400, KTM Duke 200); busca `?s=termo&post_type=product` | abre | sem cotas nem pesos nas fichas. Ventoinha SKU JP601235 serve NS200 (BS4 e FI), AS200, RS200, Dominar 250 e 400 e Duke 200 (código antigo JY601235); ventoinha JP601240 para AS200 e Duke 200. Kit bloco, pistão e anéis 36JL0007 serve NS200 BS4, FI e UG. "Manuais de Partes" só tem Dominar 400. Filtro de gasolina em linha `DT171814`, uma foto em fundo branco, para "Pulsar Rs 200 / Ns 200 FI / Dominar 400 / 250", sem ano e sem citar a UG2 (01/01/2027) |
| [chapamotoparts.com.br](https://www.chapamotoparts.com.br/busca?q=dominar%20ns%20200) (desmanche, Rio do Sul, SC) | **a melhor fonte de foto da moto do Brasil**: 269 anúncios de peças usadas de Dominar NS 200, soltas, em fundo branco, de 3 a 8 ângulos (28/12/2026) | abre sem navegador: `ref/catalogo/chapamoto.py`, com `--fotos <link>` | sem código da Bajaj nem cotas. Dois lotes: `005315xx` a `005317xx` (2025-2026) e `00515xxx` (a página diz D200 2023-2025); para a mesma peça, procure nos dois: a capa do tanque 00515522 trouxe os ângulos que faltavam à 00531743. A página traz também fotos de produtos relacionados. O anúncio do eixo da roda traseira (00515421) mostra os espaçadores montados; não há anúncio de cabeçote, comando nem presilhas (31/12/2026). Tem as duas rodas fônicas, os sensores de roda, os discos e os parafusos deles, soltos (`005315xx`, 31/12/2026); não achei foto do conjunto montado. A unidade do ABS com as ligações (00531606 e 00515363, seis ângulos no segundo), o suporte dela com os coxins (00531679) e as quatro mangueiras (00531626) estão à venda soltos, sem cota nem peso (31/12/2026). Direção (01/01/2027): mesa de baixo com a coluna e os batentes (00531657, seis ângulos), mesa de cima com o `JF151067` fundido (00531656), porca, capa, parafuso e pista de cima (00515440 e 00531663), suportes do guidão (00531676 e 00531677); não há gaiola de esferas, quadro nem cota. Também vende no Mercado Livre. Embreagem (01/01/2027): nada da NS200; cubo e platô soltos da Dominar 400 (00470516 e 00535422; 3 molas, F.C.C., mesma família da UG2), da 160 (00469039) e da Duke 200 (00492116), estes de 4 molas |
| [partonwheels.com](https://partonwheels.com/) (Índia) | peças originais da UG2 com foto limpa e código | abre | capa do tanque, máscara e outras, usadas na P69; sem cotas. Cubo da embreagem da Pulsar N250 (`YJR05011`), quatro ângulos (01/01/2027); não tem `YJP88014`, `YJP88009` nem `YJR05015` |
| safexbikes.com (Índia) | peças originais com foto | abre | usada na P69; sem cotas |
| [99rpm.com](https://www.99rpm.com/) (Índia) | peças originais por versão (BS4 2017-19, BS6 2020, BS6 2021-23, USD Fork 2023, LED DRL 2024); códigos por item e "Discontinued"; filtro `?bajaj_vehicle_type=580` (USD 2023), 557, 558, 497, 597 | abre | balança BS6: conjunto JL122013, JL122014 ou DT122029, eixo JL122026, rolamentos DG171018, buchas DG171016. Radiador: núcleo JL601234, tampa JG601235. Em 01/01/2027, a busca do filtro de gasolina caiu em verificação de robô, não contornada. Embreagem da NS200 de 2024: "Clutch Components, Pulsar NS200 (LED DRL, 2024)" lista `YJP88014` e `YJP88009`, com a mesma foto da prancha 17 da UG2 (01/01/2027). Sem cotas. Categorias: `/bajaj/parts/suspension/shockabsorbers.html`, `/brakes/caliper.html`, `/brakes/brake-hydraulics.html`, `/powertrain/engine.html` |
| [reypiston.com](https://reypiston.com/wp-content/uploads/2024/09/Pulsar-NS200-BSIII-BSIV.pdf) | catálogo de peças em PDF (carburada BS III/IV), 148 p. | abre | códigos do pistão e da biela (36JL0007, JF531007, 36JU0036) |
| fridayparts.com | bomba de combustível JL171856 | abre (via busca) | só código |
| upmotos.com (PDF do manual NS200 2026-27 UG2 FI ABS) | catálogo da UG2 FI | não aberto (tamanho) | pode ter injetor e corpo de borboleta; baixar exige autorização do dono |
| eauto.co.in, topgearauto.in | peças Bajaj e Endurance (Índia) | abrem no Chrome do dono (topgearauto passa o Cloudflare em ~10 s) | amortecedor Endurance para NS200: só foto, marca e compatibilidade (200 NS, AS, RS, 160 NS/AS, 150 NS/AS); sem comprimento, curso nem peso |
| underthehood.co.in | peças Royal Enfield e Bajaj (Varanasi) | abre, mas a página do DK151083 redirecionou para a inicial | sem dado |
| lrlmotors.com | peças de reposição | abre | mestre RCB "S1" de 14 mm é de pós-venda (pistão de 14 mm), não é o original da NS200; nenhuma cota do original |
| nvagencies.co.in | peças de reposição | não refeito | — |

## Marketplaces

| Site | Acesso | Observação |
|---|---|---|
| Mercado Livre BR | 403 no app e no agente; abre no Chrome do dono (Claude in Chrome) | tensor da corrente do comando novo, com o código JC101034 no anúncio e seis ângulos em fundo branco (`/up/MLBU3848144014`, vendedor Rota B, 31/12/2026); desmanches (CHAPAMOTOPARTS, JUNIORREISRJ, VIPSUCATAS, 299B e outros) têm peça usada da Dominar NS 200 2025/2026 com várias fotos (28/12/2026); fora deles, quase só anúncios genéricos de importação; campos de peso e diâmetro às vezes são placeholder (1 cm, 1 g) |
| Mercado Livre BR, Walker Motos | abre no Chrome do dono (31/12/2026) | roda traseira nova da NS200 em fundo branco, cinco ângulos (`/up/MLBU3785125562`), indisponível para compra; sem código da Bajaj e com campos errados |
| Mercado Livre MX | 403 no agente; abre no Chrome do dono, sem login (01/01/2027) | filtro de gasolina `DT171814` novo, na caixa da Bajaj, etiqueta SOGEFI XEP 218 (`/up/MLMU3822463866`, DISTRIBUIDORA_MOTOPARTES_LM): cita NS 200 FI, RS 200 e Dominar, não a UG2; sem cota |
| eBay, filtro `DT171814` | 403 no agente; `ebay.com` abre no Chrome do dono (01/01/2027) | `286170983795`: paralelo para KTM Duke e RC, sem cota. `267809661880`: paralelo da KTM 390 com cotas desenhadas (corpo 66, total 92, tubo 8 mm), mas de outra forma: não serve. `ebay.de/itm/387629369259` e `355326799113`: página de erro, não lidos |
| bikeaparts.com (catálogos por ano) | abre no Chrome do dono (01/01/2027) | NS200 2023 BS6, prancha 47: o quadro do filtro da UG2 com os números (`DT171814`, `DT171087`, `DT171089`). NS200 2025 BS6, prancha 46: bomba Aisan `AA201375`, sem filtro em linha |
| Mercado Livre CO | abriu no Chrome do dono em 01/01/2027, sem login e sem verificação (em 31/12/2026 pedia CAPTCHA) | **cubo da embreagem deslizante da NS200 FI UG, `YJP88009`**, quatro fotos das duas faces (`/up/MCOU6038851662`, TUMOTOBOGOTA); sem cota. O platô `YJP88014` não aparece |
| elgaragedemimoto.com (México) | abre no Chrome do dono (01/01/2027) | platô da Pulsar N250 (`YJR05015`), três fotos nítidas; não é o da NS200 |
| AliExpress | abre no navegador do app | busca devolve peças universais |
| Flipkart | abre | busca "pulsar ns200 swing arm" só trouxe acessórios |
| eBay | 403 no app e no Chrome até o dono abrir o site no navegador dele; depois abriu (busca `/sch/i.html?_nkw=...`) | **alguns anúncios trazem cotas desenhadas na segunda foto**: virabrequim BS3/BS4 com 82, 49, 18, 75 e 17 mm (`/itm/389927448446`, achado do dono, 28/12/2026). NS200 quase só acessórios (alavancas, escapes, protetores). Ficha de item ("Item specifics") não traz cota. Caliper dianteiro dourado de reposição cita JZ151034 e JF151048 (referência, sem medida). Ventoinhas e amortecedores são de KTM Duke 200 (quadro diferente, não valem para a balança nem para o monoshock). Busca por JL122006 trouxe só lixo |
| Amazon.in / Amazon.com / Amazon.com.mx | `amazon.com.mx` **abre** (buscas e `/dp/`); `amazon.in` **bloqueado por anti-bot** (HTTP 202); `amazon.com` abre buscas mas bloqueia `/dp/` com anti-bot ("I am human", não contornado) | Em `amazon.com.mx` (21/12/2026): monoshock Endurance `S3C0100101` (`B0HB7LFLXM`, vendedor VANFIR) declara `32 cm` estendido e `3 kg` (corrobora faixa 0,29–0,34 m de `monoshock.comprimento`, sem curso); ventoinha YUEHISY (`B0HVCZGTPH`, `B0HVCWZ7Z7`) diz `4 in / 102 mm` e `363 g` (conflita com o anúncio ML de 19 cm e com o tamanho típico do radiador — baixa confiança); pinças dianteiras genéricas Srliya/Acouto/Tbest (`B0HJSZ1248`, `B0DY5GFRZ3`, `B0GV51QF2G`) declaram furação `85 mm`, `M8` e `762 g` com pastilhas (sem diâmetro de pistão); kits pistão `72 mm` (`B0H79Y46H1`, `B0GKVHH5S5`) e mestre traseiro (`B0FJ1492H1`) têm pesos/dimensões com placeholder ou divergentes; injetor, corpo de borboleta, balança, radiador e tampa do pinhão não encontrados |
| Boodmo | "manutenção programada" também no Chrome do dono | tentar outro dia |
| Google Lens (busca por imagem) | abre no Chrome do dono: `lens.google.com/uploadbyurl?url=<imagem>` | teste em 28/12/2026. Aba do tanque: Bajaj Matriz e Mercado Livre México com a peça da "NS 200 UG", e "Carenagem Tanque Esquerdo Bajaj Dominar 200 Original" no Mercado Livre BR. Virabrequim: a mesma foto do eBay no AliExpress, com as cotas, e na Amazon dos Emirados com o código 36JU0036 no endereço. Traz muita peça de outras motos; o nome que ele dá à peça pode estar errado. **Com texto junto (`&q=Bajaj Dominar NS200 rabeta`) quase tudo que veio era da moto**: rabeta completa com lanterna. Vêm também lojas de acessório: veja "Sites a evitar" |
| Alibaba | abre no Chrome do dono | o virabrequim da NS200 que o Lens achou estava indisponível |
| Amazon.ae | a ferramenta recusa o site | não lido; só o título e o endereço no resultado do Google |
| rc390-forum.com | abre sem navegador (01/01/2027) | embreagem deslizante da KTM 390 aberta, fotos pequenas; não é a da NS200 |
| eauto.co.in e nvagencies.co.in (embreagem) | 429 no agente (01/01/2027) | conjunto da embreagem da 200 NS; não lidos |
| hubspotusercontent (Training Note da Pulsar 250) | passa de 10 MB, não baixado (01/01/2027) | `Pulsar%20250%20Trg%20Note%20Final.pdf`; pode ter fotos da embreagem da N250, da mesma família da UG2 |
| reliableautoexpo.com | abre sem navegador (31/12/2026) | tensor JC101034, foto pequena (222 px); só atacado |
| mittalautospares.in | abre sem navegador, mas a página vem sem a foto (31/12/2026) | tensor JC101034, só código e preço |
| patents.google.com | abre sem navegador, com os desenhos (31/12/2026) | bom para mecanismo fechado que ninguém fotografa aberto: a US4959041A mostra o tensor de rosca e mola de torção |
| ninjette.org | verificação do Cloudflare que não passou (31/12/2026) | relato de tensor aberto da Ninja 250, não lido |
| autoss.in | abre sem navegador | peças Bajaj; a página inicial cita Pulsar e NS200; ainda não varrido |
| asian-motoparts.com, arovehic.com | 403 no agente | vieram do Lens; não se sabe se têm peça da NS200 |
| Scribd, SlideShare | abrem no Chrome do dono (visor do PDF); texto extraível é só o índice | catálogo "Pulsar NS-200 FI (2019) UMA" (90 p., scribd.com/document/701448099): códigos como o 99rpm, sem cotas; não varrido página a página |

## Fóruns e comunidades (21/12/2026)

| Site | Acesso | O que se achou |
|---|---|---|
| Reddit | `www.reddit.com` **abre** sem login (`r/indianbikes`, `r/BajajPulsar`, `r/pulsar`, `r/MotoBR`, `r/ns200`; `r/Dominar` banido); `old.reddit.com` pede login (21/12/2026) | Sem cotas novas de dimensões/pesos/vazão/curva de dinamômetro (buscas pelos códigos Bajaj deram 0 resultados). Achados qualitativos: relatos confirmam garfo USD de 33 mm (`r/indianbikes/comments/1q9w49j`, `1bzi0xq`); monoshock da Dominar descrito como "más corto" que o da Rouser NS200 (`r/MotosArg/comments/1tvt5ac`); código OEM `36DH4179` citado para kit de pino da pinça de freio da NS200 USD 2023 (`r/indianbikes/comments/1syocvt`) |
| Team-BHP (team-bhp.com) | abre no Chrome do dono (passa a verificação do Cloudflare sozinha em ~5 s) | página de especificações (alesagem 72, curso 49, taxa 11:1, disco 300 e 230 mm, 158 kg, folga 168 mm), sem rake nem trail. Uma revisão de dono diz 90 mm de curso traseiro (um relato, contra 120 mm dos manuais). Notícia do modelo 2026: garfo invertido de **37 mm** no lugar dos 33 mm, pneu traseiro radial 130/70-17, corpo de borboleta eletrônico, 25,15 cv |
| xBhp (xbhp.com) | abre | fio "Pulsar 200 NS Owners Review" com ~1.700 páginas (p. 18 fala de troca da suspensão traseira); relato de que a biela da 200 tem 16 mm de espessura contra 14 mm da 150. Nada de cota útil nas partes lidas |
| YouTube (youtube.com) | abre no Chrome do dono; quadros sem entrar em `i.ytimg.com/vi/<código>/maxresdefault.jpg`, `1.jpg`, `2.jpg` e `3.jpg` (01/01/2027) | "Como remover o tanque da Bajaj Ns 200." (BetinhoRj, `FiQcm-Ry5bM`): a moto sem o tanque, de cima, com a unidade do ABS e o duto de ar (P99). `DD78Tv4MBTc`: o elemento do filtro à vista. Outros quatro vídeos de tanque e filtro não mostram a ordem das peças |
| DuckDuckGo (html.duckduckgo.com) | abre no Chrome do dono, sem CAPTCHA | serve para busca `site:` em fóruns; o link do resultado vem embrulhado (a ferramenta bloqueia a leitura do href; use o texto do endereço) |

Decisão do dono (21/12/2026): a moto do Brasil tem garfo de **33 mm**. A NS200 de 37 mm foi lançada na Índia em dezembro de 2026 (painel TFT, corpo de borboleta eletrônico) e ainda não chegou ao Brasil; dado dela não entra nos fatos do garfo.

## Fabricantes, lojas de reposição e fichas técnicas

| Site | O que traz |
|---|---|
| kalpurze.com | amortecedor Endurance RSABP200 (referências JL122006, JF122000, JF122012), sem cotas |
| nmwracing.com | radiador "racing" NMWP14644 para NS200 e Duke 200; pistão forjado 76 a 78 mm |
| motorgenic.com | kit 72 mm com pino de 17 mm |
| maxiscoot.com | filtro HF155 (Ø41 × 69 mm) |
| latinafy.com | radiador original Rouser NS200 (JL601200), revenda de anúncio do Mercado Livre Argentina |
| [bmcairfilters.com](https://www.bmcairfilters.com/en/eng/standard-bike-filters/fm01021/1630/art) | **elemento do filtro de ar com medida** (31/12/2026): FM01021, equivalente ao DT581062, 160 × 175 mm, três fotos limpas, cita a NS200 FI de 2015 em diante; abre com leitura automática |
| knfilters.com | BA-3717, equivalente ao DT581062: 176 × 160 × 26 mm; recusa leitura automática (403), os números aparecem no resumo da busca |
| Fras-le, Vesrah, EBC | pastilhas para NS200 e Dominar (sem μ publicado) |

## Documentos Bajaj e de terceiros (para ler)

- Training Note da NS200 FI ABS USD (hubspot, 10 MB, já em `manuais/Training Notes pulsar ns200.pdf`).
- Service manual da Rouser 200 NS (roadsafetymoris.org.in, versão carburada).
- Sites de ficha: bikez.com, BikeWale, Autocar India, Rushlane (dão curso, entre-eixos, peso; trail e cáster da USD não apareceram).

## Códigos da versão FI com garfo invertido (NS200 USD, produção a partir de março de 2023)

Fonte: 99rpm.com, páginas "Pulsar NS200 (USD Fork, 2023)" lidas em 21/12/2026 pelo Chrome do dono (peças "Bajaj Genuine", sem cotas nem pesos; os códigos vêm do catálogo da Bajaj que a loja repete). Confiança: alta para o código, nenhuma para dimensão. Servem para preencher os códigos "a confirmar" das fichas (P22 a P26) e para buscar cotas por código em outros sites.

| Peça | Código |
|---|---|
| Garfo invertido completo | JL121032 |
| Monoshock traseiro (carburada era JL122006) | JF122134, parafusos M10 × 1,25 × 55 LAC00019 |
| Balança (BS6 2021-23) | JL122013 ou JL122014 ou DT122029, eixo JL122026 |
| Mestre dianteiro / traseiro | JL131994 / JL131990 |
| Pinça dianteira / traseira | JL131960 / JR131883 (suporte 36DH4180) |
| Unidade ABS | JL131993 (suporte JF113852) |
| Mangueiras ABS: mestre dianteiro, pinça dianteira, mestre traseiro, pinça traseira | 36JL0242, 36JL0243, 36JL0244, 36JL0245 |
| Interruptor do freio dianteiro | 36DT0036 |
| Radiador (núcleo), tampa | JL601234, JG601235 |
| Ventoinha | JG601237 / JG601400 / JF601401 / JP601235 (alternativos, um item) |
| Kit bloco e pistão, pistão completo, pino, anéis | 36JL0007, JL521200, JU521210, 36JU0001 |
| Virabrequim completo | 36JU0036 (JU531027) |
| Kit de transmissão (corrente e 2 rodas dentadas) | 36JL0009 |
| Corpo de borboleta, injetor, motor de passo (IACV), TMAP, TPS | JL611205, JG611007, JG611206, JG351805, DT351803 |
| Módulo da bomba de combustível FI | AA201375 (JL171856 vem de anúncio) |

Buscas por código em motores de busca (JG611007, JF122134, JL521200, JL121032) não acharam vazão, curso, peso nem cotas. Falta ainda no 99rpm: tampa do pinhão, mesas do garfo (categoria Handle Bar/Steering) e fotos de peça isolada.

## Quadro perimetral e equilíbrio (P127, 01/01/2027)

| Onde | O que traz | Versão |
|---|---|---|
| `service station manual pulsar ns200.pdf`, PDF p. 34 e 38 | tabela "Double cradle" (Pulsar 200 antiga) contra "Perimeter" (200 NS); "What is a perimeter frame?": aço estampado, "over three times the lateral stiffness of a P220 frame" | primeira 200 NS, carburada |
| manual de serviço da FI ABS, PDF p. 24 e 26 | "3 veces más rigidez lateral", manejo, resistência estrutural | FI ABS, antes da UG2 |
| `bajaj_pulsar_200_nsServiceManual.pdf`, PDF p. 410 | guia de defeitos: guidão que puxa para um lado, pesado ou vibrando | carburada |

**Páginas abertas em 01/01/2027 (com `curl`):**

| Página | O que traz |
|---|---|
| bajajauto.com/en-ec/blogs/why-the-pulsar-ns125-perimeter-frame-makes-every-ride-more-stable | da Bajaj, sobre a NS125, divulgação: liga a caixa de direção ao pivô de modo mais direto e rígido; não dobra nem torce na curva; leva a força da frente para trás em linha reta |
| en.wikipedia.org/wiki/Motorcycle_frame | perimetral (*beam*, *twin spar*): duas vigas em volta do motor, na menor distância; geralmente de chapa prensada; berço e treliça |
| eurekalert.org/news-releases/908183 | nota da TU Delft sobre Kooijman e outros, *Science*, 2011: giro e trail ajudam, mas não são essenciais. O artigo não foi lido |

**Ainda sem fonte:** largura junto aos joelhos e acesso ao motor. revzilla.com e repository.tudelft.nl recusam o `curl` (403). Livros a procurar: Cossalter, *Motorcycle Dynamics*; Foale, *Motorcycle Handling and Chassis Design*.

## Direção: batente, trava, rolamentos e geometria (P132, 01/01/2027)

| Onde | O que traz | Versão |
|---|---|---|
| [99rpm, quadro BS6](https://www.99rpm.com/bajaj/body-frame-pulsar-ns200-bs6-2021-22.html) | quadro `JL111246`, com desenho em cores que mostra a caixa de direção e a fila dos rolamentos; jogo de pistas com quatro números equivalentes (`36JG0011`, `36DK0159`, `36DV0008`, `36DV0011`). Um tubinho sai da frente da caixa, perto da boca de cima: **pode** ser o encaixe da trava, mas a página não diz. Sem cota | BS6 2021-23, antes da UG2 |
| [99rpm, quadro BS4](https://www.99rpm.com/bajaj/body-frame-pulsar-ns200-bsiv.html) | quadro `JL111233`, outro ângulo: caixa com as duas bocas alargadas e o mesmo tubinho na frente | BS4 2017-19 |
| [moglix, SKF VKWY62001](https://www.moglix.com/skf-steering-race-bearing-kit-for-two-three-wheelers-vkwy62001-pack-of-10/mp/msnl5glddl4yk4) | 4 pistas e 46 esferas de 3/16 de polegada, soltas | **Pulsar 150 e 180**, não a NS200: não vira fato |
| [underthehood](https://underthehood.co.in/products/bajaj-steering-cone-kit-36dk0159-dominar-pulsar-220-200) | `36DK0159` serve Dominar 400 e 250, Pulsar 220, RS200, NS200 e NS160 (lido no resumo da busca; a página deu 429) | sem cota |
| [sclmotos](https://sclmotos.com/productview/Steering-Ball-Race-Comp.-BAJAJ-36JG0011-Kit-Steering-Head-Bearing-for-Plusar-NS150-160-200-AS150-Dominar-250-SCL-2023100270) | `36JG0011` para NS150, 160, 200, AS150 e Dominar 250 | sem cota |
| [nmwracing](https://nmwracing.com/product/bajaj-pulsar-ns200-steering-taper-bearing-tapered-cone-set) | jogo de rolos cônicos NMWP2129, de reposição: outro tipo de rolamento, não serve | sem cota (resumo da busca) |
| [NBC, duas rodas](https://www.nbcbearings.com/nbc-two-wheeler.pdf) | catálogo lido inteiro: só há rolamento de direção para outra marca | nada da Bajaj |

**Não achados**, com buscas em português, inglês e espanhol: o batente do quadro e o ângulo dele; o pino da trava; diâmetro e número de esferas e medida das pistas (`DK181050`, `DK181051`, `36DK0159`); cáster e trail da UG2. As fichas da UG2 (Bajaj, Autocar India, car.blog.br, motoo) não publicam geometria; 26° e 85 mm aparecem num blog de 2014 e no manual da carburada. Recusaram: Amazon.in (503) e underthehood (429).

## Constante da mola do garfo (P133, 01/01/2027)

Nenhuma fonte dá a constante, o diâmetro do arame nem o número de espiras da mola da NS200. Três rodadas de busca (português, espanhol e inglês; NS200, RS200, Rouser, Endurance), sem navegador.

| Onde | O que tem |
|---|---|
| `manuais/Training Notes pulsar ns200.pdf`, p. 91 impressa (FI de garfo invertido, painel de antes do TFT) | mola de 370 mm livres e 210 ml de óleo por perna; sem constante |
| `manuais/bajaj_pulsar_200_nsServiceManual.pdf` (carburada, garfo convencional) | mola de 478 mm livres; sem constante |
| [Teknik Motorsport, KTM 200 Duke 2013](https://www.teknikmotorsport.com/complist/ktm/200-duke/2013/) | moto parecida: pré-carga de 10 mm; a constante não aparece no texto da página |
| [Manual da KTM 200 Duke 2015, ManualsLib](https://www.manualslib.com/manual/1069181/Ktm-2015-200-Duke.html?page=161) | recusou a leitura (403); não insistido |
| Race Tech (Ninja 300) e Sonic Springs | endereços não existem mais (404) |
| Mercado Livre, lojas de molas de garfo | só outras motos (Titan, Bros, Fazer); nada da NS200 |

O valor segue suposto: `garfo.rigidez`, 14 N/mm nas duas pernas juntas, faixa de 9 a 22.

## Quadro nu (P128, 01/01/2027)

| Onde | O que tem | Versão |
|---|---|---|
| Catálogo de peças da UG2, pranchas 24 e 25 (PDF p. 51 e 52) | quadro inteiro em linha, de frente por baixo e de trás por cima; item 1 `52JL1045` | UG2 |
| Riot Engine, 02/08/2012 (endereço na ficha `u25.1`) | a maior figura do quadro nu em cores; é do fabricante, a mesma do manual de serviço da FI ABS (PDF p. 24) | 200 NS, carburada |
| 99rpm, `JL111246` e `JL111233` | as figuras em cores da BS6 e da BS4; as listas da loja pedem prova de que não é robô (não insistido) | BS6 e BS4 |
| [Bajaj, página sobre o quadro perimetral da NS200](https://www.bajajauto.com/en-lk/blogs/pulsar-ns200-perimeter-frame-engineering) (atualizada em 17/04/2026) | só texto, sem número: "Twin spars run along the engine's sides, cradling the powerplant rather than bridging over it."; o motor "becomes part of the chassis, contributing to overall rigidity" | versão não dita; texto de divulgação |
| ChapaMotoParts | não vende o quadro; só acabamentos e parafusos | UG2 |
| Mercado Livre (México, Colômbia) | há anúncios de quadro usado, atrás da verificação de conta (não insistido) | 2014 e outras |

**Não achados:** foto do quadro nu, espessura da chapa, diâmetro dos tubos, peso, rigidez em número.

## Como usar

1. Procure pelo código Bajaj (catálogo em `dados/catalogo/*.json`) e pelo nome, em português, inglês e espanhol (amortiguador, balancín, horquilla, ventilador).
2. Registre a URL, a data, o modelo declarado e como a cota foi obtida.
3. Sites que bloqueiam: não contorne CAPTCHA; use o Chrome do dono ou peça links ao dono.
