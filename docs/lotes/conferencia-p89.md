# P89 · Conferência da unidade do ABS em 3D (31/12/2026)

**Só verificação.** A regra foi escrita antes (docs/margens.md, seção P89, commit 452dcf1). Nenhum dado publicado foi previsto pelo modelo, e as fotos julgadas são as mesmas que serviram para modelar.

![Pranchas da segunda rodada: foto à esquerda, modelo à direita](conferencia-p89.jpg)

## Como foi julgado

Três agentes sem contexto por rodada, novos na segunda. Cada prancha põe lado a lado a foto do anúncio e o modelo visto pela mesma câmera: seis pares da unidade e quatro do suporte. Nota inteira de 1 a 5, só para a forma. As duas versões entraram como X e Y, em ordem trocada entre os juízes, sem dizer qual era a nova. O suporte foi mostrado sem a luva da orelha, porque a peça da foto também está sem ela.

| Rodada | Unidade | Suporte | Média | Comparação |
|---|---|---|---|---|
| 1 | 4, 4, 4 | 3, 3, 3 | 3,50 | contra a caixa simples de antes (1, 1, 1): 3 a 0 |
| 2, depois da correção | 4, 4, 4 | 3, 4, 4 | **3,83** | contra a versão da rodada 1: 3 a 0 na unidade e 3 a 0 no suporte |

Na rodada 2, a versão da rodada 1 recebeu 4, 3, 4 (unidade) e 3, 2, 3 (suporte).

## O que a correção mudou

- Suporte: reforço em gancho que passa da orelha (o perfil coincide nas fotos 1, 3 e 4), dobras com raio, contorno curvo da orelha, almofada fina e luvas sem gola.
- Unidade: relevo da tampa refeito como quatro painéis e uma faixa central, dentes da ponta mais finos, tampões em copo, borracha das ligações abaulada.

## O que os juízes ainda apontam

- Suporte: o canto em que as dobras se encontram é suave demais; a borda da frente, entre duas porcas, é reta demais; o reforço começa num corte reto, e na foto nasce afilado.
- Unidade: um dos furos do canal aparece cortado pela parede; as travas da caixa são simples demais; alguns vincos da tampa têm outro comprimento; a borracha é regular demais.

## Silhueta contra as fotos

Sobreposição (IoU) pelas câmeras resolvidas com as próprias fotos, portanto não independente: unidade de 0,95 a 0,98 nas seis vistas (a caixa simples de antes dava de 0,63 a 0,78); suporte de 0,91 a 0,92 nas quatro.

## Colisões e ligações

`lab/test/abs3d.test.ts`: nada se atravessa montado nem em 12 pontos ao separar, e o teste acusa a colisão forçada. Cada mangueira termina na borda do olhal dela. A unidade não atravessa o tanque interno, a direção nem o radiador. **Não conferido:** as mangueiras contra a casca do artista, e o quadro, que não existe como peça própria.
