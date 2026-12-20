# Conferência do modelo detalhado: borracha da coroa JL131232 (p36.6), 20/12/2026

Teste piloto de como modelar uma peça a partir de fotos de anúncio e de como medir a qualidade, feito depois da revisão do dono ("a extrusão da silhueta piorou; pesquise métodos e verifique a qualidade").

## Versões

| Versão | Como foi feita | Vistas |
|---|---|---|
| v1 manual | 12 blocos e pontes desenhados à mão no Blender, com medidas estimadas | `lab/public/pecas/detalhado/vistas/p36.6-v1-manual.jpg` |
| v2 contorno extrudado | contorno recortado da foto de cima, média nos 6 setores, extrudado | `.../p36.6-v2-silhueta.jpg` |
| v3 modular (no site) | 6 módulos modelados em 3D a partir do inventário escrito por um juiz que só viu as fotos | `.../p36.6-v3-modular.jpg` |

## Duas medidas, porque uma só engana

1. **Silhueta (IoU)**, `ref/blender/comparar_foto.py`: área comum ÷ área total entre a silhueta do modelo e a peça recortada da foto, na mesma vista. É objetiva, mas só vê o contorno: premia a cópia do contorno (v2) e não enxerga relevo, furo, cavidade nem rebarba.
2. **Juiz (LLM como juiz)**: um subagente sem o histórico da modelagem vê as fotos e as vistas renderizadas (`ref/blender/renderizar_vistas.py`) e dá notas de 1 a 5 em 7 critérios: contorno de cima; número e arranjo das partes; perfil de lado e alturas; relevos do topo; proporções; acabamento; "parece a peça real". Na 2ª rodada as versões vão com nomes embaralhados (às cegas).

| Versão | IoU foto de cima (ml-1) | IoU foto de cima inclinada (mlmx) | Juiz 1 (geral) | Juiz 2, às cegas (geral) |
|---|---|---|---|---|
| v1 manual | 0,575 | — | 2 | 3 |
| v2 contorno extrudado | 0,818 (não vale: o contorno saiu desta foto) | 0,689 | 2 | 1,5 |
| v3 modular | 0,673 | 0,609 | — | 3 |

## O que os juízes disseram (resumo dos laudos)

- **Juiz 1** (inventário da peça, só pelas fotos): peça inteiriça; 6 módulos a cada 60°; cada módulo em coração, com uma cavidade aberta para o centro entre os dois lóbulos; módulos ligados por uma parede fina em U no diâmetro interno, com fenda aberta para fora; 6 linguetas em relevo no topo; 6 furos cegos (≈ 4–5 % do diâmetro); topo arredondado e linha do molde a meia altura; altura ÷ diâmetro ≈ 0,22–0,26; interno ÷ externo ≈ 0,42–0,48. Não dá para saber pelas fotos: face de baixo, profundidade da cavidade e dos furos, altura da parede em U, medidas absolutas.
- **Juiz 2** (às cegas): leu 12 blocos em 6 pares, separados por uma fenda estreita dentro do par e por um canal largo em U entre os pares; lingueta atravessando a fenda estreita, ao lado do furo; entalhe de fora raso e arredondado; furo central ≈ 36 % do diâmetro. Ordem: v1 ≈ v3 > v2. Para a v3, pediu: diferenciar as duas folgas; pôr as linguetas sobre a fenda; suavizar o entalhe; diminuir o furo central; um só vinco vertical na face de fora.
- **Os dois juízes concordam** que a extrusão do contorno (v2) é a pior. **Discordam** na leitura da topologia (6 módulos com cavidade × 12 blocos em pares); a nota da v1 mudou de 2 para 3 entre eles. Conclusão: um juiz só não basta.

## Pesquisa de métodos (resumo)

