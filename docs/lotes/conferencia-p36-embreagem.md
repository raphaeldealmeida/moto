# P36: conferência da embreagem em 3D (24/12/2026)

Só verificação: nenhum dado publicado foi previsto pelo modelo.

## De onde veio a forma do platô e do cubo

Dois agentes sem contexto leram as fotos da prancha 17 do catálogo UG2 (itens 5 e 9, uns 85 px cada). Os dois concordaram:

- cubo: 3 janelas de cerca de 50° entre 0,36 e 0,68 do raio, braços largos **sem furo redondo** (85 e 92 % de certeza), ressalto de 0,35 R;
- platô: furo de 0,37 R, degrau em 0,78 R, 3 setores altos e largos alternados com 3 recortes;
- as torres só podem passar pelas janelas (85 %, dedução). O modelo anterior tinha 3 furos redondos no cubo que não existem na foto: foram retirados.

Supostos: todas as alturas, a tela do cubo recuada, os copos das molas nos braços, as torres sobre os setores e a rampa delas, roscas, furos de óleo, número de dentes e estrias.

## Silhueta

| Peça | Foto | IoU | Vale como conferência independente? |
|---|---|---|---|
| Cubo | prancha 17, item 9 | 0,64 | não: é a foto usada para ler a forma, oblíqua, com sombra |
| Platô | prancha 17, item 5 | 0,44 | não: idem; a sombra cobre parte do fundo |

Não achei foto independente de nenhuma das duas peças da UG2 (YJP88009 e YJP88014). A foto DT551401 é do cubo anterior, de 4 furos.

## Juízes

Mesmas perguntas em todas as rodadas. Nota de 1 a 5, média de 8 itens.

| Rodada | Versão | Juízes | Média | Vale? |
|---|---|---|---|---|
| 1 a 3 | modelo simples | 2 por rodada | 3,12 · 3,47 · 3,44 | valeram; ver o aviso abaixo |
| 4 | platô e cubo no Blender | 3,50 · 3,19 · 3,75 | 3,48 | não passou |
| 5 | molas de ponta fechada, platô arredondado, rebites, riscos rosa, nome das molas | 3,69 · 3,19 · 3,69 | 3,52 | **anulada**: os juízes não estavam às cegas |
| 6 | as mesmas imagens da 5 | 3,69 · 3,56 · 3,75 | **3,67** | sim, às cegas |

**Por que a rodada 5 foi anulada.** Um juiz avisou que o seu contexto trazia a lista de commits, e o último dizia "forma em 3,44 de 5 (mínimo 3,5), falta refazer platô e cubo". A rodada 4 tinha o mesmo defeito. Antes de ver nova nota ficou decidido que só valeria uma rodada cega, com qualquer resultado. Ela usou agentes do tipo Explore, que uma sonda mostrou não receberem commits, instruções nem memória do projeto. As rodadas 1 a 3 também usaram agentes com a lista de commits, mas de antes dessa nota existir.

Notas por peça na rodada 6:

| Peça | Notas | Média |
|---|---|---|
| Conjunto montado | 3,5 · 3,5 · 3,5 | 3,50 |
| Molas | 3,5 · 4 · 4 | 3,83 |
| Placa levantadora | 4 · 4 · 4 | 4,00 |
| **Platô** | 3,5 · 2,5 · 3,5 | **3,17** |
| Cubo central | 4 · 3 · 4 | 3,67 |
| Disco de aço | 4 · 4,5 · 4 | 4,17 |
| Disco de fricção | 3,5 · 4 · 3,5 | 3,67 |
| Cesta | 3,5 · 3 · 3,5 | 3,33 |

Os três explicaram certo, só pelo desenho, o que gira, o que para e quem aperta. Depois da rodada só mudaram quatro frases do passeio (o semáforo, a força das molas, o parafuso na torre), sem novo julgamento.

**Críticas que ficaram:** platô mais vazado do que na foto; dedos da cesta largos e lisos; abas dos discos grossas; folga pouco visível, mesmo 6 vezes maior; a mola de baixo, cortada, vira pedaços soltos; no passo 3 a torre com o parafuso não aparece cortada.

**Atualização de 31/12/2026 (P92):** o cubo julgado aqui tinha 36 dentes, supostos, com raio de 47 mm. Foi refeito com 30 dentes e 43,4 mm, e os setores do platô, que ficam dentro dele, encolheram para caber; as notas acima são da forma antiga. Detalhes em `docs/pendencias.md`, P92.

**Atualização de 01/01/2027 (P53):** discos com as cotas publicadas, anéis e cubo corrigidos, e seis juízes novos às cegas. Cubo 3,5, 3,5 e 3,5; platô 2, 2 e 2 pela face das torres e 3, 2,5 e 3 pela do motor: os seis dizem que a foto não mostra torres altas. Notas e medições em `docs/margens.md`, P53.

**Atualização de 01/01/2027 (P110):** a foto do platô mostra a face do motor, com a peça de pé sobre as torres; por isso elas não aparecem. Platô refeito: 3,5 na face do motor. Laudo em `conferencia-p110.md`.
