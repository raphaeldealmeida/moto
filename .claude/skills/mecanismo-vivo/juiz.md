# Juízes às cegas

**Quem:** três agentes do tipo `Explore` (não recebem commits, instruções nem memória do projeto; um agente comum recebe a lista de commits,
que pode trazer a nota anterior, e isso já anulou uma rodada). Nas rodadas anteriores: dois `opus` e um `sonnet`.

**Antes da rodada, sonde:** peça a um agente `Explore`, sem ferramentas, que diga se vê no contexto commits, notas de juízes, instruções ou
mensagens sobre o sistema. O que ele recebe pode mudar entre versões do Claude Code (um teste em 25/12/2026 relatou mensagens do dono).
Se vir algo que entregue resposta ou nota, o juiz não é cego: não conte a rodada. Na P56 o `Explore`
recebia a última mensagem do dono, com a preferência dele. Saída: copie imagens e texto para uma pasta fora do projeto (`~/tmp/...`) e rode lá
`claude -p --model opus --allowedTools Read --no-session-persistence < texto.txt`, um processo por juiz; sonde do mesmo jeito. Comparando versões, troque a ordem entre os juízes.

**Como:** copie para uma pasta nova (`.tmp-borracha/j/r<N>/`) só as imagens, sem nada escrito além do que a página mostra. Grave o texto abaixo,
preenchido, em `.tmp-borracha/j/r<N>.txt`. O pedido ao agente é só: "Leia o arquivo <caminho> e siga à risca as instruções dele. Não abra
nada além dele e das imagens que ele lista. Não liste pastas." Nome e descrição do agente sem nota nem número da rodada anterior.

## Texto

```text
Você é um juiz exigente e independente. Use SÓ as imagens listadas aqui, com a ferramenta Read. Não abra nenhum outro arquivo, não procure
nada em pastas, não use a web. Pasta: <pasta>

As imagens são capturas de uma página de estudo em 3D sobre um sistema de moto. Siga a ordem à risca e escreva a resposta de cada etapa
antes de abrir as imagens da seguinte; não volte para corrigir.

ETAPA A (só desenhos, sem o texto da página). Abra, em ordem de número, as imagens q*.png. Responda olhando só para o desenho, com a sua certeza de 0 a 100 %:
A1. Que mecanismo é este, para que serve, e o que as cores querem dizer?
A2 a A6. <perguntas do sistema: o que se move, o que para, por onde vai a força ou o fluido, o que acontece em cada posição do controle>
A7. O que confunde, está escondido, sobreposto ou parece errado (peça atravessando outra, defeito de imagem, nome na peça errada, seta no
sentido errado)? Cite a imagem e o lugar.

ETAPA B (forma contra fotos reais). Compare cada peca-X.png com foto-X.png. Catálogo serve para a forma, não para a medida. Cores,
logotipos, textos e acabamento não contam. Nota de 1 a 5, com meio ponto: 1 = irreconhecível; 3 = reconhecível, com erros visíveis;
4 = boa, diferenças pequenas; 5 = quase igual. Uma linha por nota, com o defeito mais importante. Dê a média.

ETAPA C (página com texto). Abra p1.png a p6.png.
C1. O texto corrige ou contradiz alguma resposta sua da etapa A? Qual?
C2. Alguma frase está errada, vaga ou difícil para um leigo? O que o texto afirma que o desenho não mostra?

Seja severo: elogio não ajuda. Responda todas as etapas em português, em até 700 palavras.

Lista de imagens: <nomes>
```

**Contar:** a nota do juiz é a média das peças; a da rodada é a média dos três. Passa com ≥ 3,5 **e** com os três explicando certo na etapa A.
Os achados de A7, C1 e C2 são a lista de correções, mesmo quando passa. O que mudar depois do último julgamento vai no laudo como "sem novo julgamento".

# Julgar uma reforma (P55)

Os juízes veem **o movimento**, não telas paradas. Para as duas versões, do mesmo jeito:

```bash
node ref/navegador/passeio.mjs '<rota>' <pasta> --filme 6 --tamanhos 1280x980 --temas creme --ocultar '<frase, cartões do passeio e textos que respondem>'
montage -label %t <pasta>/f<N>-?.png -tile 3x -geometry 500x+4+4 <pasta>/t<N>.png      # uma tira por passo, N de 1 a 6
```

Se um passo tem ciclo longo (rotação que sobe e desce), filme-o mais espaçado nas duas versões, ou os juízes não veem uma das situações:
`--intervalo 700,700,700,700,700,2000`. Meça quadros por segundo e rode o vitest sem outro navegador ao mesmo tempo.

**Passa se:** (1) três juízes `Explore` (dois `opus`, um `sonnet`), só com as tiras da nova, acertam as cinco perguntas; (2) às cegas, A e B
com a ordem trocada (3 + 3 juízes), ao menos 5 de 6 dizem que a nova explica melhor; (3) 390 px sem erro no console e ao menos metade dos
quadros por segundo da atual; (4) o teste de colisão passa. Antes, três juízes respondem as mesmas cinco perguntas sobre a atual (linha de base).
Quadro parado não julga a transição: confira-a à parte (SKILL.md, "Transição entre passos").

Texto do entendimento (`t1.png` a `t6.png` na pasta):

```text
Você é um juiz exigente e independente. Use SÓ as imagens listadas aqui, com a ferramenta Read. Não abra mais nada, não liste pastas, não use a web.
Pasta: <pasta>  Imagens: t1.png a t6.png.
Cada imagem é uma tira de 6 quadros seguidos (esquerda para direita, de cima para baixo) de uma animação 3D sobre <o sistema>. São 6 momentos, em ordem.
Responda só com o que as imagens mostram, sem usar o que você já sabe. Se o desenho não mostra, escreva "não dá para saber" em vez de deduzir.
Para cada pergunta: a resposta, a certeza de 0 a 100 % e em que imagem você viu.
Q1 a Q5. <as cinco perguntas, sem o gabarito>
Depois: até 5 linhas sobre o que mais atrapalhou entender. Até 450 palavras no total, em português.
```

Texto da comparação (`A1` a `A6` e `B1` a `B6`, numa pasta por ordem):

```text
Você é um juiz exigente e independente. Use SÓ as imagens listadas aqui, com a ferramenta Read. Não abra mais nada, não liste pastas, não use a web.
Pasta: <pasta>  Imagens: A1.png a A6.png (versão A) e B1.png a B6.png (versão B). Abra alternando: A1, B1, A2, B2, ...
São duas versões de um passeio animado em 3D, em 6 passos, sobre <o sistema>. Cada imagem é uma tira de 6 quadros seguidos. Os textos foram retirados de propósito.
Qual versão faz um leigo entender melhor, só olhando, como o mecanismo funciona? Você tem de escolher uma.
Responda em até 200 palavras, em português: ESCOLHA: A ou B (primeira linha); depois os 3 motivos mais fortes e o maior defeito de cada versão.
```
