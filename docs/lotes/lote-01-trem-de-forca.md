# Lote 1 · Trem de força: embreagem, transmissão e relação final (piloto da F8)

**Para quem executa:** este roteiro basta sozinho, sem o histórico da conversa. Leia antes:
- `docs/contratos.md`, na seção "Catálogo de peças";
- `lab/src/catalogo.ts`;
- `dados/catalogo/transmissao.json`;
- no Plano v8 (`docs/plano-v8.md`), a seção F8.

**Por que este lote é o primeiro.**
- O catálogo de peças local é da Pulsar 200NS **carburada (BS IV, 2017)**. No motor e na transmissão, ela muda pouco em relação à Dominar NS200 BR 2026 (FI ABS).
- O freio dianteiro, que vinha antes no plano, fica para depois: o catálogo local não tem ABS, garfo invertido nem disco de 300 mm.
- Este sistema já tem física (E004, E013 e E015) e peças em 3D nível L1 (cesta e discos da embreagem, eixos do câmbio, pinhão, corrente e coroa). Ele testa o processo sem a briga de variantes.

**É um piloto.** Ele roda na sessão principal, porque cria a base das páginas de manutenção (N1), compartilhada por todos os lotes. Ao terminar, revise este roteiro com o que se aprendeu: ele vira o modelo dos lotes 2 em diante, que podem ir para outras sessões.

## Escopo

| Prancha | Imagem | Conteúdo |
|---|---|---|
| 8 | `manuais/img/pecas/p08-transmissao.jpg` | eixos do câmbio, engrenagens, garfos seletores, tambor |
| 16 | `manuais/img/pecas/p16-tampa-embreagem.jpg` | tampa da embreagem, junta, retentores |
| 18 | `manuais/img/pecas/p18-embreagem.jpg` | conjunto da embreagem: cesta, cubo, discos, molas e platô |
| 36 | `manuais/img/pecas/p36-cubo-traseiro-relacao.jpg` | cubo traseiro, coroa, amortecedor da coroa, corrente |

Sistemas do grafo: `sis.transmissao`, mais as peças de relação final de `sis.roda_t`. Estimativa: 60 a 90 itens nas quatro pranchas, muitos deles parafusos, arruelas e anéis.

## Passos

### 1. Transcrever as pranchas para fichas

Para cada item de cada prancha, ler número, código, descrição e quantidade (coluna 200 NS).
- **Peças que já existem** no catálogo (`trans.primaria_motora`, `embreagem.cesta`, `embreagem.discos`, `cambio.eixo_entrada`, `cambio.eixo_saida`, `trans.pinhao`, `trans.corrente`, `trans.coroa`): **completar** a ficha com código, prancha, item e quantidade, sem criar outra.
- **Peças novas:** ficha nova com id `<sistema>.<nome-curto>` (por exemplo `embreagem.mola`, `cambio.tambor_seletor`), nome em português, função em uma frase e sistema.
- **Códigos:**
  - todo código lido aqui entra com variante `Pulsar 200 NS/AS BS IV (carburada)`, status `a confirmar` e fonte `manuais/bajaj-pulsar-ns200-parts-manual.pdf, prancha N, item M`;
  - linhas com "Ref. Cir." (código substituído): registrar os dois códigos, e o novo vira o principal;
  - itens "N.I." (não ilustrados) entram, com essa nota.
- **Troca obrigatória** (`trocaObrigatoria: true`): juntas, retentores, anéis de vedação e contraporcas, conforme o manual de serviço.
- **Parafusos, arruelas e anéis:** entram na ficha, mas sem busca de loja e sem 3D próprio.

### 2. Confirmar códigos e achar lojas (só as peças principais)

Peças principais deste lote:
- cesta, cubo, platô, discos de fricção e de aço, molas;
- tampa da embreagem;
- eixos do câmbio, engrenagem primária, tambor e garfos seletores;
- pinhão, coroa, corrente e amortecedor da coroa.

