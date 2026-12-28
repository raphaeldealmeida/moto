# Conferência da P69: acabamento da casca UG2

27/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P69").

**Resultado: quatro dos cinco critérios passaram. A nota de forma dos juízes não passou:** ficou em 3,50 nas três rodadas, e a regra pedia acima de 3,5. A casca nova foi publicada assim mesmo, porque os três juízes de cada rodada a preferiram à anterior em todas as vistas e os sete pedidos do dono foram atendidos. O que falta está na P70.

## Critérios

| Critério | Pedia | Deu |
|---|---|---|
| 1. Silhueta nas quatro fotos separadas | média ≥ 0,90, nenhuma < 0,87, queda ≤ 0,01 | média 0,921 (P68: 0,918), pior 0,909: passou |
| 2a. Preferência às cegas | os três preferem a nova | 3 de 3 nas três rodadas: passou |
| 2b. Nota de forma | média acima de 3,5 | 3,50 nas três rodadas: **não passou** |
| 3. Sete pedidos do dono | 2 sins em 3 por item | 3 em 3 nos sete, na última rodada: passou |
| 4. Tela cheia | dois modos, computador e 390 px, com e sem suporte do navegador | `tests/moto-cheia.mjs`, sem falha e sem erro de console: passou |
| 5. Raio X | ≥ 95 % das amostras dentro da caixa da casca | farol, painel e silencioso passam (`lab/test/raiox-ug2.test.ts`) |

Silhueta por foto: giro-03 0,909; giro-07 0,929; giro-10 0,916; giro-13 0,931. Nas 14, de 0,884 a 0,931. A câmera é ajustada pela própria silhueta, o que favorece o resultado. As quatro separadas foram medidas a cada rodada, mas a forma foi corrigida só pelas dez de modelagem.

## Juízes

Nove juízes sem contexto, três por rodada, com a mesma instrução e a ordem trocada. Comparam a casca da P68 com a nova.

| Rodada | Nova | P68 | Farol (item 1) | Outros seis itens |
|---|---|---|---|---|
| 1 | 3,5 / 3,5 / 3,5 | 3 / 3 / 3 | 2 de 3 | 3 de 3 |
| 2 | 3,5 / 3,5 / 3,5 | 3 / 3 / 3 | 1 de 3 | 3 de 3 |
| 3 | 3,5 / 3,5 / 3,5 | 2,75 / 2,8 / 3 | 3 de 3 | 3 de 3 |

- **Entre a 1ª e a 2ª:** máscara estreita sobre corpo escuro recuado, lado do tanque numa face só, caixa do escape de cantos vivos, cubo dianteiro, mola e copo do freio. Uma barra escura entre as lentes quebrou a "peça única" do farol; foi erro meu.
- **Entre a 2ª e a 3ª:** farol de lente única com refletor, lanterna clara e mais larga, braço treliçado do suporte de placa, sobras da moto antiga retiradas.
- **Depois da 3ª, sem novo julgamento:** aro da tampa do tanque assentado, lascas da lanterna, lente do farol rente à moldura.
- **Por que parei na terceira:** repetir juízes até sair 3,6 seria escolher o resultado. O que eles ainda descontam é a malha da artista, que pede peça nova.

## O que os juízes ainda apontam (P70)

- Viga do quadro mole e fundida à tampa lateral; na foto é larga, com cotovelo marcado.
- Região do motor e do radiador aberta demais.
- Quilha (protetor inferior) curta e em pedaços; na foto é uma lâmina contínua.
- Aba do tanque arredondada embaixo e pequenas emendas na chapa do tanque.
- Corrente com elos que parecem discos soltos; coroa ondulada perto dos dentes; espelhos facetados; pedaleiras do garupa em pé.
- Caixa do escape mais alta e curta que a da foto.

## O que não foi conferido

- **Riscos do esticador:** o dono descreveu as ranhuras de medida; na foto dele aparecem os dentes da borda, não os riscos. O desenho dos riscos é suposto.
- **Tampa do tanque:** não achei foto da tampa da UG2. O lugar vem do furo da capa (anúncio 56JL227T); o desenho é o tipo comum de seis parafusos da prancha 41.
- **Caixa do escape por baixo:** nenhuma foto mostra o fundo dela.
- **iPhone de verdade:** o caso sem suporte foi simulado, tirando a função do navegador.

## Referências usadas

Catálogo UG2 (pranchas 20, 26, 41, 46 e 47), giro da Bajaj, fotos do dono (não publicadas) e anúncios da Part On Wheels, 99rpm e Safexbikes, com origem nas fichas do catálogo. eBay e Mercado Livre recusaram o acesso e não foram usados.
