# P73.1 · Costas do espelho da casca UG2

28/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P73.1", commit c73841b).

**Resultado: passou nos quatro critérios e está no site.** Os juízes deram o sim por margem estreita: a peça se reconhece, mas não é cópia fiel.

![Fotos do anúncio, P72 e P73.1](conferencia-p73-1.jpg)

| Critério | Pedia | Deu |
|---|---|---|
| 1. Mesma forma da peça real | 2 sins em 3 | 3 de 3 (P72: 0 de 3): passou |
| 2. Preferência às cegas, ordem trocada | os três preferem a nova | 3 de 3: passou |
| 3. Silhueta nas quatro fotos separadas, câmeras paradas | queda ≤ 0,002; nenhuma < 0,87 | 0,9168 (P72: 0,9166), pior 0,907: passou |
| 4. Testes e peso | todos; até +0,3 MB | vitest 910, Python 16, tipos, build, navegação (223), assuntos (726), tema e tela cheia; 12,19 → 12,28 MB: passou |

## O que foi feito

`ref/blender/casca_ug2_espelho.py`: carcaça com face quase plana e chanfro na borda; cava trapezoidal; braço em seções, de caixa rente à face na ponta até redondo e saltado na gola; sulco que some perto da gola; fenda da trava em "L". A frente, o contorno e a haste não mudaram.

O fundo da cava é pintado de escuro, porque a página não faz a sombra do sulco.

## O que os três juízes ainda apontam

- Ponta do braço em corte oblíquo com canto agudo; na real é romba, com dois cantos redondos.
- Cantos da ponta externa da carcaça redondos demais; vinco do chanfro macio.
- Sulco largo na ponta e que some cedo nos lados; na real é estreito e uniforme até perto da gola.
- Luva abaixo da sanfona quase cilíndrica; na real é um cone.
- Anel da gola quase fundido ao braço.

## Ressalvas

- As três fotos do anúncio serviram para modelar e para julgar; não há foto independente das costas. O julgamento diz se a peça foi copiada direito.
- A prancha mostrou três vistas das costas, e a da P72, uma. Os 0 de 3 da P72 vêm daquela prancha, com outros juízes; a comparação direta é a do critério 2.
- As imagens do modelo e duas das fotos foram clareadas (gama 1,6), iguais para as duas versões.
- Nenhuma foto mostra o braço de lado: o quanto ele salta junto da gola é suposição.

**Expectativa contra resultado:** acertei (dois ou três sins). O risco que apontei, a passagem para a gola, apareceu nas críticas de um juiz; a mais citada foi a ponta do braço.
