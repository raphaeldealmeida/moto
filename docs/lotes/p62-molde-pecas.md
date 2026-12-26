# P62 · Molde das páginas de Peças: plano

Aprovado pelo dono em 25/12/2026, na versão completa (com piloto). `#F5-ELET` é o padrão das outras páginas de Peças.

## Propósito

Cada página nova de sistema deve ter só o conteúdo dela, e uma mudança de disposição deve ser feita num lugar só. O padrão é a disposição e o uso: três modos (Entender, Mexer, Desmontar), moto translúcida, linha do tempo, painel ao lado, tela cheia e celular.

## Como está (levantado em 25/12/2026, commit `b763031`)

- `lab/src/ui/f5unica.ts` (340 linhas longas, 47 kB) mistura o que é comum (modos, câmera, área livre, painel, ficha por clique, laço de quadro) com o que é só da elétrica (dois relógios, partida e alternador; rotação, farol, ventoinha; prólogo do cabo).
- Já separado, mas dentro de `lab/src/ui/eletrica/`: `disposicao.ts`, `controles.ts`, `nomes.ts`. Já comum em `lab/src/ui/`: `estudio.ts`, `deslize.ts`, `moto-fantasma.ts`, `mecanismo.ts`, `fio-aceso.ts`, `tres.ts`.
- Estilos: 37 classes `alt-` e `el-` em `lab/src/estilo.css`, usadas também em `f5unica.ts`, em `ui/eletrica/{disposicao,controles,medidores}.ts` e em `ref/navegador/tela-cheia.mjs`. Antes de renomear, procurar outros usos.
- As outras nove páginas (`f5freio`, `f5freiot`, `f5suspt`, `f5trem`, `f5cambio`, `f5valv`, `f5arref`, `f5oleo`, `f5inj`; 333 a 655 linhas) montam cena, câmera e passeio cada uma por si. Todas têm passeio de 6 passos; nenhuma tem a moto translúcida nem os três modos.

## Como fica

| Lugar | O que tem |
|---|---|
| `lab/src/ui/sistema/` (molde) | página-base, três modos, câmera e vistas, área livre, nomes, linha do tempo, painel, ficha por clique, tela cheia, celular, laço de quadro |
| `lab/src/ui/<sistema>/` (conteúdo) | `definicao` (vistas, "o que ver", nomes das peças), `passos` (perguntas), `cena` (peças e movimento), `controles`, `apoio` (fontes, medidas, ligações) |
| `lab/src/pecas/` | contas e posições, sem tela, como hoje |

**Regra do molde:** só entra nele o que a elétrica **e** o piloto usam. O que serve a um só fica na pasta do sistema. Os dois relógios da elétrica ficam na elétrica: o molde só pede "avance `dt`" e "que instante é este", sem supor que o tempo é um ciclo (no freio, quem manda é o pedal).

## Etapas (um commit em cada, e cada uma se sustenta sozinha)

1. **Rede de segurança.** Regra em `docs/margens.md` antes de mexer. Registrar a elétrica atual: imagens dos 12 passos e dos três modos em instantes parados (1440 × 900 e 390 px, claro e escuro), os valores na tela em 0, 1.400, 4.000 e 10.000 rpm, e a velocidade. O script de comparação fica em `ref/navegador/`; as imagens, em `~/tmp`. Rodar duas vezes sem mudar nada, para saber quanto a imagem varia sozinha.
2. **Mudar de lugar** `disposicao`, `controles` e `nomes` para `ui/sistema/` e trocar `alt-`/`el-` por um nome neutro, em todos os usos. Classe que é só da elétrica (gráficos, medidores) pode ficar com nome dela.
3. **Extrair a página-base** e fazer a elétrica usá-la. É a etapa de maior risco: comparar com a etapa 1 a cada pedaço extraído, não só no fim.
4. **Exemplo mínimo e teste do molde.** Um sistema de mentira, pequeno, para copiar: compila e é testado, mas não tem rota nem entra no site. O teste (`lab/test/sistema.test.ts`) vale para todo sistema registrado:
   - cada pergunta tem 3 opções, uma certa, e resposta;
   - toda vista citada num passo, em "o que ver" ou em "de onde olhar" existe; todo id de peça existe em `dados/grafo.json`;
   - peça declarada "sob a carenagem" não aparece por fora, de nenhum lado (`carenagem` em `lab/test/glb.ts`, criada na P61);
   - cada verificação também acusa um erro posto de propósito.
5. **Guia curto** em `docs/molde-pecas.md`: criar uma página passo a passo, onde mudar cada coisa, e uma tabela com o que cada um dos sistemas já tem (passeio, procedimento, sub-rotas, moto em volta) e o que falta para migrar. Atualizar a skill `mecanismo-vivo` (passo "Monte a nova" e as referências a `f5unica.ts`) e o `AGENTS.md`.
6. **Piloto: freio traseiro** em `#F5-FREIOT/nova`, com as peças, contas e textos de `f5freiot.ts`. Tem 6 passos, um procedimento (`proc.pastilhas_t`) e é movido pelo pedal, não por um ciclo. Antes de escrever, listar o que a atual tem (controles, números, corte, explosão, links, `#F5-FREIOT/pinca`) e conferir item a item no fim. Seguir "Refazer um mecanismo" da skill, inclusive o julgamento, e mostrar imagens ao dono. A atual fica até ele escolher.

Se o piloto não couber no molde, ajustar o molde e repetir a comparação da elétrica.

## Critérios de pronto (só verificação)

1. **Elétrica igual:** mesmos valores e endereços, imagens iguais dentro da variação medida na etapa 1, e ao menos 95 % da velocidade de antes, medida no mesmo computador e na mesma sessão.
2. **Um lugar só:** mudar um item de disposição no molde aparece na elétrica e no piloto sem tocar nas pastas deles. Fazer a prova e desfazer.
3. **Sem cópia:** o piloto não repete código do molde, e o molde não cita elétrica, alternador, partida nem freio.
4. **Nada se perde** no piloto: a lista da etapa 6 toda marcada.
5. **Testes:** tipos, vitest, Python, build, `navegacao`, `tema`, `assuntos` e `tela-cheia` passam; sem erro no console, no claro e no escuro, a 1440, 1280, 700 e 390 px.
6. **Estética:** quem decide é o dono.

## Riscos

| Risco | O que fazer |
|---|---|
| A etapa 3 muda a elétrica sem querer | comparar a cada pedaço com a etapa 1; commit pequeno |
| Molde grande demais, cheio de opções | a regra dos dois usos; na dúvida, fica na pasta do sistema |
| Molde pequeno demais para o freio | o piloto existe para mostrar isso; ajustar antes de escrever o guia final |
| Testes de colisão estouram 5 s com tudo rodando junto | repetir sozinho o arquivo que estourou (aconteceu na P61) |
| Navegação falha de vez em quando na carga de um arquivo 3D | visto uma vez na P61, causa não vista; guardar a saída inteira e repetir |

## Não fazer

- Refazer as outras páginas, modelar peças, mudar textos ou contas.
- Trocar a rota do freio traseiro sem a escolha do dono.
- Acelerar o modo Mexer da elétrica (já é lento sem placa de vídeo; fica para outra pendência).
