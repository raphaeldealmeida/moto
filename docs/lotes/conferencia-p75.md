# P75 · Régua de julgamento, para-lama, bolha, banco e aba da casca UG2

28/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes (`docs/margens.md`, "P75", commit 23a087d).

**Resultado: a régua serve; das quatro peças, duas entraram e nenhuma chegou à meta.** Para-lama e bolha foram preferidos por 3 a 0 e estão no site, com nota abaixo de 3,5. Banco e aba do tanque empataram com a P74 e, como a regra mandava, voltaram à forma dela.

![Fotos, P74 e P75](conferencia-p75.jpg)

## 1. A régua

Pares "foto | modelo" vistos pela mesma câmera, com nota de 1 a 5 (`ref/casca/regua.py`; texto dos juízes em `regua-juizes.md`). Antes de mexer em peça, três juízes deram nota à P74 e à P72 sem saber qual era qual.

| Teste | Pedia | Deu |
|---|---|---|
| Separa a versão melhor da pior | P74 ao menos 0,3 acima da P72 | 2,92 contra 2,42: passou |
| Juízes concordam | três notas a até 1 ponto, em 3 dos 4 itens da P74 | nos 4 itens: passou |

Ela mostrou algo que o 12 a 0 da P74 escondia: a **bolha** da P74 empatava com a da P72 (2,3 cada).

## 2. As peças, contra a P74

| Peça | Nota P74 | Nota nova | Preferência (nova, P74, empate) | Decisão |
|---|---|---|---|---|
| Para-lama | 2,67 | **3,33** | 3, 0, 0 | fica, com a nota escrita |
| Bolha, abas e ombros | 2,00 | **3,00** | 3, 0, 0 | fica, com a nota escrita |
| Banco do garupa | 3,00 | 2,67 | 1, 1, 1 | volta à forma da P74 |
| Aba do tanque | 2,67 | 2,33 | 1, 1, 1 | volta à forma da P74 |

| Outro critério | Pedia | Deu (casca publicada) |
|---|---|---|
| Nota média | ≥ 3,5 por peça | **nenhuma: não passou** |
| Silhueta nas quatro fotos separadas | média ≥ 0,90, nenhuma < 0,87, queda ≤ 0,005 | 0,9186 (P74: 0,9183), pior 0,9085: passou |
| Arquivo | até 9,0 MB | 8,94 MB: passou |
| Testes | todos, sem mudar teste nem limite | 918 no Vitest, 16 em Python, tipos, build, 223 telas, 726 ligações, tema e tela cheia: passou (abaixo) |

- **Para-lama** (`paralama`): o braço de trás é uma chapa larga que sai do corpo e desce até a orelha do parafuso; ressalto do alto curto; aba de dentro da perna, com o furo.
- **Bolha** (`cobertura`): as abas laterais são uma casca fina que nasce ao lado do pé e abre até a orelha; saiu o bloco facetado; o topo tem quinas.

## 3. Pedidos do dono no meio do trabalho: o tecido do banco

Fora do julgamento, que é só de forma. Valem para os dois bancos.

- **Trama.** O banco é de tecido sintético com uma trama impressa. Ela agora é procedural, no material (`tecido`, em `lab/src/ui/moto-cores.ts`): pontos desencontrados a cada 1,8 mm, lidos na foto do anúncio `JL191004`. Não há imagem nem peso no arquivo. De longe ela some, para não cintilar.
- **Tiras lisas.** Eram um risco em relevo, errado. Agora são o mesmo tecido sem trama, no nível da espuma (`banco_liso`). As do banco do piloto, que não existiam, foram lidas a olho nas fotos `JL191001`.
- **Cor.** Cinza escuro no lugar do preto. Nas fotos das peças soltas, o tecido mede cerca de (82, 85, 90) em 255.
- **Luz.** A moto sozinha passou a ser iluminada como em estúdio (`lab/src/ui/moto-luz.ts`): teto grande e difuso, lados mais fracos, chão que devolve luz. O modo "Peças por dentro" não mudou.

## O que os juízes ainda apontam (dois ou três deles)

- **Para-lama:** corpo e bico redondos demais, sem o pico nem os vincos do dorso; o braço de trás parece encostado, não fundido.
- **Bolha:** aba lateral em folha simples, sem a reentrância da borda de baixo; ombros lisos demais, e os reais têm quinas e degrau (com a moto montada, um juiz prefere os da P74); o canto da bolha desce em bico sobre a aba.
- **Banco:** as duas versões erram em lados opostos. A P74 tem a borda ondulada certa e o topo mole; a tentativa acertou o topo plano e a quina, mas a frente virou caixa e a traseira afinou demais. O caminho é juntar as duas.
- **Aba do tanque:** parte de cima fina e torcida, onde a real é larga e cheia; vão em V aberto demais; faltam os vincos longos de baixo.

## Ressalvas

- São três juízes, uma rodada e notas inteiras: diferença de 0,3 numa peça é um voto de um juiz.
- A mesma casca P74 teve 2,92 no teste da régua e 2,58 na rodada final. A nota absoluta oscila; só se comparam notas da mesma rodada.
- As fotos serviram para modelar, achar a câmera e julgar.
- A casca publicada (duas peças novas e duas da P74) não foi julgada inteira; as peças foram, uma a uma. O tecido, a cor e a luz ninguém julgou às cegas.
- **Testes que falharam no caminho.** Quatro do Vitest falharam com duas metades rodando juntas (os três que li, por limite de tempo), e `assuntos` acusou 9, 6 e 1 problemas, em páginas diferentes a cada vez. Dois Chromes sem interface, sobras do teste de tela cheia, ocupavam mais de 9 núcleos. Parados os dois, e com a página preparando só a luz do modo aberto, tudo passou, sem mudar teste nem limite.

**Expectativa contra resultado:** acertei que a régua serviria e que a P74 ficaria perto de 2,7. Errei nas preferências (esperava as quatro) e na meta (esperava 3,5 no para-lama e no banco).
