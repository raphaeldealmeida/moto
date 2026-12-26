# P63 · Migrar o resto das páginas de Peças para o molde: plano

Pedido do dono (26/12/2026): migrar em sequência, um módulo depois do outro, com subagentes, sem perguntar; movimento refeito pela skill `mecanismo-vivo`; 3D com a qualidade da elétrica;
a página nova é a principal e a antiga fica acessível em outro endereço. Push autorizado. Isto substitui, aqui, a espera pela escolha do dono (passo 6 de "Refazer um mecanismo").

| # | Código | Rota nova (principal) | Endereços que continuam valendo | Antiga | Arquivos da antiga | Pasta e página novas |
|---|---|---|---|---|---|---|
| 1 | P63.1 Freio dianteiro | `F5` | `F5/pinca` | `F5/legada`, `F5/legada/pinca` | `f5freio.ts` | `ui/freiod/`, `f5freiod.ts` |
| 2 | P63.2 Suspensão traseira | `F5-SUSPT` | `F5-SUSPT/passeio` | `F5-SUSPT/legada[/passeio]` | `f5suspt.ts` | `ui/suspt/`, `f5susptras.ts` |
| 3 | P63.3 Trem de força e embreagem | `F5-TREM` | `F5-TREM/embreagem` | `F5-TREM/legada[/embreagem]` | `f5trem.ts` | `ui/embreagem/`, `f5embreagem.ts` |
| 4 | P63.4 Câmbio | `F5-TREM/cambio` | | `F5-TREM/legada/cambio` | `f5cambio.ts` | `ui/cambio/`, `f5cambionovo.ts` |
| 5 | P63.5 Válvulas | `F5-TREM/valvulas` | | `F5-TREM/legada/valvulas` | `f5valv.ts` | `ui/valvulas/`, `f5valvulas.ts` |
| 6 | P63.6 Arrefecimento | `F5-ARREF` | `F5-ARREF/dentro` | `F5-ARREF/legada[/dentro]` | `f5arref.ts` | `ui/arref/`, `f5arrefece.ts` |
| 7 | P63.7 Lubrificação | `F5-OLEO` | `F5-OLEO/dentro` | `F5-OLEO/legada[/dentro]` | `f5oleo.ts` | `ui/oleo/`, `f5lubrifica.ts` |
| 8 | P63.8 Injeção | `F5-INJ` | `F5-INJ/dentro` | `F5-INJ/legada[/dentro]` | `f5inj.ts` | `ui/inj/`, `f5injecao.ts` |

**Trem de força:** embreagem, câmbio e válvulas ficam em três páginas, porque são três mecanismos, cada um com o seu tempo; elas têm link entre si. A `F5-TREM` junta o caminho do pistão ao pneu (a página geral) e a embreagem.
Nas de duas páginas (arrefecimento, lubrificação, injeção), a geral e a `dentro` viram uma só.

## Trabalho de quem constrói (um agente por módulo, sem o histórico)

**Leia primeiro:** `AGENTS.md`; `docs/molde-pecas.md`; `.claude/skills/mecanismo-vivo/SKILL.md` ("Refazer um mecanismo", "Animação da força", "Transição entre passos"); a linha do seu módulo acima e a regra da P63 em `docs/margens.md`;
os exemplos `ui/f5freiot.ts` com `ui/freiot/` (movido por um controle) e `ui/f5unica.ts` com `ui/eletrica/` (ciclo, gráficos, fio aceso, moto em volta). Depois a página antiga inteira e as contas dela em `lab/src/pecas/`.

1. **Inventário antes do código**, em `docs/lotes/conferencia-p63.<n>.md`, seção "O que a antiga tem, e onde está na nova": controles, números, textos, vistas, cortes, explosão, nomes, medidas com a origem, o que é suposto, procedimentos, links, gráficos, imagens, perguntas do caderno, sub-rotas. No fim, cada linha diz onde ficou. Nada some em silêncio.
2. **Construa no molde.** Só conteúdo na pasta do sistema; não copie linha do molde. Peças, GLB, contas, fatos e números **não mudam**; os valores da tela saem da mesma conta que move as peças. Se achar erro numa conta, não conserte: relate.
   Falta algo no molde que duas páginas usariam? Pode acrescentar em `ui/sistema/`, sem citar sistema, e então prove com `igual.mjs` que elétrica e freio traseiro ficaram iguais.