- **Gerar o 3D de uma foto por IA** (TRELLIS.2, Hunyuan3D 2.1, TripoSR): hoje são os melhores abertos, mas precisam de GPU NVIDIA com 10–24 GB (esta máquina não tem). Dá para rodar em serviços na nuvem (Hugging Face Spaces, APIs pagas), o que envia as fotos para fora e pode ter custo: decisão do dono. A malha sai sem escala e precisa de conserto e de escala pela prancha. Bom para peças orgânicas e fundidas; para peças com dimensões que importam, serve como rascunho visual.
- **Modelar por código com um modelo de visão em laço** (como o CADCodeVerify, ICLR 2025): o modelo escreve o script (Blender ou CadQuery), renderiza, compara com as fotos, corrige. É o que a v3 fez, com o inventário do juiz no lugar das perguntas.
- **Avaliar com um modelo de visão como juiz** (GPTEval3D, CVPR 2024; Hi3DEval; Eval3D): notas por critério ou comparação aos pares; a literatura mostra boa concordância com pessoas, com variação entre rodadas — daí usar mais de um juiz.
- **Fotogrametria** (muitas fotos em volta da peça): fora de alcance com fotos de anúncio; viável se o dono fotografar uma peça na mão.

## Rodada 3: v4 (revisão do dono), 20/12/2026

O dono pediu: vista de frente mostrando a face detalhada; lingueta quase quadrada (no modelo era um retângulo de base maior); pontas vivas como dentes de engrenagem (o modelo estava arredondado demais). A v4 aplica isso (`ref/blender/borracha_coroa.py`). A seção "comparar com uma foto" saiu da ficha: o método aprovado é script + juízes.

| Versão | IoU ml-1 | IoU mlmx | Juiz A (às cegas) | Juiz B (às cegas) | Média |
|---|---|---|---|---|---|
| v3 modular | 0,673 | 0,609 | 2,5 | 2,5 | 2,5 |
| v4 modular (no site) | 0,680 | 0,617 | 2,5 (preferida por pouco) | 3,0 | **2,75** |

- Os dois juízes preferem a v4 pelas pontas vivas.
- **Erro mais importante que resta, segundo os dois:** o miolo. A peça não tem anel interno contínuo; os módulos se ligam por paredes finas em U, e o contorno de dentro é ondulado.
- **Divergência com o dono:** os juízes veem a lingueta como barra grande, no sentido do raio; o dono a viu quase quadrada. Vale a leitura do dono até uma foto resolver.
- Outros pontos: furos maiores (5–6 mm) com rebaixo; linha do molde como friso fino; arestas de cima com arredondamento pequeno, mantendo as pontas vivas.
- Meta de 3,5 ainda não alcançada.

## Rodada 4: correções do dono e as versões v6 e v7 (20/12/2026): nenhuma substituiu a v4

**O que o dono viu nas fotos (vale como fonte, acima da leitura dos juízes até uma foto resolver):**
- A lingueta é **quase quadrada**; as laterais perdem altura até igualar o corpo, em **perfil de trapézio**. Por isso, de cima, parece um retângulo (visto na `JL131232-mlmx-1`).
- Na `JL131232-ml-1`, a peça parece **seis segmentos ligados pelas linguetas**. Cada segmento lembra um **V com a base quadrada e uma ala lateral**, e a **ponta do V ainda aparece**.
- As pontas dos contornos são vivas, como numa engrenagem (já na v4).

**O que a ampliação das fotos mostra (conferido por mim em recortes ampliados):** 12 blocos em 6 pares; dentro de cada par, uma fenda estreita atravessada pela lingueta em ponte; entre pares, um canal largo com a parede fina em U no fundo (a ponta do V); só 6 furos, num bloco de cada par, a ~0,80 do raio, com rebaixo; a lingueta fica a ~0,70 do raio e ~15° do furo, no sentido anti-horário visto de cima; há uma aba clara embaixo, contínua. Isso coincide com o que o 2º juiz da rodada 1 e o dono descreveram.

| Versão | Como | Juiz (às cegas, 1 só) | IoU ml-1 / mlmx |
|---|---|---|---|
| v4 (no site) | 6 módulos com cavidade, lingueta quase quadrada | **3,5** | 0,68 / 0,62 |
| v6 | 12 blocos em 6 pares, fenda estreita, canal largo, lingueta em trapézio sobre a fenda | **2** (leu 8 segmentos; lingueta pequena; miolo em anel) | 0,68 / 0,60 |
| v7 | v6 com a ponta do V avançando para o furo central e lingueta maior | não enviada: o furo virou hexágono, claramente pior à vista | — |

