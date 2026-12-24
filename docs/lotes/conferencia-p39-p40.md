# P39 e P40: conferência do freio traseiro e da suspensão traseira em 3D, e quanto custou em paralelo (24/12/2026)

Só verificação: nenhum dado publicado foi previsto pelos modelos. No ar em Peças: `#F5-FREIOT/pinca` (Freio traseiro) e `#F5-SUSPT` (Suspensão traseira, página nova).

## Os cinco critérios (escritos antes, em `docs/margens.md`)

| Critério | Freio traseiro | Suspensão traseira |
|---|---|---|
| Três juízes explicam o mecanismo só pelas imagens | passou nas duas rodadas | passou nas duas rodadas |
| Nenhuma peça atravessa outra | passou: `lab/test/freio-t3d.test.ts`, 18 pontos do caminho da explosão e o fim. No caminho, o par corpo × borrachas fica de fora: elas se espremem para sair do canal | passou: `lab/test/susp3d.test.ts`, 0, 25, 50, 75 e 100 % do curso e na explodida; o comprimento do amortecedor concorda com `monoshock.ts` em 0,5 mm |
| Forma com média de 3,5 ou mais | passou na segunda rodada: **3,79** | passou nas duas: 3,61 e **3,56** |
| Medida sem fonte aparece como "suposto" na tela | passou | passou |
| Abre em 390 px e no computador sem erro no console | passou | passou |

## Juízes

Agentes do tipo Explore, sem contexto da sessão, três novos por rodada e por sistema. Vale a média dos três.

| Sistema | Rodada | Notas | Média |
|---|---|---|---|
| Freio traseiro | 1 | 3,29 · 3,36 · 3,29 | 3,31, não passou |
| Freio traseiro | 2 | 3,79 · 3,79 · 3,79 | **3,79** |
| Suspensão traseira | 1 | 3,75 · 3,42 · 3,67 | 3,61 |
| Suspensão traseira | 2 | 3,50 · 3,50 · 3,67 | **3,56** |

- **A suspensão já tinha passado.** Foi refeita e julgada de novo porque o reservatório do amortecedor estava do lado errado. As correções não subiram a nota: 3,61 e 3,56 são a mesma coisa para três juízes.
- **As perguntas foram as mesmas.** Na rodada 2 entraram vistas a mais: uma do disco e uma do reservatório sem tampa (freio), uma explodida e um quadro da lomba (suspensão).
- **Seis juízes não contam:** a cota do `/tmp` estourou e eles foram chamados com imagens faltando. Foram parados e trocados antes de qualquer nota valer.

| Freio traseiro (rodada 2) | Notas | Média |
|---|---|---|
| Corpo da pinça | 3,5 · 3,5 · 3,5 | 3,50 |
| **Suporte da pinça** | 3,5 · 3 · 3,5 | **3,33** |
| Pastilhas | 4,5 · 4,5 · 4,5 | 4,50 |
| Disco | 4 · 4 · 4 | 4,00 |
| Cilindro mestre | 4 · 4,5 · 4 | 4,17 |
| Reservatório | 3,5 · 4 · 3,5 | 3,67 |
| **Pedal** | 3,5 · 3 · 3,5 | **3,33** |

| Suspensão traseira (rodada 2) | Notas | Média |
|---|---|---|
| Mola | 3,5 · 3,5 · 3,5 | 3,50 |
| Corpo e reservatório | 3,5 · 4 · 3,5 | 3,67 |
| Haste e olhais | 4 · 3,5 · 4 | 3,83 |
| Amortecedor inteiro | 4 · 3,5 · 4 | 3,83 |
| **Balança** | 3 · 3,5 · 3,5 | **3,33** |
| **Esticadores** | 3 · 3,5 · 3,5 | **3,33** |
| **Pontas da balança** | 3,5 · 3 · (junto com os esticadores) | 3,25 |

**Mudou depois da rodada 2, sem novo julgamento** (nada na forma das peças): frases dos dois passeios, o seletor de vista da suspensão, o enquadramento do cilindro mestre e os riscos soltos que apareciam no corte. Esse último conserto está em `mecanismo.ts` e vale também para o freio dianteiro e a embreagem, conferidos por imagem.

**Críticas que ficaram**
- Freio: costas da pinça e do suporte supostas; entrada da mangueira fina demais; mola do pedal com voltas a mais; o encaixe do suporte na balança só é contado no texto; no passo 3 o furinho é minúsculo.
- Suspensão: travessa da balança lisa e suporte do amortecedor mais baixo do que na foto; o quadro é um arco simples; a corrente é citada e não desenhada; nomes amontoados na vista explodida; o gráfico da lomba não tem escala.

## O número que pode estar errado

**Corrigido no mesmo dia (P05):** o olhal passou a 22 cm, o amortecedor encurta 48 mm (2,5 para 1) e a mola tem 139 N/mm. Laudo: `docs/lotes/p05-cenarios-monoshock.md`. O texto abaixo é o de antes.

Com os fatos de hoje, a roda sobe 120 mm e o amortecedor encurta 26 mm (4,6 para 1), o que pede uma mola de 457 N/mm. É um valor que parece alto demais: o ponto onde o amortecedor prende é suposto. A página avisa isso, e a escolha segue aberta na P05. O mecanismo está certo; esse número, não se sabe.

## Custo

| Item | Freio dianteiro (P38, sozinho) | P39 e P40 (em paralelo) |
|---|---|---|
| Tempo de relógio até a publicação | cerca de 34 min | cerca de 48 min para os dois |
| Agentes | 7 | 20: 2 de modelagem, 12 juízes que valeram, 6 juízes perdidos |
| Tokens dos agentes | cerca de 450 mil | cerca de 1,9 milhão: 940 mil modelando, 900 mil julgando, mais os perdidos |
| Rodadas | 2 | 2 em cada |
| Tamanho dos modelos 3D | não registrado | 7,8 MB em cada sistema |

- **Em tempo, por sistema:** cerca de 24 min, contra 34.
- **Em tokens, por sistema:** cerca de 950 mil, contra 450 mil. A comparação não é justa: na P38 a sessão principal modelou, e o gasto dela não foi medido.
- **O que travou:** a cota do `/tmp`, por perfis do Chrome que a ferramenta de captura não apagava. Agora ela usa `~/tmp` e apaga o próprio perfil.
- **O que se reaproveitou:** corte, passeio, nomes, setas, sólidos do Blender e teste de colisão. Os dois agentes não mexeram nos arquivos comuns, e nada precisou ser desfeito.