Para cada uma:
- **Busca por código**, na ordem: Mercado Livre, Crosland Repuestos (Peru), Boodmo (Índia), eBay e AliExpress.
  - O Mercado Livre bloqueia acesso automático e o navegador embutido do app. Use o Claude in Chrome (o Chrome do dono).
  - Se aparecer CAPTCHA ou verificação de robô, **pare e peça ao dono**. Não contorne.
- **Confirmação:** um anúncio que cite o código **e** "Dominar NS200 2026" ou "NS200 FI" muda o status para `confirmado`, com o anúncio como fonte e a anotação "confirmação do vendedor, não da Bajaj".
- **Fotos:** até 3 por peça, de anúncio, baixadas em `lab/public/catalogo/fotos/<CODIGO>-<loja>-<n>.<ext>`, com tipo `anuncio`, URL da imagem, página do anúncio, loja, vendedor, data e sha256. Decisão do dono: as fotos são versionadas e aparecem no site.
- **Lojas:** até 3 por peça, com título, país, data e se a página foi aberta e conferida (`verificado`).

### 3. Modelo 3D

- **Peças já em L1** (geradas em `lab/src/pecas/trem-forca.ts`): só confirmar que a ficha aponta para elas.
- **Peças principais sem 3D:** nível **A (aproximado)**.
  - Peças de revolução ou extrudadas (platô, cubo, molas, engrenagens, tambor, tampa) saem por script: perfil tirado da prancha, escalado por uma cota conhecida da mesma prancha ou dos fatos, como o diâmetro da cesta ou o dos discos.
  - Cada peça A registra na ficha as cotas usadas e de onde vieram, além do selo A.
- **Explosão:** a ordem e a direção vêm da vista explodida da prancha (a peça mais externa sai primeiro, ao longo do eixo dela).
- **Peças fundidas complexas** (carcaça, tampa com formas livres): no máximo uma caixa ou casca simples com selo A. A forma detalhada fica para modelagem à mão no Blender, pelo dono.

### 4. Página de manutenção (N1) do trem de força — cria a base

Esta é a primeira página N1. Ela cria a base usada por todos os lotes:
- `dados/manutencao/<sistema>.json`, com contrato e teste: todo valor tem unidade SI, o texto do manual, fonte e variante;
- uma página **Manutenção · <sistema>** na aba Peças, gerada a partir desses dados.

Conteúdo do trem de força, com fonte de cada número:

| Bloco | Exemplos (conferir no manual antes de usar) |
|---|---|
| Valores | mola da embreagem 44,6 mm (limite 43,6); disco de fricção 2,92–3,08 mm (limite 2,72); disco de aço 1,52–1,68 mm (limite 1,47); corrente 317,5 mm em 20 elos (limite 323,2); folga da corrente 15–25 mm no cavalete; folga do cabo da embreagem 2–3 mm |
| Quando fazer | intervalos da ficha de manutenção BR 2026 (`manuais/Ficha_manutencao_2026_ns200.pdf`) |
| Como fazer | ajuste e lubrificação da corrente; troca de discos e molas; ajuste do cabo, tudo resumido e citado |
| Sintomas | embreagem patinando, corrente batendo ou com elos travados |
| O que a física diz | E013 (perda de 42 % da força no limite, 70 % pelos discos); E015 (folga, esticador recua ~15,5 mm no limite); E004 (cadeia de torque) |

### 5. Testes e entrega

- Rodar `npm test` em `lab/` (contrato do catálogo e da manutenção) e `python -m unittest discover -s ref` (fotos existem e o hash bate).
- Conferência visual:
  - no catálogo, filtrar por "Transmissão" e abrir 3 fichas;
  - na Moto inteira, as peças novas em A aparecem no lugar e explodem na ordem da prancha.
- Commits por prancha ("Lote 1: prancha 18, embreagem"), para facilitar a revisão.
- Atualizar o Plano v8 e a cópia `docs/plano-v8.md`: tabela de cobertura (peças catalogadas, com 3D, com loja) e o andamento.

