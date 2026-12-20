# Melhorias futuras: borracha do amortecedor da coroa (JL131232, ficha p36.6)

Estado em 20/12/2026: o dono ficou satisfeito com a **v8** (commit 3d7f438) e pediu para anotar o que dá para melhorar depois, inclusive com outro modelo e outro harness. **Nada aqui foi executado.** Histórico completo em `docs/lotes/conferencia-p36.6.md`.

## Onde está tudo

| O quê | Onde |
|---|---|
| Gerador do modelo publicado (v8) | `ref/blender/borracha_coroa.py` |
| Alinhar a foto de cima em mm | `ref/blender/alinha_foto.py` (+ ImageMagick, 5 px/mm, centro em 400,400) |
| Desenhar o contorno do segmento sobre a foto | `ref/blender/sobrepor_segmento.py` |
| Renderizar vistas (cima, lado, 3/4) | `ref/blender/renderizar_vistas.py` |
| IoU da silhueta contra uma foto | `ref/blender/comparar_foto.py` |
| Versões antigas (v4, v7) | `ref/blender/candidatas/` |
| Modelo no site | `lab/public/pecas/detalhado/p36.6-borracha.glb` |
| Fotos | `lab/public/catalogo/fotos/JL131232-*` (ml-1 e mlmx-1 de cima; stocknuts-1 e mlco-1 de lado) |
| Blender | 4.2 LTS em `~/opt/blender-4.2.23-linux-x64` (atalho `~/.local/bin/blender`) |

Comandos (da raiz do repositório; a pasta `.tmp-borracha/` é local e fora do git):

```bash
blender -b --python ref/blender/borracha_coroa.py -- saida.glb relatorio.json [solo]   # "solo" gera só um segmento
blender -b --python ref/blender/renderizar_vistas.py -- saida.glb prefixo               # prefixo-cima/-lado/-34.png
blender -b --python ref/blender/comparar_foto.py -- saida.glb foto.webp dif.png dif.json frente
```

## O que os juízes apontaram (todas as rodadas, sem repetir)

Ordem de prioridade, pela frequência entre os 3 juízes da rodada 5 e as rodadas anteriores:

1. **Lingueta** (apontada por todos): hoje fina e baixa. Na peça é uma ponte em trapézio, grossa e alta, de topo plano, que sobe da borda do U até o bloco vizinho. Observação do dono, que vale mais: topo **quase quadrado**, laterais descem em rampa até o corpo (trapézio), e é a **única ligação** entre segmentos. No script: `TAB_TOPO`, `TAB_BASE`, `TAB_ALT`, `TAB_RAD`; testar altura 6–8 mm e largura radial maior.
2. **Furos**: pequenos, parecem pontos. Na peça são largos, com cratera e borda marcada: 1,5 a 2 vezes o diâmetro atual (hoje Ø 6 mm com rebaixo Ø 9,6 mm × 2,4 mm; ver a lista de cilindros em `borracha_coroa.py`).
3. **Topo abaulado e cantos de borracha**: a peça real é moldada, com raio de 2 a 3 mm nas bordas de cima e transição macia; hoje o bevel é 1,6 mm e a face é plana (`aplicar(peca, "arred", "BEVEL", ...)`). Manter as pontas de fora vivas (pedido do dono).
4. **Linha do molde**: friso saliente a meia altura, acompanhando o contorno do bloco, e paredes laterais verticais (hoje sem linha e com facetas).
5. **Abertura central**: sai hexagonal; na foto o vazado é recortado pelos U (fundos e estreitos, paredes paralelas, fundo reto). Pode ser leitura do contorno traçado: rever os vértices do U (`SEGMENTO`, perto de (−9; 34) e (3,5; 34,5)).
6. **Irregularidade de borracha moldada**: leve variação de superfície, rebarbas pequenas; baixa prioridade.
7. **Proporções do anel** (um juiz): vão central e U parecem grandes e finos; segmentos mais largos. Conferir com a foto, não só com o juiz.

Observações de método dos juízes:
- Um juiz sozinho varia cerca de 1 ponto (a v4 recebeu 2,5, 3,0 e 3,5 de juízes diferentes): usar **3 juízes** e a média.
- Julgar **às cegas** e com a **ordem trocada**; o juiz também descreve a peça pelas fotos antes de dar nota (o inventário serve de checagem).
- O IoU de silhueta não vê relevo, furo nem cavidade, e premia a cópia do contorno: nunca decide sozinho.
- Renderização de anúncio (imagem gerada) só ilustra forma, não serve de fonte.

## O que as fotos ainda não mostram (precisa de foto nova)

