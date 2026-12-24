# P45 e P46 · Injeção e elétrica como mecanismos vivos (24/12/2026)

Só verificação: nenhum dos dois prevê dado publicado. A regra foi escrita antes de modelar, em `docs/margens.md`. Páginas: `#F5-INJ/dentro` e `#F5-ELET/dentro`. Modelos em `ref/blender/inj_ug2.py` e `ref/blender/elet_ug2.py`, testes em `lab/test/inj3d.test.ts` e `lab/test/elet3d.test.ts`.

## Juízes

Três agentes por rodada, sem commits nem instruções do projeto, só com as imagens. As perguntas foram escritas antes de existir desenho. Os nove explicaram o mecanismo certo antes de ler o texto. Os quadros da página, visíveis nos desenhos, dizem parte da resposta ("recebe 3,7 A", "injetor aberto").

| Elétrica (rodada 1) | Notas | Média |
|---|---|---|
| Bateria | 4,5 · 4,5 · 4 | 4,33 |
| Estator na tampa | 3,5 · 3,5 · 4 | 3,67 |
| Estator solto | 4 · 3,5 · 3,5 | 3,67 |
| Regulador | 4 · 4 · 4 | 4,00 |
| **Relé** | 3 · 3 · 3,5 | **3,17** |
| Rotor por dentro | 3,5 · 3,5 · 3,5 | 3,50 |
| Rotor por trás | 3,5 · 3,5 · 3,5 | 3,50 |
| **Sensor de rotação** | 2,5 · 3,5 · 2,5 | **2,83** |
| **Por juiz** | 3,56 · 3,63 · 3,56 | **3,58, passou** |

| Injeção | Rodada 1 | Média | Rodada 2 | Média |
|---|---|---|---|---|
| Módulo da bomba | 3,5 · 3,5 · 3,5 | 3,50 | 3,5 · 3,5 · 3,5 | 3,50 |
| Corpo de borboleta | 4 · 3,5 · 4 | 3,83 | 4 · 4 · 4 | 4,00 |
| Injetor | 4 · 3,5 · 4 | 3,83 | 4 · 4 · 4 | 4,00 |
| **Injetor em corte** | 3 · 3 · 2,5 | **2,83** | 3 · 3,5 · 3 | **3,17** |
| **Por juiz** | 3,63 · 3,38 · 3,50 | **3,50, no limite exato** | 3,63 · 3,75 · 3,63 | **3,67, passou** |

A injeção cumpria a regra na primeira rodada, mas sem folga e com um erro de física: o ar corria até a válvula fechada. A segunda rodada foi decidida antes de ver as correções, e é ela que vale.

## O que mudou depois do último julgamento, sem novo julgamento

- **Elétrica:** o circuito agora fecha pelo metal da moto, com setas próprias; os três fios terminam em bobinas; o passo 5 ganhou o esquema dos seis diodos (só em tela larga). Sensor, relé, rotor, estator e regulador foram refeitos pela foto. As notas da tabela são das peças de antes.
- **Injeção:** só frases e um quadro. O texto dizia que o jato sai com a válvula fechada, e o gráfico mostra uma pequena sobreposição no fim. Em marcha lenta o quadro da borboleta dizia "70 km/h".

## Erros das páginas antigas, corrigidos

- O estator é parafusado na tampa do magneto (manual de serviço, p. 16-22), não na carcaça.
- Pelo fusível de 30 A só passa o que entra na bateria ou sai dela: as cargas saem antes (nota de treinamento, p. 131).
- O injetor fica no corpo de borboleta, depois do disco, e não perto do cabeçote. A polia do cabo e o motor de passo ficam à esquerda (manual da FI, p. 48).
- O rotor tem 23 ressaltos e uma falha; o regulador, 12 aletas e 3 nervuras.

## O que é suposto

- **Elétrica:** 12 ímãs (contados em foto: 18 dentes, 6 rebites, 4 furos, 6 janelas), ligação das bobinas, corrente máxima bem na troca do ímã (na moto ela atrasa), jeito de limitar a tensão, consumo da ventoinha e da central, tamanhos do rotor e do regulador, lugar das peças e cor dos fios.
- **Injeção:** a vazão do injetor aberto, 2,7 mm³ por milissegundo, escolhida para o tempo caber em 1,5 a 10 ms do manual. **Todos os tempos em ms dependem dela.** Também são supostos o momento do jato, o interior da bomba, o lugar do regulador de pressão, os furinhos da ponta e as escalas. A agulha anda 1,6 mm no desenho; o manual diz menos de 0,1 mm, e a tela avisa.

## Correção depois da publicação (24/12/2026)

A página dizia que nenhum manual dá os ângulos das válvulas. O da versão a carburador dá (p. 1-9): admissão de 0° a 30° depois do ponto baixo, escape de 35° antes do ponto baixo a 0°. O desenho usava valores supostos (de -10° a 220° e de -220° a 10°) e passou a usar os do manual. Com isso o jato inteiro sai com a válvula fechada.

## Críticas que ficaram

- **Elétrica:** sensor comparado com uma foto pequena e borrada; no celular o passo 6 fica pequeno; a capa preta dos fios esconde parte de uma bobina.
- **Injeção:** o passo 5 junta assunto demais; o canal do desvio da marcha lenta só aparece pelas setas, em marcha lenta; os furinhos da placa e o furo da sede são pequenos demais para ver; o corte do injetor não tem a armadura do desenho do manual.
- **Desempenho:** a cena da elétrica ficou lenta num navegador sem placa de vídeo. Não foi medida em celular real.

Divergências entre os manuais, sem mudança nos fatos: P47.

## Custo

| | P41 e P42 | P45 e P46 |
|---|---|---|
| Tempo de relógio, do pedido à publicação | cerca de 49 min | cerca de 63 min |
| Agentes | 11 | 11: 2 de modelagem e 9 juízes |
| Tokens dos agentes | cerca de 1,8 milhão | cerca de 1,6 milhão: 0,93 milhão modelando e 0,63 milhão julgando |
| Rodadas | 1 e 2 | 1 na elétrica e 2 na injeção |
| Tamanho dos modelos 3D | 7,5 MB e 7,9 MB | 6,2 MB na elétrica e 7,9 MB na injeção |

Um script do agente da injeção apagou parte de `lab/src/ui/f5inj.ts` no meio do trabalho. Ele refez o arquivo, e o diff contra a versão publicada foi conferido: da página antiga só mudaram as duas linhas previstas.
