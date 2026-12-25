# Juízes às cegas

**Quem:** três agentes do tipo `Explore` (não recebem commits, instruções nem memória do projeto; um agente comum recebe a lista de commits,
que pode trazer a nota anterior, e isso já anulou uma rodada). Nas rodadas anteriores: dois `opus` e um `sonnet`.

**Antes da rodada, sonde:** peça a um agente `Explore`, sem ferramentas, que diga se vê no contexto commits, notas de juízes, instruções ou
mensagens sobre o sistema. O que ele recebe pode mudar entre versões do Claude Code (um teste em 25/12/2026 relatou mensagens do dono).
Se vir algo que entregue resposta ou nota, o juiz não é cego: não conte a rodada. Comparando versões, troque a ordem entre os juízes.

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
