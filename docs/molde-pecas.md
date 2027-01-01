# Molde das páginas de Peças

Uma página de sistema (freio, suspensão, injeção…) tem só o conteúdo dela. A disposição, os três modos, a câmera, os nomes, a linha do tempo, o painel, a tela cheia e o
celular são do molde, em `lab/src/ui/sistema/`. Padrão escolhido pelo dono: `#F5-ELET`. Exemplos de uso: `lab/src/ui/exemplo/` (o mínimo, sem rota, para copiar),
`f5freiot.ts` com `freiot/` (movida por um controle, o pedal) e `f5unica.ts` com `eletrica/` (movida por dois relógios).

## Criar uma página, passo a passo

1. **Copie** `lab/src/ui/exemplo/` para `lab/src/ui/<sistema>/`.
2. **`definicao.ts`** (sem tela): perguntas, vistas, "o que ver", "de onde olhar", separar, cortes, nomes, peças, procedimento e o que fica sob a carenagem. O tipo `Definicao`, em
   `sistema/definicao.ts`, explica cada campo, e o que faltar não compila.
3. **Conta** em `lab/src/pecas/` ou `<sistema>/conta.ts`, sem tela: os números da tela saem da mesma conta que move as peças.
4. **`cena.ts`**: peças, movimento, cortes, `acerta` (em que peça se clicou) e os nomes de perto.
5. **Página** (`lab/src/ui/f5<sistema>.ts`): chame `pagina(el, DEFINICAO, opc)`, crie os controles do modo Mexer em `pg.pMexer` e termine com `pg.comecar(ganchos, embaixo)`.
6. **Rota**: `lab/src/main.ts`; `comum/assuntos.js` com `lab/test/assuntos.test.ts`, se for ligada às aulas; e a lista de telas em `tests/navegacao.mjs`.
7. **Teste**: `lab/test/sistema.test.ts` acha a pasta sozinho e confere perguntas, vistas, peças e carenagem. O que é só do sistema (colisão, conta) vai em teste próprio.
8. **Fotografe** todos os estados: acrescente a rota em `ROTEIROS`, em `ref/navegador/igual.mjs`, e rode
   `GPU=1 node ref/navegador/igual.mjs capturar <pasta> --url http://localhost:5173 --rota <rota> --tam 390x844 --tema escuro`. Leva uns 20 s.

**Versão anterior.** A página nova assume a rota e a antiga fica em `#<rota>/legada`: basta uma linha em `LEGADAS`, em `lab/src/main.ts`. O resto do caminho
(`legada/pinca`) chega à antiga, e os avisos nas duas páginas aparecem sozinhos. Ponha `<rota>/legada` em `tests/navegacao.mjs`; no menu e em `assuntos.js`, não.

**Separar sem atravessar.** Em linha reta as peças costumam se cruzar no caminho, e só o fim não acusa. Dê a cada uma a sua vez (`freiod/separar.ts`) e teste o meio.

**O tempo é da página.** O molde só pede, a cada quadro, `andar({ dt, indo, k })`, e recebe de onde olhar. Relógio, ciclo ou pedal, tanto faz. `indo` diz que a câmera está
trocando de passo: espere a chegada para começar a história, ou deslize com `k` (0 a 1). Quem usa `ida.pose` precisa declarar as peças em `pecas()`; se a pose já sai de uma
conta contínua, como no freio, devolva uma lista vazia.

**Referencial.** A cena é em metros e a definição em milímetros. `moto: { origem, giro }` põe a moto translúcida: com o `v3` de `tres.ts`, `[0, 0, 0]` e `Math.PI / 2`;
no referencial da elétrica, `MOTO` e `Math.PI`.

**Peça que só está no catálogo.** Se ela não existe no grafo, declare-a em `soNoCatalogo`: a ficha mostra nome, função, valor de agora e a ligação. Sem procedimento do manual, a lista some.

**Vista e lugar livre.** Uma vista pode dizer qual direção fica para cima na tela, com `up` de dois ou três números (o terceiro é o Z da cena). Se a página desenha algo fixo na
borda direita da cena, como uma lente, `pagina()` devolve `margem`: `margem.dir = <pontos>` tira essa faixa da área em que a vista se encaixa.

**Moto inteira em tela em pé.** A câmera recua muito, e por padrão só enxerga até 6 m: a cena some sem erro nenhum. Passe `palco: { longe: 16 }` e olhe os 390 px em tela cheia.

## Onde mudar cada coisa

