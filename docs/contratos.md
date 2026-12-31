# Contratos da base de dados

A base fica em [`dados/`](../dados): `fatos.json` (os números e de onde vieram) e `experimentos.json` (o que cada experimento usa). Python e TypeScript leem os mesmos arquivos.

**Regra de ouro:** só precisa estar completo o que um experimento com `"estado": "ativo"` usa. O resto pode existir pela metade sem quebrar o build. A unidade SI vale para todo fato, sempre.

## Fato (papel: parâmetro)

| Campo | Obrigatório | Conteúdo |
|---|---|---|
| `id` | sim | Único e persistente, no formato `sistema.nome` (`moto.entre_eixos`). Nunca reaproveitar um id |
| `nome` | sim | Em português, legível |
| `valor`, `unidade` | sim | Número e unidade SI (lista em `lab/src/fatos.ts`); `"1"` para adimensional |
| `faixa` | sim | `[mín, máx]` plausível, contendo o valor |
| `status` | sim | `oficial`, `calculado` ou `estimado`. Nada é "medido": a moto não é medida |
| `confianca` | sim | `alta`, `media` ou `baixa` |
| `metodo` | sim | `documento`, `norma`, `calculo`, `foto-calibrada`, `literatura` ou `suposicao` |
| `fonte` | sim | `documento` (caminho ou referência) e `local` (página, linha, seção ou justificativa). Fato oficial ou calculado exige documento |
| `variante` | sim | Variante da moto a que o dado se refere (`BR 2026`, `LatAm 2014`…) |
| `uso` | só dados de desempenho publicados | `calibracao` ou `validacao`, escolhido antes de usar o dado |
| `nota` | não | O que o leitor precisa saber para não usar o número errado |

## Experimento

| Campo | Conteúdo |
|---|---|
| `id`, `titulo`, `estado` | `E001`…; estado `planejado`, `ativo` ou `concluido` |
| `caderno` | Caminho do markdown em `experimentos/` |
| `modelos` | Modelos que precisam existir em TypeScript (e ter referência Python) |
| `fatos` | Fatos usados; os testes exigem todos completos |
| `calibra`, `valida` | Dados de desempenho usados para calibrar e para validar. Nunca o mesmo dado nos dois |

## Grafo de interfaces (`dados/grafo.json`), desde a F5

Cobrado por `problemasDoGrafo` em [`lab/src/pecas/grafo.ts`](../lab/src/pecas/grafo.ts) e por [`lab/test/pecas.test.ts`](../lab/test/pecas.test.ts).

| Parte | Contrato |
|---|---|
| Sistema | id único; lista os experimentos que usam as peças dele (a página do experimento ganha o link para o 3D); diz em que página 3D aparece (`F5`, `F5-TREM`, `F5-FREIOT`, `F5-ARREF`, `F5-OLEO`, `F5-ELET`, `F5-INJ`) |
| Peça (nó) | id único; sistema conhecido; nível L0, L1 ou L2; função escrita; todo fato citado existe na base; ligada a pelo menos uma conexão |
| Conexão (aresta) | origem e destino são peças ou `externo.piloto` / `externo.solo` / `externo.combustao`; tipo `forca`, `fluido`, `sinal`, `torque` ou `fixacao` |
| Procedimento | fonte citada (manual e página); passos com peças conhecidas; precedência sem ciclo e respeitada pela ordem escrita |
| Geometria | cada peça do grafo tem geometria na página do seu sistema e vice-versa; engrenagens que se tocam têm raios primitivos somando a distância entre eixos e relação igual à dos dentes oficiais; a geometria é gerada dos fatos (nada de número solto que contradiga um fato: ex., a altura da pastilha sai do disco e do raio efetivo) |

## Marcas em fotos (`dados/fotos.json`), desde a F5

Cobrado por [`lab/test/reprojecao.test.ts`](../lab/test/reprojecao.test.ts). A regra do erro de reprojeção está em [`margens.md`](margens.md).

| Parte | Contrato |
|---|---|
| Foto | arquivo no repositório e cópia pública; fonte com manual e página; variante; tamanho em pixels; suposições escritas; lista de âncoras (marcas que ajustam a câmera) |
| Marca | id; peça do grafo com geometria; tipo `contorno` (pontos da borda de uma forma da peça), `ponto` (um ponto nomeado do modelo) ou `reta` (pontos sobre uma reta nomeada); σ em pixels > 0; método escrito; pontos dentro da foto; suposição, quando houver; `calibra` lista os fatos tirados desta marca, e a peça deixa de ser julgada por esta foto |

## Papéis que entram depois

Quando a geometria medida entrar, cada papel ganha o seu contrato, cobrado do mesmo jeito (só no que estiver em uso):

- **Componente dinâmico:** massa, CG e referencial.
- **Componente visual de glTF:** id persistente nos extras.


## Catálogo de peças (dados/catalogo/<sistema>.json)

Uma ficha por peça, um arquivo por sistema, para que lotes em paralelo mexam em arquivos diferentes. Contrato em `lab/src/catalogo.ts` (`problemasDoCatalogo`), testado em `lab/test/catalogo.test.ts`. As fotos são conferidas (arquivo existe e o sha256 bate) em `ref/test_catalogo.py`.

