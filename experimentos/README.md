# Caderno de experimentos

Um arquivo por experimento: `E001-nome-curto.md`. Copie o [`_modelo.md`](_modelo.md).

**O mínimo cabe em cinco linhas.** Pergunta, previsão, resultado, diagnóstico e próxima pergunta. O resto é opcional: caderno pesado é caderno pulado.

## Regras

1. **A previsão vem antes da simulação**, com número, faixa e a conta à mão que a sustenta. Uma previsão escrita depois não vale.
2. **Uma variável por rodada.** Mudou duas coisas, não dá para saber qual causou o efeito.
3. **Diagnóstico com nome:** erro de parâmetro (o número estava errado), de modelo (falta física) ou numérico (o código ou o passo estão errados).
4. **Acertos também são registrados.** Eles mostram até onde a conclusão vale.
5. **Timebox:** se o experimento não fecha numa sessão de estudo, ele é simplificado ou dividido.

## Índice

| # | Pergunta | Estado |
|---|---|---|
| [E001](E001-transferencia-de-carga.md) | Como a altura do CG muda a transferência de carga? | rodadas 1 e 2 feitas (não cegas); rodada 3 aberta |
| [E002](E002-cadeia-do-freio.md) | Como a força na manete vira torque no disco? | aberto: 3 previsões |
| [E003](E003-frenagem-e-stoppie.md) | Distância de frenagem e limite de stoppie com μ constante | aberto: 3 previsões + validação |
| [E004](E004-do-pistao-ao-pneu.md) | Como a força do pistão chega ao pneu, peça por peça? | aberto: 3 previsões |
| [E005](E005-arrancada.md) | Em que marcha a NS200 acelera mais forte, e quando empina? | aberto: 3 previsões; validação do 0 a 100 passou na moto do teste (Monte Carlo ainda abaixo do P5) |
| [E006](E006-roda-travando.md) | O que acontece quando a roda trava? | aberto: 3 previsões |
| [E007](E007-abs.md) | O que o ABS muda no escorregamento? | aberto: 3 previsões |
| [E008](E008-whipple.md) | Por que a moto se endireita sozinha? | aberto: 3 previsões |
| [E009](E009-geometria-de-direcao.md) | Como o esterço e a freada mudam o trail? (em 3D) | aberto: 3 previsões + 3 observações na moto |
| [F5 · freio](F5-freio-dianteiro.md) | Como as peças do freio dianteiro trabalham juntas, no lugar? | aberto: 3 previsões + 6 observações na sua moto |
| [E010](E010-agachamento-e-mergulho.md) | Ao acelerar, a traseira abaixa ou levanta? Quanto o garfo afunda na freada? (D3 plano) | aberto: 3 previsões |
| [E011](E011-moto-inteira-3d.md) | A moto se endireita sozinha? Para que lado vai o guidão para virar? Quando o guidão balança (wobble)? (D3 em 3D) | aberto: 3 previsões |
| [E012](E012-carga-eletrica.md) | A partir de que rotação a bateria carrega? (validação inconclusiva) | aberto: 3 previsões |
| [E013](E013-embreagem.md) | A embreagem ainda segura o torque no limite de desgaste? (só verificação) | aberto: 3 previsões |
| [E014](E014-motor-pelo-ciclo.md) | A física do ciclo prevê os 24 CV? (validação fraca) | aberto: 3 previsões |
| [E015](E015-folga-da-corrente.md) | A folga do manual basta ao comprimir a suspensão? (só verificação; achado sobre a E010) | aberto: 3 previsões |
| [E016](E016-freio-traseiro.md) | Até onde o pedal leva antes de a roda traseira travar? (só verificação) | aberto: 3 previsões |
| [E017](E017-arrefecimento.md) | Parado em marcha lenta, a ventoinha liga e dá conta? (só verificação) | aberto: 3 previsões |
| [E018](E018-pressao-do-oleo.md) | Quanto cai a pressão do óleo quente em marcha lenta? E a luz do painel acende? (validação fraca; P07: o painel só confere a pressão numa janela de rotação e temperatura) | aberto: 3 previsões |
| [E019](E019-consumo-na-estrada.md) | Quantos km/l na estrada e qual a autonomia? (validação fraca) | aberto: 3 previsões |
| [F5 · trem](F5-trem-de-forca.md) | Como o giro do pistão chega ao pneu traseiro, engrenagem por engrenagem? | aberto: 3 previsões + 5 observações na sua moto |
| [F5 · foto](F5-reprojecao.md) | O modelo cai onde as peças estão na foto da moto BR? | aberto: 3 previsões; erro de reprojeção por peça medido |

Cada caderno tem as perguntas em cima e a verificação do Claude embaixo, fechada num bloco "Abrir". Responda antes de abrir.