- **Face de baixo** (suposta plana, com aba): uma foto de baixo resolveria.
- **Profundidade** dos furos, do rebaixo e do U; **espessura** das paredes; altura da parede em U (suposta em 72 %).
- **Medidas**: tudo vem da escala da foto (raio externo 71,5 mm) e da proporção da foto de lado; nenhuma medida real. Uma cota publicada ou uma medição do dono (paquímetro) fecha isso.
- Uma foto de cima **sem inclinação** e independente do traçado, para um IoU que valide.

## Retomar com outro modelo ou harness

O que precisa existir: Blender 4.2 (modo `-b`), ImageMagick (`convert`, `montage`), Python 3 sem pacotes extras (o `numpy` só está no Python do Blender), a capacidade de **ler imagens** e de lançar **juízes independentes** (subagentes ou outro modelo, sem o histórico da modelagem). O pipeline não depende do Claude Code em si.

Protocolo de cada rodada:
1. Mudar `borracha_coroa.py` (um assunto por vez), gerar o GLB e as vistas.
2. Olhar o **segmento sozinho** (`solo`) contra a foto alinhada antes de montar os seis.
3. Gerar uma folha de vistas por versão (cima, lado, 3/4) e nomear as versões ao acaso (P e Q), trocando a ordem entre juízes.
4. Enviar a 3 juízes o texto abaixo; guardar os laudos e a média; a versão nova só entra se a média subir (meta: ≥ 3,5, e acima da versão anterior).
5. Registrar em `dados/catalogo/roda_t.json` (campo `modelo3d.detalhado`: origem, nota, conferência, juízes) e em `docs/lotes/conferencia-p36.6.md`; o teste `python3 ref/test_catalogo.py` confere os arquivos.

Texto do juiz (trocar os caminhos):
> Você é um juiz independente e exigente de modelos 3D de peças mecânicas. Peça real: borracha do amortecedor da coroa (código Bajaj JL131232), Dominar NS200 / Pulsar NS200. Leia as fotos reais (`JL131232-ml-1.webp` e `JL131232-mlmx-1.webp`, de cima; `JL131232-stocknuts-1.jpg`, de lado) e as duas folhas de vistas P e Q (a rotação da vista de cima é arbitrária). 1) Notas de 1 a 5 para P e Q, com meia frase cada: a) contorno de cima; b) número, arranjo e simetria; c) perfil de lado e alturas; d) relevos da face de cima (linguetas, furos, cavidades); e) proporções; f) acabamento; g) "parece a peça real"; nota geral (pode usar meio ponto). 2) Qual é mais fiel e por quê (2 linhas). 3) Até 5 diferenças que ainda restam no melhor, da mais importante para a menos, dizendo o que mudar. Seja rigoroso: 5 só se for difícil distinguir da peça real.

Ideias para um harness ou modelo diferente:
- Um modelo com **visão mais forte** pode ler os vértices do segmento direto da grade e propor correções ao contorno depois de ver a sobreposição, em laço (renderiza, compara, corrige), como no CADCodeVerify.
- Um modelo de **geração de 3D a partir de imagem** (TRELLIS.2, Hunyuan3D) só entra com autorização do dono: envia as fotos para fora, pode cobrar e pede GPU que esta máquina não tem. Serviria como rascunho de relevo, com escala refeita pela prancha.
- **Fotogrametria**, se o dono fotografar uma peça de vários ângulos (a foto de anúncio não permite).
- Com **suporte ao Chrome**, dá para achar mais fotos por código (Google, aspas) e conferir a ficha no navegador depois de publicar.

## Pendências relacionadas

- ~~Refazer o modelo simples a partir do contorno da v8~~ **feito** (21/12/2026): `lab/src/pecas/lote01.ts` extruda o mesmo segmento (nova forma `prisma`) e põe as linguetas em caixa; medidas Ø 139,7 mm e 37 mm de altura total, coerentes com o GLB (teste em `lab/test/lote01.test.ts`).
- ~~Conferir a ficha da v8 no navegador~~ **feito**: ficha e moto inteira conferidas com o Chrome sem interface (`ref/navegador/captura.mjs`); sem erros de console além do `favicon.ico` do servidor local.
- **Plano v8** (Claude Docs): registrar as rodadas 4 e 5, o método e esta lista. A cópia local está na rev. 117. O texto pronto para colar está em `docs/lotes/plano-pendente.md`. As ferramentas do Claude Docs não estavam na sessão de 21/12/2026.

## Conferir o site sem as ferramentas de navegador

```bash
cd lab && npx vite build && npx vite preview --port 4173 &       # servidor local
node ref/navegador/captura.mjs "http://localhost:4173/#CAT/p36.6" .tmp-borracha/ficha.png --largura 1100 --altura 900 \
  --js "document.querySelector('input[name=modelo3d][value=simples]').click(); 1" --selecionar ".palco-peca"
```
A imagem tem de ficar dentro da pasta do projeto para o Claude Code abri-la. O auxiliar lista erros do console no fim.