**Leitura honesta:**
1. A estrutura da v6 está certa segundo as fotos e o dono, mas o desenho ficou grosso e geométrico demais; o juiz só viu "8 pontas" e um anel. Acertar a **estrutura** não bastou: a **forma de cada bloco** (contorno irregular, em V com asa) precisa vir da foto.
2. A nota da v4 varia de 2,5 a 3,5 entre juízes: o ruído de um juiz só é da ordem de 1 ponto. Decisões por menos que isso precisam de 3 juízes.
3. O método "chutar a forma a partir da memória da foto" parou de convergir (v5, v6, v7). Candidatas guardadas em `ref/blender/candidatas/` e vistas em `lab/public/pecas/detalhado/vistas/`.

**Próximo método proposto (não executado):** traçar **um** segmento (60°) sobre a foto ampliada com grade, **com vértices escolhidos à mão** (contorno simplificado, sem serrilhado), e dar altura por regiões: aba de baixo, corpo, parede em U mais baixa, lingueta em trapézio. Repetir 6 vezes. Não é a extrusão do contorno inteiro da foto (rejeitada): é um polígono limpo, por região, com alturas diferentes. Conferir com 3 juízes às cegas.

## Rodada 5: um segmento traçado sobre a foto, repetido 6 vezes (v8), 20/12/2026: **entra no site**

O dono perguntou por que eu não desenhava um segmento perfeito e depois ligava todos. Foi o que a v8 passou a fazer, e o que faltou nas v6 e v7 (que montavam tudo de uma vez, de memória).

**Método (reaproveitável):**
1. `ref/blender/alinha_foto.py` acha o centro e o raio externo da peça na foto de cima; o ImageMagick reamostra a foto numa grade de 5 px/mm com o centro em (400, 400) e linhas a cada 5 e 10 mm.
2. Os vértices de **um** segmento foram lidos nessa grade, à mão, em milímetros; `ref/blender/sobrepor_segmento.py` desenha o contorno por cima da foto para conferir e corrigir.
3. Cada vértice recebe um raio fixo de 1,6 mm (`arredonda`): as dobras ficam macias e as pontas de fora, vivas.
4. O segmento é extrudado na altura toda; a região da parede em U (Y < 37 mm) é cortada a 72 % da altura; furo com rebaixo; lingueta em ponte (topo 14 × 13 mm, base 22 mm, 5 mm de altura) sobre cada fenda. Os 6 segmentos **não se tocam**: só a lingueta os liga (observação do dono). As folgas (≈ 3,4 mm) saíram da própria foto: o segmento ocupa 56,5° dos 60°.
5. Medidas do período: furo a 0,79 do raio, a 17° da lingueta no sentido anti-horário visto de cima; ponta do V a 22,5 mm do centro; fundo do canal a 34 mm.

**Resultado (3 juízes às cegas, ordem das versões trocada, 7 critérios):**

| Versão | Juiz 1 | Juiz 2 | Juiz 3 | Média |
|---|---|---|---|---|
| v4 (6 módulos) | 2 | 2 | 1,5 | **1,8** |
| **v8 (segmento traçado)** | 3,5 | 3,5 | 3,5 | **3,5** |

Meta de 3,5 alcançada; a v8 substitui a v4. IoU da silhueta: 0,785 contra a foto de onde saiu o traçado (não valida) e **0,659 contra a foto independente e inclinada**.

**O que os 3 juízes pedem (v9), nesta ordem de repetição:** (1) lingueta mais volumosa e alta, ponte em trapézio de topo plano; (2) furos 1,5 a 2× maiores, com cratera; (3) topo abaulado e cantos de borracha (raio 2–3 mm); (4) linha do molde saliente a meia altura e paredes verticais; (5) abertura central menos hexagonal.

**Limites:** as notas são de modelos de visão sem foto de baixo nem medida; a v8 foi traçada de uma só foto, e a nota mede semelhança de aparência, não dimensão. Medidas continuam estimadas. As rodadas 1 a 3 e as v6 e v7 ficam como histórico (a v8 não nasceu delas: nasceu do traçado).