3. **Qualidade do 3D no nível da elétrica:** palco, luz, sombra e materiais de `estudio.ts` (nada de cor chapada onde a elétrica tem metal, borracha, plástico); corte com a face hachurada; moto translúcida em volta, com o mecanismo no lugar certo dela; nomes que não se cruzam nem cobrem a peça; mangueira, fio ou óleo que acende por `fio-aceso.ts` quando couber.
   **O dono não gosta de:** peças enfileiradas "na mesa" com painéis ao lado, setas sobre fios, listras correndo no metal, rastros de giro. Seta só onde a força ou o sentido não se vê de outro jeito.
4. **Movimento refeito:** troca de passo contínua (câmera em arco, peças de onde estão até onde vão, corte que avança, quem sai esmaece; o relógio do passo só começa na chegada); a força visível na peça (tinge quando chega, brilho no contato) e a causa antes do efeito, com tempo para ver cada etapa. Cada passo tem de mostrar **no desenho** o que a resposta afirma: os juízes não leem os textos. Passeio de 6 ou mais perguntas, com "Saiba mais" guardando o texto longo da antiga, e "e se falhar?" rotulado como ilustração onde fizer sentido.
5. **Rotas em `main.ts`:** a nova na rota principal e nas sub-rotas de antes (que abrem no ponto certo); a antiga em `/legada`, com uma linha no alto, posta por `main.ts` e não pela página antiga, dizendo que é a versão anterior e levando à nova. Os arquivos da antiga não mudam. A nova tem, embaixo, o link "versão anterior desta página". Legada não entra em `assuntos.js` nem no menu. Atualize as listas de `tests/navegacao.mjs`, `ROTEIROS` de `igual.mjs`, e `assuntos.js` com o teste dele, se precisar.
6. **Teste próprio** em `lab/test/`: números da nova iguais aos da antiga (mesmas funções, em vários estados), colisão durante o movimento e no separar (com uma colisão forçada que o teste acusa), poses contínuas e finitas em todo o curso.
7. **Olhe com os próprios olhos:** todos os passos, "o que ver", "de onde olhar", cortes, separar, procedimentos, ficha, tela cheia, a 1440, 1280, 700 e 390 px, claro e escuro; três pontos do caminho entre passos; ao lado de uma captura da elétrica. Junte em montagens. Corrija o que parecer pior que a elétrica e olhe de novo.
8. **Rode** `tsc`, `vitest`, `vite build`, `montar-site.sh`, `navegacao.mjs`, `assuntos.mjs`, `tema.mjs`, `tela-cheia.mjs`; sem erro no console. Meça quadros por segundo a 390 px, nova contra legada (`igual.mjs velocidade` ou equivalente).
9. **Material dos juízes** em `~/tmp/p63/<n>/`: filme a nova e a legada com `passeio.mjs --filme 6 --tamanhos 1280x980 --temas creme --ocultar <textos que respondem>`, o mesmo comando e intervalos nas duas; uma tira por passo: `nova/t1.png`…, `legada/t1.png`…. Abra as tiras: nenhuma pode mostrar pergunta, opções, resposta nem frase que explique.
   Se a nova tiver mais de 6 passos, filme todos. Acrescente `nova/bonita.png` e `eletrica.png`: um passo de cada página, parado, a 1440 × 900, só a cena.
10. **Não faça:** commit, push, julgar a própria obra, mexer em `docs/pendencias.md`, `docs/plano-v8.md` ou `docs/margens.md`, abrir outros agentes, matar processo que não abriu. Já há um servidor de desenvolvimento em `http://localhost:5173`; use-o. Temporários em `~/tmp` (`export TMPDIR=~/tmp`); nunca em `/tmp`.

**Relatório final (até 40 linhas):** arquivos criados e mudados; o que ficou diferente da antiga ou de fora, e por quê; resultado de cada teste, com o número; o comando das filmagens; o que você viu de pior nas telas; o que não conferiu.

## Trabalho da sessão principal, em cada módulo

Conferir as telas e o diff, repetir os testes, julgar (regra em `docs/margens.md`), devolver as correções ao mesmo construtor, completar o laudo, commit, push, e só então abrir o módulo seguinte.