## Arquivos

| Pode mexer | Não mexer (são da sessão principal) |
|---|---|
| `dados/catalogo/transmissao.json`, `dados/catalogo/roda_t.json` | `dados/fatos.json`, `dados/experimentos.json` |
| `lab/public/catalogo/fotos/` | `ref/modelos/`, `lab/src/modelos/` (física) |
| peças A novas do lote (arquivo próprio em `lab/src/pecas/`) | `dados/grafo.json` (só a sessão principal liga peças novas às conexões) |
| `dados/manutencao/`, a página N1 e o teste dela (só neste piloto) | `lab/src/catalogo.ts` (contrato), salvo correção combinada |

## Pronto quando

- [ ] Todos os itens das pranchas 8, 16, 18 e 36 têm ficha, com prancha, item, quantidade e código com fonte.
- [ ] Cada peça principal tem ao menos uma loja **ou** uma pendência dizendo por que não tem.
- [ ] Cada peça principal tem 3D (L1 ou A, com selo) **ou** uma pendência dizendo por que não tem.
- [ ] A página Manutenção · Trem de força está no ar, com fonte em cada número.
- [ ] Testes verdes, conferência visual feita e Plano v8 atualizado.
- [ ] Este roteiro foi revisado com o que se aprendeu, para virar o modelo dos lotes seguintes.

## Riscos

- **Variante:** algumas peças da FI podem ter outro código. Por isso nada vira `confirmado` sem um anúncio ou documento da Dominar NS200 2026 ou da NS200 FI.
- **Bloqueio de lojas:** usar o Chrome do dono. CAPTCHA e verificação de robô se resolvem com o dono, nunca contornando.
- **3D aproximado:** pode parecer medido. O selo A precisa aparecer em toda ficha e toda cena.
- **Tamanho:** se as quatro pranchas não fecharem numa rodada, separar em 1a (pranchas 16 e 18, embreagem) e 1b (pranchas 8 e 36), sem pular o passo 4.

---

## Revisão depois do piloto (20/12/2026)

O lote 1 rodou inteiro numa sessão. Commits: 7fd7d8a (pranchas), c2d1002 (lojas e fotos), 3011feb (3D A), a6111f1 (manutenção N1).

### Resultado

| Item | Feito |
|---|---|
| Fichas | 92 itens das pranchas 8, 16, 18 e 36: 8 completaram fichas que já existiam e 84 são novas (catálogo: 46 → 130 fichas); 32 marcadas como principais |
| Códigos confirmados para a Dominar 200 | 5: eixo traseiro JL131203, borrachas da coroa JL131232, mola da embreagem DT551403, disco de aço DT551408, pinhão DV101048 |
| Lojas e fotos | 11 peças, 12 fotos com hash (Brasil: Mercado Livre, Rota Peças, Power Moto; Colômbia, México, Argentina: Mercado Libre) |
| 3D | 7 peças novas em nível A (cubo, discos de aço, platô, molas e rolamento da embreagem; cubo e borrachas da coroa); as outras principais têm pendência com o motivo |
| Manutenção | primeira página N1, com valores, intervalos, 4 procedimentos, 3 sintomas e o que E004, E013 e E015 dizem; contrato e teste |

### O que mudar no roteiro dos próximos lotes

