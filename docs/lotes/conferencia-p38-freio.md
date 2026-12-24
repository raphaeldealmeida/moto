# P38: conferência do freio dianteiro em 3D, e quanto custou (24/12/2026)

Só verificação: nenhum dado publicado foi previsto pelo modelo. No ar em `#F5/pinca` (Peças, Freio dianteiro).

## Os cinco critérios (escritos antes, em `docs/margens.md`)

| Critério | Resultado |
|---|---|
| Três juízes explicam o mecanismo só pelas imagens | passou: os três acertaram os pistões de um lado só, a pinça que desliza, o que gira e o que não gira |
| Nenhuma peça atravessa outra; as duas pastilhas tocam o disco com a manete puxada | passou: teste automático `lab/test/freio3d.test.ts`, em seis posições da manete e na vista explodida. Tolera até 5 pontos por par (lascas de quina com menos de 0,1 mm) |
| Forma com média de 3,5 ou mais | passou na segunda rodada: 3,67 |
| Medida sem fonte aparece como "suposto" na tela | passou: tabela "De onde vem cada medida do freio" |
| Abre em 390 px e no computador sem erro no console | passou |

## Juízes

Agentes do tipo Explore, sem contexto da sessão, mesmas perguntas. Vale a média dos três.

| Rodada | Versão | Notas | Média |
|---|---|---|---|
| 1 | primeira modelagem | 3,50 · 3,33 · 3,50 | 3,44, não passou |
| 2 (três juízes novos) | pinça e suporte com aspecto de fundido, manete com curva e braçadeira, textos refeitos | 3,75 · 3,58 · 3,67 | **3,67** |

Na rodada 2 as perguntas ganharam uma a mais (a borracha), e os juízes receberam mais imagens (nove quadros em vez de seis, e uma vista a mais da manete).

| Peça (rodada 2) | Notas | Média |
|---|---|---|
| Corpo da pinça | 3,5 · 3,5 · 3,5 | 3,50 |
| Suporte | 3,5 · 3,5 · 3,5 | 3,50 |
| Pastilhas | 4,5 · 4 · 4,5 | 4,33 |
| Disco | 4,5 · 4 · 4 | 4,17 |
| **Manete com cilindro mestre** | 3 · 3 · 3 | **3,00** |
| Pinça montada | 3,5 · 3,5 · 3,5 | 3,50 |

**Mudou depois da rodada 2, sem novo julgamento** (nada na forma das peças): nomes que saíam cortados no alto, vista mais próxima e setas de ida e volta na borracha, cor da borracha, textos dos passos 1, 2, 5 e 6.

**Críticas que ficaram:** a manete parece um tubo com bola, e não uma lâmina; o suporte é mais vazado do que na foto; o sangrador é alto demais; o corte do disco muda de forma enquanto ele gira; o caminho pela mangueira e pelo ABS só aparece em "Mostrar tudo"; o desgaste da pastilha é contado no texto, não mostrado.

## Silhueta

| Peça | Foto | IoU | Conferência independente? |
|---|---|---|---|
| Pastilha | JR131827 | 0,90 | não: é a foto usada para ler a forma |
| Pinça | JL132013 | 0,80 | não: idem; medida na primeira versão, não refeita depois |
| Disco | JR131026 | 0,71 | não: idem, e em perspectiva |

## A pastilha está invertida?

O dono achou que sim. Conferido: corcova (16,2 mm) e orelha (21,4 mm) ficam para fora do disco, do lado da mola, como na prancha 35 do catálogo; a borda côncava acompanha a pista; a orelha fica na ponta de baixo, onde a foto da JL132013 mostra os grampos do pino. Na vista explodida a mola tapava a orelha de uma delas: foi afastada. Um teste guarda essa posição.

## Custo

| Item | Medida |
|---|---|
| Tempo de relógio, do começo até a publicação | cerca de 34 minutos |
| Agentes | 7 (1 inventário, 6 juízes), cerca de 450 mil tokens |
| Sessão principal | não medida |
| Rodadas de julgamento | 2 |
| Reaproveitado da embreagem | `lab/src/ui/mecanismo.ts` (corte, câmera, passeio, setas, nomes) com uma linha mudada, e o estilo |
| Novo e reutilizável | `ref/blender/solidos.py` (sólidos, aspecto de fundido, guarda contra corte que falha calado), `ref/blender/silhueta.py`, `lab/test/glb.ts` (peça atravessando peça) |
| Novo e só do freio | `freio_d_ug2.py`, `freio-vivo.ts`, `freio3d.test.ts` e cerca de 290 linhas em `f5freio.ts` |

**O que isso diz sobre fazer em paralelo.** A parte comum já está pronta. O que não se reaproveita é ler as fotos, modelar as peças e escrever os textos. Os agentes não devem mexer ao mesmo tempo nos arquivos comuns (`mecanismo.ts`, `solidos.py`, `estilo.css`, `main.ts`, `assuntos.js`). O julgamento fica fora de quem modela.
