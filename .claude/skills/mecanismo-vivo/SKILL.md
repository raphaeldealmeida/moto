---
name: mecanismo-vivo
description: Cria ou refaz um "mecanismo vivo" em 3D neste projeto (peças da moto modeladas por foto, movidas por um controle, com corte, vista explodida e passeio em passos), julgado às cegas. Para atualizar uma página que já existe: `refazer <rota>`. Use quando pedirem um sistema, peça ou mecanismo em 3D, um tour, vista explodida, corte, "por dentro", "como funciona" em 3D, ou o padrão da P36.
---

# Mecanismo vivo

É o padrão das P36 a P49 (dez sistemas, todos aprovados). Siga a ordem. As regras do `AGENTS.md` valem acima deste texto.
A qualidade veio do **método** (foto, critério escrito antes, juiz às cegas em rodadas, teste de colisão), não de uma biblioteca.

## Como chamar

- `/mecanismo-vivo <sistema>`: mecanismo novo. Siga "Passos".
- `/mecanismo-vivo refazer <rota>` (ex.: `refazer F5-ELET/dentro`): a página já existe. Siga "Refazer um mecanismo"; não precisa de
  outro pedido nem de pendência aberta. Se houver pendência com a rota em `docs/pendencias.md`, feche-a no fim.

## Refazer um mecanismo

Muda a apresentação; **a forma das peças, os GLB e as contas do movimento ficam** (sem Blender e sem julgar forma, salvo pedido).

1. **Entenda a página atual** (`lab/src/main.ts` diz qual arquivo a rota carrega) e abra-a. Antes de escrever código, liste num arquivo
   temporário o que a nova não pode perder: peças e GLB; a conta que move tudo e os controles; os 6 passos (texto, vista, posição de cada
   peça); corte, explosão, nomes; cotas e o que é "suposto"; links de saída; o que os testes exigem; o que já agrada (ex.: a transição).
2. **Perguntas e gabarito antes de mudar**, em `docs/margens.md` (commit próprio): cinco perguntas sobre o funcionamento, tiradas da
   conta e das fontes, e a regra de "Julgar uma reforma" (`juiz.md`). Filme a versão atual e meça a linha de base antes de mexer.
3. **Não toque na atual.** A nova vai em arquivo próprio, na rota `<rota>-nova`, com link entre as duas, até o dono escolher.
   Se o dono já disse que a nova vira a principal (como na P63), ela assume a rota e a antiga fica em `<rota>/legada` (`LEGADAS`, em `lab/src/main.ts`).
4. **Monte a nova no molde** (`docs/molde-pecas.md`): copie `lab/src/ui/exemplo/` e escreva só o conteúdo. Modos, câmera, nomes, linha do tempo, painel, tela cheia e celular já
   vêm prontos de `lab/src/ui/sistema/`; não os copie. O conteúdo segue as cinco peças do padrão:
   - **Palco de estúdio:** `lab/src/ui/estudio.ts` (`estudio`, `material`, `comCorte`, `clarao`): use, não copie.
   - **Linha do tempo:** tudo é função de um tempo `t` (pose, força, eventos), num módulo sem tela e com teste (`lab/src/pecas/<x>-viva2.ts`;
     exemplo `partida-viva2.ts`). Barra arrastável, pausa e marcos.
   - **Passeio em perguntas:** 6 passos; cada um com pergunta, 3 opções, resposta de até 2 linhas, trecho da linha do tempo, caminho da
     câmera e, onde fizer sentido, "e se falhar?" rotulado como ilustração. Exemplo: `PASSOS` em `lab/src/ui/eletrica/part-passos.ts`.
   - **Força visível** ("Animação da força") e **troca de passo contínua** ("Transição entre passos"), abaixo.
     A troca contínua é comum: `lab/src/ui/deslize.ts` (use, não copie). Exemplos no molde: movida por um controle, `lab/src/ui/f5freiot.ts` (com `ui/freiot/`); ciclo com gráficos, `f5unica.ts` (com `ui/eletrica/`) e `elet-viva2.ts`.
   **Quando a página não é uma história como a da partida** (ciclo que se repete, corrente elétrica, fluido):
   - `t` é a fase do ciclo, em volta; os marcos são instantes dele. Controles físicos (rotação, chave, carga) continuam valendo.
   - O que a página já usa para mostrar fluxo e sentido (setas de corrente, cores, diodos acendendo) **fica**, com as mesmas cores; aplique
     só o princípio: desenho limpo, peça tingida, brilho onde acontece, sem listras nem rastros.
   - Gráficos, painéis e esquemas **ficam** e continuam ligados ao mesmo `t`. Texto longo não se perde: a resposta curta no cartão e o
     resto num "Saiba mais" recolhido.
   - Na captura dos juízes, gráficos e esquemas entram nas duas versões; esconda (`--ocultar`) só o que responde por escrito.
