# Texto para colar no Plano v8 (Claude Docs), pendente

As ferramentas do Claude Docs não estavam na sessão de 21/12/2026. Depois de colar, reexportar para `docs/plano-v8.md` (rev. 118 em diante) e apagar este arquivo.

**Lugar:** na seção F8, junto dos itens já feitos (lote 1, ficha e moto inteira, método de modelagem 3D).

- [x] F8, borracha da coroa (JL131232, ficha p36.6), feita em 20 e 21/12/2026:
    - modelo detalhado **v8**: um segmento em V traçado sobre a foto de cima alinhada em milímetros e repetido 6 vezes; os segmentos são soltos e só as linguetas (topo quase quadrado, laterais em trapézio) os ligam (observação do dono);
    - 3 juízes às cegas, ordem trocada: **3,5 contra 1,8** da versão anterior (v4); meta de 3,5 atingida; IoU de silhueta 0,785 (mesma foto do traçado, não valida) e 0,659 (foto independente, inclinada);
    - versões v5, v6 e v7 (montadas de uma vez, de memória) não convergiram: nota 2 contra 3,5; guardadas em `ref/blender/candidatas/`;
    - modelo simples da moto refeito a partir do mesmo contorno (nova forma `prisma`), com as medidas da v8;
    - laudo em `docs/lotes/conferencia-p36.6.md` e lista de melhorias em `docs/lotes/melhorias-p36.6.md`.
- [x] Método de modelagem por **segmento traçado** (anéis, coroas, borrachas): alinhar a foto em mm, ler os vértices de um segmento na grade, conferir por sobreposição, arredondar com raio fixo, dar alturas por região, olhar o segmento sozinho e só então repetir; 3 juízes às cegas (média decide) e uma foto independente. O que o dono observa nas fotos vale mais que a leitura de um juiz.
- [x] Auxiliar `ref/navegador/captura.mjs`: imagem e erros de console de qualquer página do laboratório com o Chrome sem interface, para conferir o site quando as ferramentas de navegador não estão na sessão.
- [ ] Borracha da coroa v9 (pedidos dos 3 juízes): lingueta mais volumosa e alta; furos 1,5 a 2× com cratera; topo abaulado e cantos de borracha (2–3 mm); linha do molde saliente a meia altura e paredes verticais; abertura central menos hexagonal. Fotos que faltam: face de baixo, foto de cima sem inclinação e uma medição com paquímetro.
