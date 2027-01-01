# Conferência da P127: aula 17, "Quadro e direção" (01/01/2027)

**Só verificação.** Regra e gabarito em `docs/margens.md`, seção P127, com commit antes do desenho e dos juízes. Nenhuma tela foi aberta em navegador: os juízes leram o texto da aula e viram imagens tiradas do mesmo código do desenho (`node ref/navegador/aula17-svg.mjs <pasta>`).

## Imagens

- Antes (primeira versão do desenho): `esboco-p127.jpg`
- Depois: `conferencia-p127-depois.jpg` (claro) e `conferencia-p127-escuro.jpg`
- Aula 16, antes e depois do acerto do trail (111 para 85 mm): `conferencia-p127-aula16.jpg`

## Juízes

Seis, todos sem o contexto da sessão, três por rodada, com nomes neutros nos arquivos e a ordem das perguntas e das imagens trocada.

| Rodada | Juiz | Sete perguntas | Texto | Desenho |
|---|---|---|---|---|
| 1 | 1 | acertou as sete | 3,5 | 3 |
| 1 | 2 | acertou as sete | 3,5 | 3 |
| 1 | 3 | acertou as sete | 4 | 3 |
| 2 | 4 | acertou as sete | 3,5 | 3,5 |
| 2 | 5 | acertou as sete | 3,5 | 3,5 |
| 2 | 6 | acertou as sete | 4 | 3 |

Médias: texto 3,67 nas duas rodadas; desenho 3,0 na primeira e 3,33 na segunda. A regra não pede nota mínima, pede acerto das sete perguntas. Os juízes 3 e 6 leram também a Aula 16 e não acharam contradição de geometria.

**Depois da primeira rodada (a correção permitida):** câmera reta por trás no equilíbrio, roda da frente vista de cima, mãos fora do guidão quando ninguém corrige, sentido da força dentro das peças, versões da moto e termos explicados.

**Depois da segunda rodada: acertos que nenhum juiz viu.**
- Os três disseram que, ao frear e ao acelerar, as marcas só subiam pela roda, contra o texto. Agora a faixa começa no chão e aponta para trás (frear) ou para a frente (acelerar).
- "As duas linhas, uma sobre a outra" saía cortado: virou "As duas linhas juntas".
- "Caiu": a legenda diz para que lado a roda está virada.
- O pivô não é mais "o eixo de trás"; garfo invertido, garfo comum, injeção e carburador ganharam explicação; o texto diz que os traços claros do chão são a faixa da estrada.

**Queixas que ficaram:** o passo do equilíbrio é denso; um leitor pode concluir que o giro das rodas é "a" causa, apesar do aviso; em "O que custa" as pernas cobrem parte da viga; há um tracinho escuro ao lado do motor em "Torto"; os códigos E001, E008, E009 e E010 aparecem no texto.

## Regra, item a item

| Item | Resultado |
|---|---|
| 1. Três juízes acertam as sete perguntas | sim, nas duas rodadas |
| 2. Esterço, trail e matrizes iguais aos do laboratório (1e-6) | sim, `lab/test/aula-quadro.test.ts` |
| 3. A roda vira para o lado da queda | sim, no mesmo teste. Sem o giro das rodas ela vira atrasada e pode estar do lado contrário no fim da queda; a tela diz |
| 4. Aula 16 e 17 com o mesmo cáster e trail | sim, teste e dois juízes |
| 5. Número com fonte; frase da Bajaj e explicação geral rotuladas | sim; os juízes separaram as duas |
| 6. Nenhum número de rigidez nosso | **em parte.** Nenhum número é nosso e a torção aparece marcada como exagerada, mas só o perimetral é torcido. No lugar de "igual nos três", a tela diz que o desenho não compara os tipos |
| 7. Nomes dentro do desenho, 10 px ou mais em 390 | o teste passa pela conta da escala. Ele deixou passar um nome cortado, visto pelos juízes; conferir na tela |
| 8. Ligações de ida e volta | sim no teste `assuntos.test.ts`; falta clicar no navegador |
| 9. Testes, tipos, build e `unittest` | sim |

## O que não foi feito

- Quem fez a aula não tinha busca na web. Ao juntar (01/01/2027) foram abertas a página da Bajaj sobre a NS125, a Wikipédia e a nota da TU Delft: caminho direto, torção, berço, treliça e equilíbrio passaram a ter fonte (`docs/fontes-sites.md`). Largura, acesso ao motor e o caminho das forças continuam como **explicação geral**. Os juízes não viram essas frases novas.
- `tests/assuntos.mjs`, `navegacao.mjs`, `tema.mjs` e `verificar.mjs` não rodaram: abrem navegador.