| Para mudar | Arquivo |
|---|---|
| Modos, barra da cena, linha do tempo, marcos, ficha por clique, câmera, laço de quadro | `ui/sistema/pagina.ts` |
| Lugar das partes, tela cheia, recolher o painel, celular | `ui/sistema/disposicao.ts` |
| Botão, controle deslizante, caixa de marcar | `ui/sistema/controles.ts` |
| Nomes nas margens e os traços deles | `ui/sistema/nomes.ts`; em tela estreita, `chamadas` em `ui/mecanismo.ts` |
| Cores, tamanhos e larguras de corte da disposição | classes `sis-` em `lab/src/estilo.css` |
| Luz, sombra, materiais | `ui/estudio.ts` |
| Fita com ponta e arco de giro (sentido da força) | `ui/sentido.ts` |
| Controle que anda sozinho, para nas pontas e volta (pedal, manete, curso) | `ui/sistema/curso.ts` |
| Duração e forma da troca de passo | `ui/deslize.ts` |
| Moto translúcida; fio ou mangueira que acende | `ui/moto-fantasma.ts`; `ui/fio-aceso.ts` |
| Texto, pergunta, vista ou nome de um sistema | a pasta do sistema |

**Regra do molde:** só entra nele o que duas páginas usam, e ele não cita sistema nenhum (o teste confere). O que serve a uma só fica na pasta dela.
**Mexeu no molde?** Compare as páginas que o usam antes e depois: `igual.mjs capturar` nas duas versões e `igual.mjs comparar <antes> <depois>`. Sem mudança, a diferença é 0;
só o contorno de dois números do gráfico do passo 11 da elétrica oscila (0,017 %).

## O que cada sistema já tem (26/12/2026)

Todas as páginas de sistema estão no molde. A elétrica e o freio traseiro foram os primeiros; as outras vieram na P63.

| Página | Passeio | Procedimentos do manual | Sub-rotas | Moto em volta | Falta para migrar |
|---|---|---|---|---|---|
| Elétrica (`F5-ELET`) | 12 perguntas | bateria, magneto | `partida`, `dentro`, `mexer`, `desmontar` | sim | nada: é o padrão |
| Freio traseiro (`F5-FREIOT`) | 6 perguntas | pastilhas | `pinca` (mesma página) | sim | nada: já está no molde |
| Freio dianteiro (`F5`) | 8 perguntas | pastilhas, pinça, folga da direção | `pinca`; `legada` | sim | nada: já está no molde (P63.1) |
| Direção (`F5-DIRECAO`) | 7 perguntas | folga da direção | nenhuma | sim, repartida: a frente vira com o guidão (`repartirMoto`) | nada: nasceu no molde (P126) |
| Quadro (`F5-QUADRO`) | 8 perguntas | nenhum | nenhuma | sim, repartida: o motor dela vira peça e fica quando ela some | nada: nasceu no molde (P128). A força acende por dentro das peças, ao longo de um caminho de pontos (`quadro/forca.ts`): serve a outro sistema |
| Suspensão traseira (`F5-SUSPT`) | 8 perguntas | nenhum | `passeio` (mesma página); `legada` | sim | nada: já está no molde (P63.2). Sem procedimento, o modo Desmontar fica com separar e cortar |
| Trem de força e embreagem (`F5-TREM`) | 10 perguntas | corrente, embreagem | `embreagem` (mesma página, no passo 2); `rampas` (no passo 8); `legada`, `legada/embreagem`; `cambio` tem a página dele, no molde; `valvulas` também | sim | nada: já está no molde (P63.3) |
| Câmbio (`F5-TREM/cambio`) | 8 perguntas | nenhum | é sub-rota; a antiga em `F5-TREM/legada/cambio` | sim | nada: já está no molde (P63.4). Sem procedimento, o modo Desmontar fica com separar e cortar |
| Válvulas (`F5-TREM/valvulas`) | 8 perguntas | nenhum | é sub-rota; a antiga em `F5-TREM/legada/valvulas` | sim | nada: já está no molde (P63.5). Sem procedimento, o modo Desmontar fica com separar e cortar |
| Arrefecimento (`F5-ARREF`) | 8 perguntas | radiador, termostato | `dentro` abre no passo 2 (bomba aberta); as antigas em `legada` e `legada/dentro` | sim | nada: já está no molde (P63.6). O líquido que acende por trecho (`arref/liquido.ts`) pode servir ao óleo; se servir, muda para um lugar comum |
| Lubrificação (`F5-OLEO`) | 7 perguntas | filtro, tela, bomba | `dentro` abre no primeiro passo por dentro; as antigas em `legada` e `legada/dentro` | sim | nada: já está no molde (P63.7) |
| Injeção (`F5-INJ`) | 6 perguntas | corpo de borboleta, injetor, tanque e bomba | `dentro` abre no primeiro passo por dentro; as antigas em `legada` e `legada/dentro` | sim | nada: já está no molde (P63.8) |

Em todas, o texto longo dos passos vai para `mais` ("Saiba mais").