## O que os juízes criticaram (não repita)

- **P63.1:** a causa escondida: se a resposta é "a borracha puxa", tinja ou acenda a borracha, não só a seta na peça puxada. Peça escura sobre fundo escuro no corte. Nomes de peças vizinhas do mesmo lado, com traços cruzados; traço que para na peça ao lado. Cor na cena que a legenda não tem. Movimento de poucos pixels no corte: aproxime a câmera ou amplie (dizendo quanto). Começar num detalhe antes de situar na moto. Quadros quase iguais dentro de um passo.
- **P63.2:** número na cena sem dizer o que mede (distância ou percurso). Fluido que corre sem mostrar para que lado. Muita coisa desenhada ao mesmo tempo num passo. A história contada só pelo gráfico, com o movimento da peça quase invisível. Quadros finais iguais. Peça cinza lisa, com cara de plástico, sem sombra onde uma encosta na outra. Nome sobre o ponto que importa. Legenda sobre a peça.
  Para quem constrói: em 390 px e em tela cheia, confira que a cena não ficou vazia (`tela-cheia.mjs` diz "tudo certo" com a tela vazia). Monte o site sempre numa pasta nova: `montar-site.sh` recusa a que já existe, e os testes conferem a antiga sem avisar.
- **P63.3:** "o que para" só aparecia no último quadro: o estado que responde à pergunta tem de durar ao menos metade do passo. Giro se compara com marca que começa alinhada, pintada na peça e visível em quase todos os quadros. Se a pergunta fala da moto parada, a roda tem de aparecer parada. Uma cor com um papel só (o amarelo era força, caminho e manete). A mesma peça com o mesmo nome em todos os passos. Metal liso sem brilho.
  Legenda ou aviso que diz a resposta de uma pergunta é escondido nas tiras; o estado do controle (manete, pedal, marcha) pode ficar. Função usada por dois sistemas vai para `ui/sistema/` ou para o arquivo comum dela, nunca de um sistema para o outro.
- **P63.4:** sem seta, não se via o sentido da força nem do giro, e dois juízes preferiram a antiga por isso: onde a antiga tem seta que explica, a nova precisa de algo tão imediato (fita fina com ponta ao longo do caminho, arco fino em volta do que gira). O estado escrito junto do nome ("solta", "presa", "parado") quando ele muda. Uma cor, um papel, em toda a página: força do motor e empurrão do pé não podem ser da mesma cor. A tinta da força não pode apagar a cor nem o relevo da peça (`deixa`, em `estudio.ts`). O primeiro passo começa parado num estado só, antes de qualquer troca. Câmera que muda de lado entre passos faz perder a referência.
- **P63.5:** lente ou lupa sem nome dentro vira mancha de cor: escreva nela o que é cada parte. A tinta da força, de novo, achatou o metal da peça grande: nela, use menos tinta. Peça translúcida demais some no fundo claro. Caso que volta ao começo entre dois estados confunde: vá direto de um ao outro. O que a antiga marca e ajuda (linha de antes, "mais alto" e "mais baixo") fica, ou ganha algo tão claro quanto.
  Para quem constrói: se na antiga um caso só aparece por botão, filme-a com os botões clicados; tira parada favorece a nova sem mérito.
- **P63.6:** "em que situação isso acontece" precisa de um sinal grande e oposto (estrada que passa contra estrada parada), a mesma câmera nos dois casos e tinta na peça que gira; um pneu marcado não basta. Linha de chamada com o nome escondido confunde: esconda a linha junto. Não deixe a tubulação terminar na borda da peça se a resposta é "entra pelo centro". Quantidade que cresce (cera) se vê pelo volume, não só pela seta.
- **P63.7:** seta grande de força ou de fluxo não pode cobrir o que se move nem o furo que abre. Peça que gira leva seta ou marca mesmo dentro do corte. Na vista do motor inteiro, translúcido sobre translúcido esconde o percurso: apague o que não faz parte do caminho. Se um número cai, mostre a causa no desenho, não só o termômetro.
- **P63.8:** corte visto de frente parece desenho 2D: incline a vista, dê sombra de contato e material, e amplie a peça miúda com uma lente. Dois mostradores do mesmo ciclo contam do mesmo zero.
