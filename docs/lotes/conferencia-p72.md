# Conferência da P72: seis correções da casca UG2

28/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P72", commit 0df1f5b), com os mesmos cortes da P71.

**Resultado: não passou inteira, por causa do espelho, e está no site.** Os três juízes preferiram a casca nova nas quatro vistas, a nota passou de 3,5 e os testes passam. A regra previa este caso: publica-se com a falha escrita, sem segunda rodada.

![Antes (P70) e no site agora (P72)](conferencia-p72.jpg)

## Critérios

| Critério | Pedia | Deu |
|---|---|---|
| 1. Silhueta nas quatro fotos separadas | média ≥ 0,90, nenhuma < 0,87, queda ≤ 0,01 | média 0,917 (P70: 0,918), pior 0,907: passou |
| 2a. Preferência às cegas | os três preferem a nova | 4 a 0, 4 a 0 e 4 a 0: passou |
| 2b. Nota de forma | média acima de 3,5 | 4,0 / 3,5 / 3,5, média 3,67 (a da P70, com os mesmos juízes: 2,75): passou |
| 3. Oito peças | 2 sins em 3 por item | sete passaram; **espelhos 0 de 3: não passou** |
| 4. Testes do site | todos, com a casca nova | vitest 910 de 910, Python 16, tipos, build, navegação (223), assuntos (726), tema e tela cheia: passou |

Silhueta por foto: giro-03 0,907; giro-07 0,922; giro-10 0,910; giro-13 0,928. A câmera é ajustada pela própria silhueta, o que favorece o resultado.

| Item | P71 | P72 | O que os juízes ainda apontam |
|---|---|---|---|
| Capa do tanque com as abas | 1 de 3 | 3 de 3 | aba menor que a real; vincos do alto suavizados |
| Máscara com bolha e moldura | 3 de 3 | 3 de 3 | arredondada demais, faltam facetas |
| Grade e capas do radiador | 0 de 3 | 3 de 3 | lâminas menos fundas que as reais |
| Bancos | 3 de 3 | 3 de 3 | garupa alto, com a frente quase vertical |
| Rabeta com lanterna | 0 de 3 | 3 de 3 | larga e bojuda; a lente não dobra no canto |
| Para-lama dianteiro | 3 de 3 | 2 de 3 | perna lisa; falta o ressalto no alto |
| Tampas do motor | 3 de 3 | 3 de 3 | disco esquerdo pequeno; relevo raso |
| Espelhos | 2 de 3 | **0 de 3** | frente certa; o braço das costas é um bulbo oval, e o real é um relevo trapezoidal embutido, com sulco |

**O espelho:** a sanfona não atravessa mais a carcaça, que era o defeito do site, mas a forma nova do braço está errada. Continua aberto (P73).

## Ressalvas

- Com tudo rodando junto, um teste do arrefecimento estourou o tempo e quatro telas do teste de assuntos não carregaram a tempo. Repetidos sozinhos, passaram.
- Os defeitos corrigidos foram apontados pelos juízes da P71 nas mesmas quatro fotos. Elas já não são uma prova independente como na primeira vez.
- Três avaliadores foram chamados antes e não abriram nenhuma imagem, porque eu tinha posto as pranchas fora da pasta do projeto. Não votaram; os três que contam são outros, com a mesma instrução.
- As duas imagens do modelo no item 3 foram clareadas (gama 1,6) para a grade aparecer; as fotos do giro também são clareadas (1,7).

**Expectativa contra resultado:** acertei a preferência, a rabeta, a grade e a faixa da nota (3,3 a 3,7). Errei o maior risco: esperava a aba (3 de 3), e caiu o espelho, que não previ.

## O que foi feito

1. Rabeta: face de trás mais íngreme, até a ponta, com as lentes rentes (`face_rabeta`, em `casca_ug2_detalhe.py`); chapa preta no nascimento do braço da placa.
2. Tanque: aba mais plana, com o vinco leve e grafismo comprido; almofada em concha que segue a superfície em volta do canto.
3. Grade: aletas em meia-lua, largas junto das paredes, atrás das capas.
4. Vão da caixa da bateria fechado (`elet-unica.test.ts` passa sem mudança no teste).
5. Costas do espelho: braço liso com anel, sem sanfona atravessada.
6. Bordas: chapa preta recuada sob a capa, faixa longe da beirada e crista da quilha acertada.

Os scripts do repositório voltam a gerar a casca que está no site.
O arquivo da casca passou de 9,4 para 12,2 MB, e a página da moto demora mais para carregar em conexão lenta.

## O que falta (P73)

Costas do espelho (braço trapezoidal embutido, com sulco); perna e ressalto do para-lama; banco do garupa mais fino; aba mais alta; máscara com facetas; peso do arquivo.
