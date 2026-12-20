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
| Sistema | id único; lista os experimentos que usam as peças dele (a página do experimento ganha o link para o 3D); diz em que página 3D aparece (`F5`, `F5-TREM`) |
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
