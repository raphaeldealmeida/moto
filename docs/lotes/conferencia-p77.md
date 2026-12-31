# P77 · Tensor da corrente do comando por dentro

31/12/2026. Só verificação: nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P77", commit 2a91d5c).

**Resultado: passou na segunda rodada e está no site**, em `#F5-TREM/valvulas`: "O que ver" → "O tensor por dentro", e "Separar" → "o tensor da corrente".

![Modelo e fotos do anúncio](conferencia-p77.jpg)

## O que mudou no que se sabia

- **É um tensor de rosca, não de catraca.** Os manuais mandam girar o parafuso no sentido horário para recolher a haste. As fotos mostram a ponta de uma fita de mola enganchada na fenda do corpo, uma placa com furo de lados retos e uma haste com lados retos. A patente US4959041A (Fig. 5, 6 e 19), de outro fabricante, descreve esse arranjo.
- **O modelo antigo estava errado:** uma haste redonda de 12,6 mm num corpo com furos a 33,6 mm. Pela foto, os furos ficam a 40 mm.
- O texto da página falava numa "trava não desenhada". A "trava" é o atrito da rosca.

| Critério | Deu |
|---|---|
| 1. Os três explicam o que empurra, por que não gira e por que não volta | três em três, nas duas rodadas: passou |
| 2. Nada atravessa nada: 13 posições do curso e 41 pontos ao separar; o teste acusa três erros forçados | passou (`lab/test/tensor3d.test.ts`) |
| 3. Forma por fora, média ≥ 3,5 | rodada 1: 3,33 · 3,5 · 3,5, média 3,44, **não passou**; rodada 2, juízes novos: 3,83 · 3,83 · 3,83, média 3,83: passou |
| 4. Horário, visto de fora, recolhe | passou, com teste |
| 5. Medida sem fonte aparece como suposta | passou: legenda, cartões e tabela de medidas |
| 6. 390 px e computador sem erro; outros testes | passou: vitest 925, Python 16, tipos, build, assuntos (726) |

**Navegação (223 conferências), quatro vezes:** as duas primeiras falharam só em `simuladores/cameras/`; a terceira, no build final, só em `#F5/legada/pinca` no celular; a quarta, no mesmo build, passou sem problema.

- `simuladores/cameras/`: o Tailwind, que a página baixa de fora, levou de 8 a 9 s, e o teste espera menos. O teste do tema parou na mesma página; com espera de 14 s, passou inteiro.
- `#F5/legada/pinca`: "Cannot read properties of undefined (reading 'x')", uma vez. Não se repetiu em 6 aberturas isoladas em 390 px nem na quarta passada. A P77 não mudou `f5freio.ts` nem `mecanismo.ts`. **A causa não foi achada.**
- O teste de assuntos acusou `F5-FREIOT` quando rodou junto com outros dois, e nada quando rodou sozinho.

## O que a correção mudou

- **A haste estava 15 mm curta.** A peça nova vem recolhida pela chave; eu tinha lido a foto como posição intermediária. O assento do tensor no cilindro foi para trás.
- Miolo em estrela mais fundo, ponta da haste mais baixa, janelas largas, rebaixo ao lado da fenda, lados retos a 45° da fenda.
- **A imagem dos juízes também mudou:** ganhou luz ambiente e a fita da mola, que na rodada 1 faltava. Parte da melhora da nota pode vir daí, e não só da forma.

## Mudou depois do último julgamento, sem novo julgamento

Textos (quando a chave sai, "parafuso de dentro", para que serve o anel de trava), a legenda da seta verde, o lugar do nome "Placa" e a chave, que some antes da borda da tela. A forma é a julgada.

## O que é suposto

Rosca (2,5 mm por volta, diâmetro), voltas e espessura da fita, curso de 6 mm, o parafuso por dentro, a espessura da chave e a distância do tensor até a guia. **Ninguém publica esta peça aberta:** o interior é coerente com as fotos e os manuais, mas não foi conferido contra foto. O atrito que prende a rosca vem do funcionamento descrito no manual ("non-return"), não de conta.

## O que os juízes ainda apontam

- Garras da boca do corpo finas, com o anel de trava saliente; na foto são grossas, com o anel embutido.
- Funil do fundo largo demais, que estreita o anel plano.
- No corte não se vê por que a haste não gira: os lados retos só aparecem na vista separada.
- A seta de giro parece reta, porque é vista quase de perfil.
- "Você saiu do roteiro" aparece antes do texto do tensor (é do molde, vale para todas as páginas).

## Ressalvas

- As fotos serviram para modelar e para julgar; não há foto independente, então não há silhueta.
- A escala vem de um furo de 6,6 mm para parafuso M6 (norma, não medida). O assento do anel O confere: 13,6 mm na foto, para um anel de 13,15 mm por fora.
- Só mudaram, nos arquivos 3D, as peças do tensor e o cilindro; as outras são idênticas ponto a ponto.

**Custo:** cerca de 66 minutos; 18 milhões de tokens lidos do cache, 133 mil gerados, seis juízes.
