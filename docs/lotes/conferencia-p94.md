# P94: conferência da capa do tanque, terceira rodada

**Só verificação.** As fotos julgadas são as que serviram para modelar; nada aqui é medida da peça. Regra e notas: `docs/margens.md`, seção P94. Imagem: `conferencia-p94.jpg` (foto, antes, depois; embaixo, a moto inteira antes e depois).

## O que mudou

- **Vincos do topo:** saíram da grade. Cada um é uma curva só, achada no espaço por cerca de 110 marcas em sete fotos de quatro peças. A altura some para trás.
- **Painel da frente:** quase plano de lado a lado. Quatro fotos dão a borda da frente com 4 mm de curva e menos de 1 mm de barriga, a até 2,3 mm das marcas. O ajuste dos vincos já pedia o mesmo.
- **Assento dos parafusos da frente:** rebaixado, em faceta mais inclinada que o painel. O furo, redondo na foto de frente e achatado (0,56) na de cima, pede uns 42 graus; ficaram uns 35. Raio do furo: 5,2 mm, pelas mesmas fotos.
- **Peça preta de trás:** janelas e chanfro pela média das marcas de duas fotos, painel do meio mais alto, encaixe rebaixado sob a aresta.
- **Por dentro:** o avesso segue os vincos e os assentos, e por isso os canais ficaram mais fundos.

O furo da boca, a origem e a escala não mudaram.

## Folga com o tanque interno (mm; negativo = passa)

| Parte do tanque | Antes | Depois | Leitura |
|---|---|---|---|
| Casco | 2,8 | mais de 3,5 | livre |
| Flange da solda | −0,5 | 0,7 | era erro de forma da capa; resolvido |
| Grampos da frente | 1,4 | mais de 3,5 | livre |
| Buchas roscadas da frente | −0,5 | 1,0 | na moto, o parafuso aperta a capa ali: 1 mm de sobra é erro do modelo, não folga real |
| Prisioneiros de trás | −1,9 | −1,1 | erro de forma ou de escala |
| Suportes de trás | −5,0 | −5,0 | erro de forma ou de escala: não melhorou |
| Ponte de baixo × presilhas | −1,2 | −1,2 | não mudou; junto do parafuso da saia, pode ser contato de montagem, sem foto que prove |

Os contatos de trás ficam a uns 370 mm dos parafusos da frente. O tanque pode errar 4 % na escala, o que dá uns 15 mm ali: o erro cabe nele. Nas fotos do tanque montado (`JL171116-tanque-interno-montado-…`) não dá para ver com clareza se há coxim ou apoio entre os suportes e a capa, então não se afirma contato de montagem. Acertar isso é mexer no tanque, não na capa.

## Silhueta (IoU)

Fotos soltas, média de nove, com a câmera reajustada em cada versão: 0,962 antes, 0,959 depois (limite da regra: queda de 0,005).

Fotos do giro, com as câmeras paradas de `dados/casca-ug2-cameras.json` (o mesmo modo dos 0,910 da P92):

| Giro | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | 13 | 14 | média |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Antes | 0,8917 | 0,9171 | 0,9101 | 0,9145 | 0,9084 | 0,9137 | 0,9240 | 0,8820 | 0,9286 | 0,9106 | 0,8811 | 0,9060 | 0,9303 | 0,9190 | 0,9098 |
| Depois | 0,8909 | 0,9173 | 0,9099 | 0,9144 | 0,9081 | 0,9143 | 0,9243 | 0,8815 | 0,9288 | 0,9110 | 0,8813 | 0,9059 | 0,9302 | 0,9191 | 0,9098 |

Igual: nenhuma foto muda mais de 0,0008. Com a câmera reajustada em cada versão, a média vai de 0,9123 a 0,9126, com quedas de até 0,004 em seis fotos. É a moto inteira, não só a capa. Casca: 3,66 → 3,78 MB.

## O que ainda difere, pelos juízes

Aresta do lado mais viva na peça; painel da peça preta com bordas mais redondas; degrau dos assentos mais nítido; suportes de dentro com abas de base, não desenhadas; parede da saia colada às laterais. No 3D da moto inteira o reflexo na capa sai manchado, como no banco, porque a casca guarda a direção da luz em 8 bits; já era assim.
