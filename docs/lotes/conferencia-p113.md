# P113 · Tensor da corrente do comando, acabamento

01/01/2027. Só verificação: nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P113", commit aa1b1f3).

**Resultado: melhor nas três vistas, mas o anel de trava não passou.** Os três juízes preferem a forma nova nas três vistas. Nenhum deu o anel por limpo: resta um degrau pequeno sobre a garra esquerda.

![Foto, antes (P109) e agora (P113): boca, fundo e de lado](conferencia-p113.jpg)

## O que mudou

- **Garras:** 2,4 mm de espessura (eram 2,45), com os cantos em curva de 0,7 mm.
- **Anel de trava:** canaleta com 0,07 mm de folga (eram 0,11) e abertura do anel de 5° (eram 15°).
- **Rebaixo ao lado da fenda:** canto em curva e borda que desce até o flange. Antes era um degrau reto e curto.
- **Fundo:** os seis rasgos se abrem em curva para o centro.
- **Giro de 30°:** estrela, chave, rasgo do parafuso e ponta de dentro da fita, juntos. A fita passa de 8,5 para 8,4 voltas (suposto). A rosca e os lados retos da haste não giram.

## A regra, item por item

| Critério | Deu |
|---|---|
| 1. Anel de trava limpo, dois de três | 0 de 3: **não passou**. Os três dizem que a P109 tem o mesmo degrau, mais comprido |
| 2. Nenhuma vista abaixo da P109, na mesma rodada | boca 4,0 contra 3,5; fundo 4,0 contra 2,83; de lado 3,67 contra 3,33; 3 a 0 nas três: passou |
| 3a. Garras em curva, espessura da foto | 3 de 3: passou (um acha os cantos de baixo redondos demais) |
| 3b. Rebaixo como na foto | 2 de 3: passou; na boca ele aparece fraco |
| 3c. Rasgos que se abrem em curva | 3 de 3: passou |
| 3d. Estrela e chave no ângulo da foto | 3 de 3: passou |
| 4. `tensor3d.test.ts` e `tensor-ficha.test.ts` | passaram, com um teste novo do alinhamento |
| 5. Outras peças idênticas | 23 das 27 malhas iguais ponto a ponto; mudam corpo, anel, parafuso e chave: passou |

| Juiz | Boca: nova / P109 | Fundo: nova / P109 | De lado: nova / P109 |
|---|---|---|---|
| 1 | 4 / 3,5 | 4 / 3 | 3,5 / 3,5 |
| 2 | 4 / 3,5 | 4 / 3 | 3,5 / 3 |
| 3 | 4 / 3,5 | 4 / 2,5 | 4 / 3,5 |
| Média | **4,0** / 3,5 | **4,0** / 2,83 | **3,67** / 3,33 |

**Contra as notas antigas da P109** (boca 3,67, fundo 4,17, de lado 3,50), o fundo fica abaixo em número: 4,0. Foram outros juízes: nesta rodada a mesma malha da P109 teve 2,83 no fundo. A regra compara na mesma rodada.

**Por que o anel não voltou à P109.** A regra manda voltar a parte que falhou quando der para separar. A canaleta é parte do corpo, que passou, e o aspecto do anel depende dos cantos novos das garras; voltar daria uma mistura que ninguém julgou, com o degrau mais comprido. Ficou a forma nova, com a falha escrita. Numa leitura mais dura da regra, ele voltaria.

## O que os juízes ainda apontam

- O degrau do anel é a abertura entre as pontas dele, em cima da garra esquerda.
- O rebaixo é raso na vista da boca; na foto é fundo, com borda nítida.
- As arestas da fenda são vivas; na foto, arredondadas. Falta a linha vertical do corpo, à esquerda dela.
- Recortes pequenos em volta do furo do fundo, no pé dos rasgos.

**Registro:** a malha publicada é a julgada (mesmo sha256) e as pranchas dos três juízes existem, com a ordem trocada; as respostas deles não ficaram gravadas, e as notas são as que o autor da rodada anotou.

**Suposto:** a fundura do rebaixo (0,8 mm), dos rasgos e da canaleta, e tudo o que fica por dentro.