5. **Teste, julgue** (monte o site numa pasta nova a cada vez: `montar-site.sh` recusa pasta que já existe, e os testes leriam o site velho) (`juiz.md`, "Julgar uma reforma"), corrija uma vez se reprovar e julgue com juízes novos.
6. **Publique as duas** e peça ao dono que escolha. Escolhida uma, ela fica sozinha na rota original; apague a outra (o git guarda) e tire
   a rota extra de `main.ts`, `comum/assuntos.js` e `lab/test/assuntos.test.ts`.
7. **Custo:** anote o início (`date -u +%FT%TZ`) e, no fim, `python3 .claude/skills/mecanismo-vivo/custo.py <início>`: total e por
   subagente no laudo. Referência (partida, P55): construtor 29 min, 4,4 milhões de tokens lidos do cache, 68 mil gerados; 12 juízes
   somam menos de 1 milhão. Construtor: um agente `general-purpose` sem o
   histórico, com o pedido desta seção (**não** o `agente.md`, que é de modelagem em paralelo); ele pode extrair o que for comum. A sessão
   principal faz os passos 1, 2 (perguntas), 5 (julgar) e 6.

## O que sai pronto

Uma rota em Peças (`#F5-<SISTEMA>/<nome>`) com: peças modeladas no Blender, um controle que move o mecanismo, corte com seção hachurada,
vista explodida reversível, setas, nomes nas peças e passeio de 6 passos, em tema claro e escuro, no computador e em 390 px.

## Antes de começar, leia

| O que | Onde |
|---|---|
| Regra de cada sistema e como foi julgado | `docs/margens.md` (P36, P38, P39/P40, P41/P42, P45/P46, P48/P49) |
| O que os juízes reprovaram | `docs/lotes/conferencia-p36-embreagem.md`, `-p38-freio.md`, `-p39-p40.md`, `-p41-p42.md`, `-p45-p46.md`, `-p48-p49.md` |
| Sistema de referência (o mais completo) | `ref/blender/cambio_ug2.py`, `lab/src/pecas/cambio-viva.ts`, `lab/src/ui/f5cambio.ts`, `lab/test/cambio3d.test.ts` |
| Sistema menor, para começar | os arquivos `inj` (`inj_ug2.py`, `inj-viva.ts`, parte `/dentro` de `f5inj.ts`, `inj3d.test.ts`) |
| Comum: corte, passeio, chamadas, seta | `lab/src/ui/mecanismo.ts` |
| Comum: telas e renders | `ref/navegador/passeio.mjs`, `ref/blender/pecas_juiz.py` |
| Comum: sólidos, silhueta, colisão | `ref/blender/solidos.py`, `ref/blender/silhueta.py`, `ref/blender/comparar_foto.py`, `lab/test/glb.ts` |

## Passos

1. **Fontes.** Fotos e pranchas de `manuais/`, `lab/public/catalogo/fotos/` e anúncios. Conte na foto dentes, furos, aletas e polos.
   Se a forma não estiver clara, peça o inventário a um agente sem contexto (tipo `Explore`), que só vê as imagens: ele lista
   "vejo com certeza", "parece" e "não dá para ver".
2. **Regra antes de modelar**, em `docs/margens.md`, com commit próprio. Modelo: (1) três juízes às cegas explicam o mecanismo só pelas
   imagens (diga o quê, item a item); (2) nenhuma peça atravessa outra, em várias posições e explodida; (3) forma com média ≥ 3,5;
   (4) toda medida sem fonte aparece como "suposto" na tela; (5) abre em 390 px e no computador sem erro. Quase sempre é só verificação.
3. **Perguntas dos juízes escritas antes de existir desenho**, e iguais em todas as rodadas (modelo em `juiz.md`).
4. **Modelar** por script (`ref/blender/<sistema>_ug2.py` sobre `solidos.py`; sólidos fechados, ou o corte sai furado). Proibido extrudar contorno de foto.
5. **Mover e montar a página.** Um só controle move tudo, e os números da tela saem da mesma conta que posiciona as peças.
   Cotas em uma tabela com "manual", "pela foto" ou "suposto". O passeio abre sozinho (fim de `f5inj.ts` e `f5cambio.ts`).
   Página nova nasce no molde (`docs/molde-pecas.md`), que já cuida dos nomes e da disposição. Fora dele, o contêiner dos nomes leva as classes `rotulos3d guia`.
   **Ligar a rota:** desvie o `arg` em `lab/src/main.ts` (veja `F5-TREM`; sem isso abre a página geral); ponha um link na página do sistema;
   registre em `comum/assuntos.js` (`TITULOS`, `ASSUNTOS`, `PONTOS`) **e** acrescente o `else if` da rota em `lab/test/assuntos.test.ts`.
   `modulos.ts` não muda para sub-rota. Rode também `tests/navegacao.mjs` e `tests/assuntos.mjs` (comandos no `AGENTS.md`).
