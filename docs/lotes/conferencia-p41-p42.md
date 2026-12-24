# P41 e P42 · Lubrificação e arrefecimento como mecanismos vivos (24/12/2026)

Só verificação: nenhum dos dois prevê dado publicado. A regra foi escrita antes de modelar, em `docs/margens.md`. Páginas: `#F5-OLEO/dentro` e `#F5-ARREF/dentro`. Modelos em `ref/blender/oleo_ug2.py` e `ref/blender/arref_ug2.py`, testes em `lab/test/oleo3d.test.ts` e `lab/test/arref3d.test.ts`.

## Juízes

Três agentes sem commits nem instruções do projeto, só com as imagens, as mesmas perguntas para todos. Os seis explicaram o mecanismo certo antes de ler o texto. Quatro listaram os nomes dos arquivos da própria pasta, o que a instrução não previa; não abriram nada além das imagens pedidas. Os quadros da página, visíveis nos desenhos, dizem parte da resposta ("fechado", "encolhendo").

| Lubrificação (rodada 1) | Notas | Média |
|---|---|---|
| Corpo da bomba | 3,5 · 3,5 · 3,5 | 3,50 |
| Rotores | 4 · 4 · 4 | 4,00 |
| Engrenagem | 4,5 · 4,5 · 4,5 | 4,50 |
| Válvula de alívio | 4 · 4 · 3,5 | 3,83 |
| Filtro de papel | 3,5 · 4 · 3,5 | 3,67 |
| **Tela com a tampa** | 3 · 3 · 3 | **3,00** |
| **Por juiz** | 3,75 · 3,83 · 3,67 | **3,75, passou** |

| Arrefecimento (rodada 1) | Notas | Média |
|---|---|---|
| Radiador | 4 · 4,5 · 4 | 4,17 |
| **Ventoinha** | 3,5 · 3 · 3,5 | **3,33** |
| Termostato | 3,5 · 4 · 4 | 3,83 |
| **Tampa do termostato** | 3 · 3 · 3,5 | **3,17** |
| Bomba d'água (carcaça e rotor) | 4 · 3,5 · 4 | 3,83 |
| Tampa da bomba | 3,5 · 3,5 · 3,5 | 3,50 |
| **Mangueiras com o tubo em T** | 3,5 · 3,5 · 3 | **3,33** |
| **Reservatório** | 3 · 2,5 · 3 | **2,83** |
| **Por juiz** | 3,50 · 3,44 · 3,56 | **3,50, no limite exato** |

Um juiz contou oito pás no rotor da bomba d'água. A foto do manual (p. 4-10) e o desenho têm seis.

## Segunda rodada do arrefecimento

A regra (3,5 ou mais) já estava cumprida, mas sem folga nenhuma. As peças abaixo de 3,5 foram refeitas e a página foi julgada de novo por três juízes novos, com as mesmas perguntas.

| Arrefecimento (rodada 2) | Notas | Média |
|---|---|---|
| Radiador | 4 · 4,5 · 4 | 4,17 |
| Ventoinha | 4 · 3,5 · 4 | 3,83 |
| Termostato | 4 · 4 · 4 | 4,00 |
| Tampa do termostato | 3,5 · 3,5 · 3,5 | 3,50 |
| Bomba d'água (carcaça e rotor) | 4 · 3,5 · 4 | 3,83 |
| **Tampa da bomba** | 3,5 · 3 · 3,5 | **3,33** |
| **Mangueiras com o tubo em T** | 3 · 3,5 · 3 | **3,17** |
| **Reservatório** | 3 · 2,5 · 3,5 | **3,00** |
| **Por juiz** | 3,63 · 3,50 · 3,69 | **3,60, passou** |

## O que mudou depois do último julgamento, sem novo julgamento

- **Arrefecimento:** o líquido saía vermelho da bomba, como se ela o aquecesse; agora a cor muda dentro do motor. O texto do passo 1 dizia que o líquido só passa pela derivação com o motor frio; ele passa também enquanto o termostato abre. Nenhuma peça mudou.
- **Lubrificação:** o passo da válvula de alívio ganhou um corte próprio, com o furo de retorno à vista (os três juízes disseram que ele não aparecia). A tampa da tela, com nota 3 dos três, foi refeita com corpo comprido e flange menor. Saíram o bloco branco na válvula e as lascas no filtro. Mudaram também nomes e frases dos passos 1, 3, 5 e 6. As notas da tela e da válvula na tabela são as das peças de antes.

## O que é suposto

- **Lubrificação:** escala da bomba (rotor de 32 mm), interior e curso da válvula, e a abertura dela a 5 bar (o manual não publica). Contados em foto: 4 pontas e 5 vãos nos rotores, 8 furos e 35 dentes na engrenagem (erro de 1). A página do sistema inteiro usa 34 dentes; por isso a bomba dá 0,63 volta por volta do motor aqui, e 0,66 lá.
- **Arrefecimento:** escala do radiador (260 mm de largura), medidas da bomba, do termostato e do reservatório, percurso das mangueiras, canais dentro do motor, e o segundo prato do termostato fechando a derivação. As cores do líquido entre a entrada e a saída são ilustrativas: a conta tem uma temperatura só. Contados em foto: 6 pás no rotor e 21 fileiras no radiador.
- **Ventoinha:** com ar a 30 °C, a conta da E017 para em 90 °C e a ventoinha nunca liga. Para mostrá-la, o passo 6 usa um dia de 42 °C, cenário escolhido e dito na tela.

## Divergência achada

O modelo da E017 abre o termostato todo a 90 °C; o manual diz de 94 a 98 °C. O desenho segue o modelo, como a regra pede. Virou a P43, corrigida no mesmo dia: agora a válvula abre de 88 a 96 °C, e a 30 °C a temperatura para em 95 °C, não em 90.

## Críticas que ficaram

- **Lubrificação:** a face do motor é uma placa simples; o corpo da bomba tem menos relevo que na foto; a sujeira retida não é desenhada.
- **Arrefecimento:** reservatório facetado, tubo em T comprido demais, dreno da bomba saliente; nomes quase encostados no corte do termostato e na vista explodida; motor em blocos sem forma; o passo 6 junta assunto demais.

## Custo

| Item | P39 e P40 | P41 e P42 |
|---|---|---|
| Tempo de relógio, do pedido à publicação | cerca de 48 min | cerca de 49 min |
| Agentes | 20 | 11: 2 de modelagem e 9 juízes |
| Tokens dos agentes | cerca de 1,9 milhão | cerca de 1,8 milhão: 1,16 milhão modelando e 0,67 milhão julgando, sem contar o trecho interrompido |
| Rodadas | 2 em cada | 1 na lubrificação e 2 no arrefecimento |
| Tamanho dos modelos 3D | 7,8 MB em cada | 7,5 MB na lubrificação e 7,9 MB no arrefecimento |

O limite de uso de 5 horas da conta interrompeu um dos agentes no meio; ele continuou do ponto salvo.