1. **Buscar pelo Google, não pelo Mercado Livre.** A busca do ML pelo código devolve anúncios sem relação (toner de impressora para "36JU0002"). O Google com o código entre aspas acha o anúncio certo no ML do Brasil, da Argentina, do México e da Colômbia, e em lojas brasileiras de peças Bajaj (Rota Peças, Power Moto). Somar "dominar" à busca traz os anúncios que confirmam o código.
2. **Os códigos "BS IV" (que começam com DT) são os da Dominar 200.** Dos 5 confirmados, os dois da embreagem são a versão BS IV. Nos próximos lotes, buscar primeiro o código BS IV quando a prancha tiver os dois.
3. **Fotos: só a imagem principal (og:image).** Nas páginas de produto do ML (/up/), a galeria mistura fotos de outros anúncios. A imagem principal que a página declara é a do anúncio. Conferir as fotos numa folha de miniaturas antes de gravar: neste lote todas mostravam a peça certa, várias com a etiqueta Bajaj e o código.
4. **Conferir o código no texto da página.** Dois anúncios achados pelo Google não traziam o código na página (cesta e platô) e ficaram de fora, registrados como "buscar de novo".
5. **Transcrição em script.** `ref/catalogo/lote01.py` grava as fichas a partir de uma lista escrita à mão, prancha a prancha; rodar de novo não duplica nada. Cada lote ganha o seu `loteNN.py`, `loteNN_lojas.py` e `loteNN_3d.py`.
6. **Contrato ajustado:** o código Bajaj tem 8 letras ou dígitos (há códigos só de números, como 39215811); o item da prancha pode ter letra (7A); a ficha tem o campo `principal`.
7. **A base da manutenção já existe.** Os próximos lotes só acrescentam `dados/manutencao/<sistema>.json`; a página, o contrato e o teste servem a todos.
8. **Commits por passo, não por prancha.** Quatro commits por lote (fichas, lojas, 3D, manutenção) ficaram mais fáceis de revisar do que um por prancha.
9. **Divergência achada:** o manual de serviço da carburada (Kawasaki) dá 108 N·m na porca do eixo traseiro; o manual BR, 98,1 N·m. A página usa o BR e cita a outra.

### Custo do lote (medido no registro da sessão)

| Medida | Valor |
|---|---|
| Modelo | Claude Opus 5.5 (Claude Code), uma sessão, sem subagentes |
| Tempo, tokens e custo | 14 min, 69 chamadas, ≈ US$ 6,70 no preço da API do Opus 5.5; detalhes e estimativas para outros modelos em `docs/lotes/custos.md` |

### Que modelo serve para cada passo

| Passo | Exige | Modelo mais barato que deve servir | Risco e como conferir |
|---|---|---|---|
| 1. Transcrever pranchas | ler tabela em imagem sem errar um dígito | Sonnet 5.5; de outra empresa, um modelo com boa leitura de imagem (Gemini, GPT) | um dígito errado vira código errado. Conferir com uma segunda transcrição independente (outro modelo) e comparar as duas por script |
| 2. Lojas e fotos | navegar, ler página, julgar se é a peça certa | Sonnet 5.5; Haiku 5.5 só para extrair dados com o script pronto | anúncio errado ou foto de outra peça. A regra "código no texto da página" e a folha de miniaturas pegam a maior parte |
| 3. 3D aproximado | raciocínio espacial e código de geometria | Opus 5.5 ou Sonnet 5.5 em esforço alto | peça no lugar errado. Conferir na página Moto inteira |
| 4. Manutenção N1 | ler manuais, citar a fonte certa, não inventar número | Sonnet 5.5 | número sem fonte ou da variante errada. O contrato exige fonte e variante; a revisão humana confere 3 números contra o PDF |
| Revisão final | juízo e coerência entre os passos | Opus 5.5 | — |

## Revisão do dono e método de modelagem 3D (20/12/2026, aprovado: "Script + juízes (local)")

O dono revisou a ficha da borracha da coroa (p36.6) e pediu mais destaque na moto, medidas na vista e um modelo mais fiel. O teste de métodos está em `docs/lotes/conferencia-p36.6.md`. Daqui em diante, todo lote segue as regras abaixo.

### Ficha e moto inteira (já valem para todas as fichas)
- **"Ver no lugar"** abre a moto inteira com a peça em destaque (`#MOTO/<id>`): cor própria (ciano), contorno, vizinhas a meia transparência, selo com o nome no canto do palco e brilho ao passar o mouse só na peça principal. Casca clara por padrão, a original como opção.
- **"Modelo 3D"** mostra a peça sozinha: giro livre, vistas prontas (frente, trás, lado, 3/4), medidas totais com chave (e todas as cotas sob outra chave), lista de medidas, e a comparação com uma foto sobreposta (transparência ou diferença).