6. **Testar:** `lab/test/<sistema>3d.test.ts` com `./glb`. O teste também tem de acusar uma colisão forçada.
7. **Olhar as telas** dos 6 passos, nos dois tamanhos e nos dois temas, com um comando só (ver `agente.md`, "Telas e renders"):
   `node ref/navegador/passeio.mjs '#F5-<SISTEMA>/<nome>' .tmp-borracha/<pasta>/telas`
   Silhueta (`AGENTS.md`, F8): havendo foto **independente** da usada para modelar, meça o IoU com `comparar_foto.py` ou `silhueta.py`;
   não havendo, diga isso no laudo.
8. **Julgar** (`juiz.md`). Se não passar: corrigir o que foi apontado e julgar de novo com **três juízes novos**. Vale a média da rodada,
   sem escolher juiz e sem arredondar. Foram de 1 a 3 rodadas por sistema; a embreagem, o primeiro, levou 6.
9. **Publicar:** laudo em `docs/lotes/conferencia-<código>.md` (notas, o que mudou sem novo julgamento, o que é suposto, críticas que ficaram,
   custo), ligações em `comum/assuntos.js`, e o "Fechamento de uma pendência" do `AGENTS.md`.

## Animação da força: o que o dono escolheu (P55, partida)

Referência: `lab/src/ui/eletrica/part-cena.ts` e `f5unica.ts` sobre `estudio.ts` (palco, linha do tempo, passeio em perguntas). Manter: a peça tingida quando a força
chega, o brilho na frente da onda e nos pontos de contato, barras com o nome escrito ("giro", "força"). **Não usar** listras correndo sobre o
metal nem rastros de giro: ele achou exagerado. Setas e opacidade subindo aos poucos no lugar dos brilhos também não agradaram.

## Transição entre passos (obrigatória)

A pessoa tem de sentir que manipula a mesma peça. **Nunca troque de passo em corte seco**, nem com o zoom só depois do corte.
O movimento de câmera e a explosão de `#F5-ELET/dentro` são o que o dono gosta; a implementação é
`lab/src/ui/deslize.ts` (câmera, peças, cor e esmaecer); o plano de corte que avança está em `lab/src/ui/eletrica/part-cena.ts`.

- Tudo sai de onde está (cerca de 1,5 s): câmera em arco em volta do alvo, peças da posição e rotação anteriores até as novas, cor junto.
- Quem sai ou entra em cena esmaece; o plano de corte avança e recua, não aparece pronto; a explosão abre e fecha.
- O relógio do passo só começa na chegada; nomes, medidores e brilhos somem no caminho e voltam no fim.
- Vale também para "e se?", corte, "tudo separado" e a saída do passeio. Só a primeira abertura e o redimensionar saltam.
- **Conferir no meio do caminho:** aumente a duração para uns 12 s, fotografe duas ou três vezes durante a troca e volte ao valor.
  Captura em tela parada não mostra o salto.
- **Palco sem tamanho:** com largura ou altura zero, pule o quadro, ou a câmera vira NaN e a página fica em branco para sempre (P56).
- Confira também entre 600 e 800 px de largura: o gráfico da P56 cobria a peça só ali.
- **Estética (P56):** peças soltas num plano com painéis ao lado, e setas sobre fios, passaram nos juízes e o dono não gostou. Situe o mecanismo na moto
  (`lab/src/ui/moto-fantasma.ts`), acenda o fio (`fio-aceso.ts`) e mostre esboços ao dono antes de refazer uma aula. Os juízes têm o gosto contrário.
- **Texto recriado** com `innerHTML` durante o filme escapa do `--ocultar`: olhe as tiras antes de chamar os juízes.

## Vários sistemas em paralelo

Faça **um sozinho primeiro**. Depois, no máximo dois ao mesmo tempo, um agente de modelagem em cada, seguindo `agente.md`.
A sessão principal cria o esboço da página e a rota antes, julga e publica; quem modela não julga.
Os arquivos comuns (`mecanismo.ts`, `solidos.py`, `estilo.css`, `main.ts`, `modulos.ts`, `assuntos.js`, `docs/`) são só da sessão principal.

## Custo e modelo (medido em 24 e 25/12/2026)

Um sistema sozinho: cerca de 34 minutos e 7 agentes. Dois sistemas maiores juntos (câmbio e válvulas): cerca de 2 h 45 de trabalho (fora
1 h 35 parado no limite de uso). P54 (partida), a primeira feita pela skill, em Sonnet 5.6 com um agente sem histórico: 2 rodadas (3,43 e
3,73), cerca de 1 h 10. Os totais de tokens anotados até a P53 (450 mil a 2,5 milhões) eram o contexto final de cada agente, não o consumo:
só o agente de modelagem da P54 leu 19 milhões de tokens do cache, gravou 1 milhão e gerou 174 mil, em 97 turnos. O que mais pesa é o
número de turnos vezes o contexto: capture em lote, junte imagens numa montagem e abra em tamanho cheio só o que parecer errado.
Avise o dono do custo antes de abrir vários.
A sessão principal desses sistemas rodou em Opus 5.6, e os juízes em dois Opus e um Sonnet. Com outro modelo, o resultado não foi testado.
