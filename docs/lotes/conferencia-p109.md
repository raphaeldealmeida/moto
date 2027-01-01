# P109 · Tensor, vista da boca com a câmera da foto

01/01/2027. Só verificação: nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P109", commit ed4bfc6).

**Resultado: passou na boca, no fundo e de lado; um item não passou.** Os três juízes escolheram a forma nova na boca, entre três formas. Dois deles ainda veem pequenos degraus nas pontas do anel de trava. A rodada era única: a forma nova fica, com a falha escrita.

![Foto, antes (P79) e agora (P109): boca, boca de perto, fundo, fundo de perto e de lado](conferencia-p109.jpg)

## O que a câmera da foto mostrou

A foto 3 foi tirada a uns 13 cm da peça. Com a mesma perspectiva, a ponta redonda enorme e boa parte da diferença das garras aparecem também no modelo. As garras da foto têm 2,4 mm, menos que os 2,7 da P79: **elas pareciam finas porque faltava o sulco ao lado, e não por falta de espessura.**

O `comparar_perspectiva.py` só serve para a roda (pede o pé da válvula e o aro de 464 mm). O método dele, com só a câmera se ajustando, foi refeito para qualquer peça com furos conhecidos em `ref/blender/perspectiva_pecas.py`. As câmeras foram ajustadas pela forma da P79, e não pela nova. Sobreposição das silhuetas: 0,975 na boca, 0,979 no fundo e 0,940 de lado.

## O que mudou

- **Sulco:** aberto até dentro do corpo, entre a placa (8,8 mm de raio) e as garras (9,55). Em frente às abas ele tem fundo, 1,3 mm abaixo delas.
- **Perto do anel:** a canaleta não tem mais as quinas quebradas, que pareciam degraus. O anel ficou com 0,75 mm de largura, e a aba ganhou os dois riscos finos da foto.
- **Borda do flange:** arco de 1,2 mm de raio, no lugar do chanfro. O pé do anel plano é uma curva. O contorno das pontas deixou de ser facetado.
- **Fundo:** furo de 9,2 mm, onde acabam os setores claros; rasgos de 1,3 mm. **O tampão mudou junto:** a parte que entra no furo foi de 9,7 para 8,9 mm.
- **Ponta redonda:** 14,4 mm de diâmetro (era 13,8). Não estava na pendência; as fotos 1 e 3, com a câmera de cada uma, dão 14,5.
- **Lente do corte:** passa 0,8 mm mais para dentro, na base da placa, para mostrar o furo e as abas numa peça só.

## A regra, item por item

| Critério | Deu |
|---|---|
| 1. Boca: dois de três escolhem a nova, com média de 3,5 ou mais | três de três, média 3,67: passou |
| 2. Fundo e de lado: média de 3,5 ou mais, sem preferirem a P79 | 4,17 e 3,50, 3 a 0 nas duas: passou (de lado, no limite) |
| 3a. Sulco escuro e fundo | 3 de 3, todos com a ressalva de que nos lados é mais claro ou mais estreito que na foto: passou |
| 3b. Anel de trava sem degraus a mais | 1 de 3: **não passou** |
| 3c. Borda do flange arredondada | 3 de 3: passou |
| 3d. Setores e rasgos na proporção da foto | 3 de 3: passou |
| 4. `tensor3d.test.ts` e `tensor-ficha.test.ts` | passaram |
| 5. Outras peças idênticas | 22 das 27 malhas iguais ponto a ponto; mudam corpo, placa, anel de trava, ponta e tampão: passou |

| Juiz | Boca: nova / P79 / P77 | Fundo: nova / P79 | De lado: nova / P79 |
|---|---|---|---|
| 1 | 3,5 / 2,5 / 2,5 | 4 / 3 | 3,5 / 3 |
| 2 | 3,5 / 3 / 2,5 | 4,5 / 3,5 | 3,5 / 3 |
| 3 | 4 / 3 / 2,5 | 4 / 3 | 3,5 / 3 |
| Média | 3,67 / 2,83 / 2,50 | 4,17 / 3,17 | 3,50 / 3,00 |

As notas não se comparam com as da P79 (3,61), porque a câmera e as cores das imagens mudaram.

## O que os juízes ainda apontam

- Degraus pequenos nas pontas do arco de cima, ao lado da aba, e um entalhe à esquerda, que é a folga entre as pontas do anel.
- Garras agora um pouco **largas** (0 de 3 disseram que têm a espessura da foto) e de cantos vivos; na foto os cantos são arredondados.
- Falta o rebaixo inclinado, de canto curvo, à esquerda da fenda; no lugar há um risco horizontal.
- Os rasgos do fundo se abrem em curva para o centro na foto; no modelo são retos.
- A lâmina da chave é curta e aparece de perfil. O tamanho é o do manual (p. 5-13). Na foto 2 a estrela e a chave estão giradas 30° em relação ao modelo; girá-las mexe também no rasgo do parafuso e na ponta da mola.
- O furinho da ponta está virado para cima; na foto 1 fica à esquerda.

## Ressalvas

- As fotos serviram para modelar e para julgar; não há foto independente.
- As imagens saem do Blender. A ficha, a vista por dentro e a lente ainda não foram vistas na tela do site.
- O ajuste das duas fotos juntas sugere a boca uns 1 mm mais baixa que no modelo; a altura da luva não foi mudada, porque o mesmo ajuste erra a espessura do flange.
- **Suposto:** a fundura do sulco, dos riscos da aba, do rebaixo e da canaleta; a ponte entre a placa e as abas; a ponta do tampão; e, como antes, a rosca, a fita e o curso.
- O modelo simples da moto (`lab/src/pecas/lote18.ts`) segue com a ponta de 13,8 mm; a diferença fica dentro do teste.