### Modelagem 3D de peça principal: script + juízes, tudo local
1. **Fotos de três ângulos ou mais** (de cima, de lado, de 3/4), de anúncios reais, com proveniência. Renderização de anúncio (imagem gerada) não é fonte: no máximo ilustração.
2. **Inventário da peça antes de modelar.** Um juiz (subagente de modelo de visão, sem o histórico da modelagem) descreve a peça só pelas fotos: partes e quantas, como se repetem, ligações, furos, ressaltos, perfil de lado, proporções, se é inteiriça ou várias partes (uma entrada por parte), e o que as fotos não permitem saber. O inventário fica no laudo da peça (`docs/lotes/conferencia-<id>.md`).
3. **Modelagem por script no Blender** (`ref/blender/<peça>.py`), a partir do inventário, em 3D (partes, cavidades, furos, arredondamentos). **Proibido extrudar o contorno de uma foto.** Medidas sem fonte ficam marcadas como estimadas; suposições (face escondida, profundidade de furo) vão na ficha.
4. **Conferência dupla antes de publicar:**
   - **Silhueta** (`ref/blender/comparar_foto.py`): IoU contra ao menos uma foto **que não foi usada** para fazer o modelo. Só confere o contorno; nunca decide sozinho.
   - **Dois juízes às cegas** (subagentes novos, versões com nomes embaralhados, fotos e vistas de `ref/blender/renderizar_vistas.py`), notas de 1 a 5 em 7 critérios (contorno de cima; número e arranjo; perfil de lado; relevos do topo; proporções; acabamento; "parece a peça real") e nota geral. Vale a média; os laudos ficam no repositório.
   - Uma versão nova só substitui a anterior se a média dos juízes subir. Quando os juízes divergirem na leitura da peça, a divergência vira pendência (buscar foto que resolva).
5. **Meta por peça principal:** média geral ≥ 3,5, ou a ficha diz por que não chegou (por exemplo, falta foto de baixo).
6. **Na ficha:** modelo detalhado com origem, nota, conferência (IoU e imagem de diferença, dizendo se a foto é independente) e notas dos juízes com link para o laudo.
7. **Revisão humana** de ao menos uma ficha completa por lote, antes de dar o lote por pronto.
8. **Custo de referência:** cada rodada de juiz ≈ 60 mil tokens de subagente; a modelagem e as renderizações rodam no Blender local, sem custo de API. IA geradora de 3D na nuvem (TRELLIS.2, Hunyuan3D) só com autorização do dono, porque envia as fotos para fora e pode cobrar.

### Atualização do método de modelagem (20/12/2026, depois da rodada 5 da borracha da coroa)
Para peças repetidas em volta de um eixo (anéis, coroas, borrachas), o caminho que funcionou foi **traçar um segmento sobre a foto de cima e só depois repetir e ligar** (3 juízes às cegas: 3,5 contra 1,8 da versão anterior; versões montadas de uma vez, de memória, não convergiram):
1. Alinhar a foto de cima em milímetros (`ref/blender/alinha_foto.py` + ImageMagick, 5 px/mm, centro na origem, grade de 5 mm).
2. Ler à mão, na grade, os vértices de **um** segmento; conferir o contorno por cima da foto (`ref/blender/sobrepor_segmento.py`) e corrigir até casar.
3. Arredondar os cantos com raio fixo, extrudar, dar altura por região (parede mais baixa, lingueta em trapézio, furos) e olhar **o segmento sozinho** antes de montar.
4. Repetir pelo período, deixar as folgas que a foto mostra e ligar só o que a foto liga (aqui, só as linguetas).
5. Conferir com 3 juízes às cegas (ordem trocada) e com uma foto independente; guardar versões candidatas em `ref/blender/candidatas/`.
O que o dono observa nas fotos (por exemplo, "só a lingueta liga os segmentos") vale mais que a leitura de um juiz.