| Campo | Regra |
|---|---|
| `id` | único em todo o catálogo; as peças do grafo usam o mesmo id do grafo, e todas as do grafo têm ficha |
| `sistema` | um sistema do grafo (`dados/grafo.json`) |
| `codigos[]` | código Bajaj de 8 letras ou dígitos, sem espaço (ex.: JL402425, 39215811, LAE00017; exceção: código de terceiro com um hífen, como a bateria BAT-MTX9A), variante, status (`confirmado` ou `a confirmar`) e fonte (documento e local) |
| `catalogo` | prancha, item e quantidade no catálogo local da Bajaj, o da **carburada** BS IV (pode ser `null`) |
| `catalogoUg2` | opcional: `{prancha, item, quantidade}` (textos e número) no catálogo da **UG2 FI ABS** de 27/03/2026. Numeração própria: nunca misturar com `catalogo`. A ficha guarda o primeiro item da UG2 que usa o código; o mesmo código pode aparecer em outros itens (a página liga cada item à ficha pelo código). Fichas criadas pela P30 têm id `u<prancha>.<item>` (sufixo a, b… quando o mesmo item tem várias cores/versões), nome em português (`ref/catalogo/nomes_ug2.json`) e a pendência informativa `nome original no catálogo UG2: ...` |
| `modelo3d.nivel` | `L0` casca de terceiros, `L1` paramétrico (fatos), `A` aproximado (artístico), `M` medido, ou `null` |
| `modelo3d.detalhado` | opcional: GLB em `arquivo`, `nota`, `fotos`, `origem`. Com `partes`, a peça é um conjunto de malhas do arquivo, montadas e pintadas como na página do sistema (`lab/src/ui/pecas-soltas.ts`; a lista malha → ficha está em `docs/lotes/malhas-fichas-p81.md`). A malha `corrente` são os elos em volta das duas rodas. `centrar`: põe as malhas no centro do modelo simples. `porDentro`: rotas (com texto) onde ela aparece aberta |
| `modelo3d.mesmaDe` | opcional: id da ficha cujo modelo simples esta usa, quando a mesma peça tem uma ficha na carburada e outra na UG2. `soForma`: só uma das formas dele |
| `modelo3d.vista` | opcional: vista em que a ficha abre (`34`, `34t`, `lado` ou `moto`) |
| `dados/simples-da-malha.json` | modelo simples (L1) das peças que só existiam como malha, gerado por `GERAR=1 npx vitest run test/fichas-malhas.test.ts`. Vale só na ficha, não em `#MOTO` |
| `fotos[]` | arquivo em `lab/public/catalogo/fotos/`, tipo (`catalogo`, `anuncio`, `manual`), data, sha256; de anúncio: URL, loja e vendedor; de documento: documento e local |
| `compra[]` | URL https, loja, país, título, data e se a página foi aberta e conferida (`verificado`) |
| `trocaObrigatoria`, `pendencias[]` | do manual; o que falta para a ficha |

Fotos de anúncio são baixadas e versionadas com a proveniência (decisão do dono, 20/12/2026).

## Catálogo por prancha (dados/pranchas.json)

Segunda forma de ler o catálogo de peças (a primeira é a lista por sistema, em `#CAT/lista`), no estilo do catálogo da Bajaj e do da BikeAparts: seletor de catálogo, barra de pranchas à esquerda, a figura e a tabela de itens ao lado, busca nos dois catálogos e a faixa de fatos. Desde a P30 há **dois catálogos**; o padrão é o da UG2 (a geração da moto do dono). Rotas: `#CAT` e `#CAT/ug2` (UG2, primeira prancha), `#CAT/ug2/prancha-37/7` (a linha do item 7 em destaque), `#CAT/carburada`, `#CAT/prancha-28` e `#CAT/prancha-40A/27` (carburada) e `#CAT/<id>` (ficha).

| Campo de `dados/pranchas.json` | Regra |
|---|---|
| `padrao` | `ug2` |
| `catalogos.ug2`, `catalogos.carburada` | cada um com `rotulo` (texto do seletor), `catalogo`, `documento`, `nota` e `pranchas[]` |
| `pranchas[].chave` | número da prancha como texto; na carburada "40A" e "56A" são pranchas próprias |
| `pranchas[].titulo`, `titulo_pt` | título do catálogo (inglês) e em português |
| `pranchas[].imagem` | arquivo em `lab/public/catalogo/fotos/` (`ug2-NN.jpg` na UG2, 1400 × 990, a página do PDF; cópia em `manuais/img/ug2/`) |

Itens da **carburada** vêm das fichas (`catalogo.prancha` e `catalogo.item`; o sufixo "(prancha 40 A)" a página tira). Itens da **UG2** vêm de `dados/catalogo-ug2.json` (gerado por `ref/catalogo/ug2.py extrair`, que lê o PDF página a página pelas colunas do cabeçalho: descrição e observação em várias linhas, códigos que não têm 8 caracteres e linhas sem linha em branco entre elas; 55 pranchas, 969 itens) e cada item é ligado a uma ficha pelo código (`fichaDoItemUg2`). `python3 ref/catalogo/ug2.py base` (idempotente) monta o `pranchas.json`, grava `catalogoUg2` nas fichas, cria as fichas dos itens sem ficha e troca a pendência `variante:` por "vale para a UG2 (confirmado no catálogo da Bajaj de 2026)" quando o código do catálogo local consta igual na UG2. O `catalogo-ug2.json` só é carregado na página do catálogo. Testes: `lab/test/pranchas.test.ts` (imagem existe nos dois catálogos, cada item da UG2 cai numa ficha com o código, fichas novas passam em `problemasDoCatalogo`). Os catálogos Euro III/IV em `manuais/` têm outra numeração: seus códigos entram nas fichas como variante.
