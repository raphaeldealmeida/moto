# P48 e P49 · Câmbio e comando de válvulas como mecanismos vivos (24/12/2026)

Só verificação: nenhum dos dois prevê dado publicado. A regra foi escrita antes de modelar, em `docs/margens.md`. Páginas: `#F5-TREM/cambio` e `#F5-TREM/valvulas`. Modelos em `ref/blender/cambio_ug2.py` e `ref/blender/valv_ug2.py`, testes em `lab/test/cambio3d.test.ts` e `lab/test/valv3d.test.ts`.

## Juízes

Três agentes por rodada, sem commits nem instruções do projeto, só com as imagens. As perguntas foram escritas antes de existir desenho. Os quinze explicaram o mecanismo antes de ler o texto. Os quadros da página, visíveis nos desenhos, dizem parte da resposta ("nenhum par preso", "a mola segura"). No câmbio, parte deles só soube pelo texto que os pares da 5ª e da 6ª param no neutro com a moto parada.

| Câmbio (média dos três) | Rodada 1 | Rodada 2 | Rodada 3 |
|---|---|---|---|
| Engrenagem dupla 3ª/4ª | 3,33 | 3,33 | 3,83 |
| Eixo de entrada | 4,00 | 3,83 | 4,00 |
| Eixo de saída | 3,67 | 4,00 | 3,67 |
| Estrela do tambor | 3,50 | 2,83 | 4,33 |
| **Garfo** | 2,83 | 2,83 | **3,33** |
| Garras da 6ª | 3,33 | 3,50 | 3,50 |
| Janelas da 1ª | 4,00 | 4,17 | 4,00 |
| Tambor | 3,00 | 3,00 | 3,50 |
| Trinco | 3,17 | 3,83 | 3,83 |
| **Por juiz** | 3,33 · 3,50 · 3,44 | 3,56 · 3,33 · 3,56 | 3,78 · 3,61 · 3,94 |
| **Rodada** | 3,42, não passou | 3,48, não passou | **3,78, passou** |

| Válvulas (média dos três) | Rodada 1 | Rodada 2 |
|---|---|---|
| Balancim | 3,83 | 3,67 |
| Cabeçote | 2,83 | 3,83 |
| Comando | 3,17 | 3,50 |
| **Guias** | 3,17 | **3,33** |
| Roda do comando | 3,50 | 4,00 |
| Tensor | 3,83 | 3,67 |
| Válvula | 3,50 | 3,83 |
| **Por juiz** | 3,43 · 3,43 · 3,36 | 3,71 · 3,79 · 3,57 |
| **Rodada** | 3,40, não passou | **3,69, passou** |

A segunda rodada do câmbio ficou a 0,02 do mínimo e não foi arredondada.

## O que mudou depois do último julgamento, sem novo julgamento

Só nomes, textos e detalhes de tela. A forma das peças e os modelos 3D são os julgados.

- **Câmbio:** o passo 4 mostrava a 2ª marcha com os números da 3ª no quadro; corrigido com os outros pontos de texto dos três últimos juízes.
- **Válvulas:** nomes que apontavam para a peça errada, o quadro ampliado, a cor das travas e as frases sobre os quatro tempos.

## O que é suposto

- **Câmbio:** a distância de 62 mm entre os eixos, o desenho dos sulcos do tambor, o lugar do tambor, dos garfos, do trinco e do eixo da troca, os cursos, as folgas, o pedal e a haste, e duas luvas lisas que ligam o tambor aos mancais. Os dentes de todas as engrenagens são os do manual. As fotos do manual são da versão a carburador.
- **Válvulas:** o levantamento de 6,5 mm, o círculo base do ressalto (sai da conta), a aceleração dele, os braços do balancim, o rolete, o tamanho da válvula, o passo e o número de elos da corrente, a biela e as carcaças. Os 34 dentes da roda foram contados na prancha da UG2; os 17 do virabrequim são a metade. Ângulos, altura dos ressaltos e folgas são os do manual da versão a carburador. A haste que cresce com o calor e a queima são ilustração.

## Críticas que ficaram

- **Câmbio:** o garfo segue abaixo de 3,5, com o braço mais comprido que o da foto, porque o lugar suposto dos eixos o define; no passo do seletor há muitas peças juntas; em 390 px a haste fica sem nome.
- **Válvulas:** as guias seguem abaixo de 3,5; cabeçote, tampa, cilindro e virabrequim são formas simples; a trava interna do tensor, a válvula torta e a queimada são citadas e não desenhadas; o passo 2 tem 10 nomes, mais que o limite de 8 do roteiro dos agentes.

## Divergências encontradas, sem mudança nos fatos (P50)

Resolvidas ou anotadas em 25/12/2026; o que se fez está na P50 de `docs/pendencias.md`. A lista abaixo é a do dia do julgamento.

- **Distância entre os eixos do câmbio:** pelo canal do garfo daria cerca de 44 mm, e pelas arruelas, 48 a 52 mm. O fato supõe de 55 a 75 mm.
- **Ordem dos pares:** `trem-forca.ts` desenha de 1ª a 6ª. As fotos mostram 1ª, 6ª, 4ª, 3ª, 5ª, 2ª.
- **Corrente do comando:** `lote18.ts` usa 36 e 18 dentes, passo de 8 mm e lado esquerdo. As fotos e o catálogo da UG2 mostram 34 e 17 dentes e lado direito. O código da corrente muda de JL511222 para JL511230.
- **Injeção:** a página dela desenha a válvula abrindo 7 mm e biela de 100 mm; a das válvulas usa 6,5 e os 95 mm do fato.
- **Balancins:** a foto mostra um parafuso na placa; a prancha da UG2, dois.

## Custo

| | P45 e P46 | P48 e P49 |
|---|---|---|
| Tempo de relógio, do pedido à publicação | cerca de 63 min | cerca de 4 h 20 min, das quais cerca de 1 h 35 min parado no limite de uso |
| Agentes | 11 | 17: 2 de modelagem e 15 juízes |
| Tokens dos agentes | cerca de 1,6 milhão | cerca de 2,5 milhões: 1,3 modelando e 1,1 julgando, sem contar os trechos cortados pelo limite |
| Rodadas | 1 e 2 | 3 no câmbio e 2 nas válvulas |
| Tamanho dos modelos 3D | 6,2 e 7,9 MB | 7,4 MB no câmbio e 4,2 MB nas válvulas |
