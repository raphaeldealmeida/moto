# P62 · Molde das páginas de Peças, com o freio traseiro de piloto (25/12/2026)

Só verificação: nenhum dado publicado é previsto. Plano em `p62-molde-pecas.md`; regra, perguntas e gabarito escritos antes, em `docs/margens.md`.
**O dono escolheu a página nova (25/12/2026):** ela é a `#F5-FREIOT`, e `/pinca` e `/nova` abrem a mesma. A antiga saiu e está no git (`7f24ded`). Abaixo, "atual" é a antiga.

## Resultado

| Critério | Resultado |
|---|---|
| Elétrica igual | **passou**, com uma diferença de propósito (abaixo). 114 instantes por configuração |
| Elétrica com ao menos 95 % da velocidade | **passou**: 100 % no conjunto, medida na etapa 3, com as duas versões alternadas e sem placa de vídeo. Repetida com o molde final, não mostrou piora, mas outro teste rodou junto e o número (124 %) não vale como medida |
| Um lugar só | **passou**: a barra dos modos mudada em `estilo.css` e `ui/sistema/disposicao.ts` mudou nas duas páginas, sem tocar nas pastas delas. Feito, fotografado e desfeito |
| Sem cópia | **passou**: `sistema.test.ts` acusa linha do molde copiada por quem o usa e nome de sistema dentro do molde |
| Nada se perde no piloto | **passou**, item a item (abaixo) |
| Testes | **passou**: tipos, vitest 776 de 776, Python 16, build, navegação 187, assuntos 726, tema, tela cheia a 1440 e 390 px |
| Juízes: três acertam as cinco perguntas | **não passou na primeira rodada; passou na segunda**, depois da correção que a regra permite |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6 para a nova, nas duas ordens e nas duas rodadas |
| 390 px, ao menos metade dos quadros/s da atual | **passou**: 24,1 contra 18,4 (média de três voltas alternadas, sem placa de vídeo) |
| Estética | **o dono escolheu a nova** |

## Juízes

- **Primeira rodada: não passou.** Na Q1 (o que a alavanca muda no movimento e na força), os três disseram que a força não aparece. Os três da linha de base, sobre a página
  atual, disseram o mesmo: nas duas o passo 3 parava o pedal antes de haver pressão. As outras quatro perguntas foram certas nas duas versões.
- **Correção (uma):** no passo 3 o pedal vai até os 100 N; os nomes do pé e da haste mostram a força da conta (100 N e 400 N); a seta da haste ficou grossa e curta, a do pé fina e
  longa; a câmera chega antes da primeira pisada. O brilho laranja das pastilhas, criticado pelos seis da comparação, caiu pela metade.
- **Segunda rodada, com juízes novos:** 5, 5 e 5; comparação de novo 6 de 6. A menor certeza foi 70 % (o curso menor da haste, que não tem número).
- As duas versões foram filmadas com o mesmo comando e os mesmos intervalos. Os da linha de base não foram repetidos: a página atual não mudou.
- Os 400 N vêm da razão 4 do pedal, que é **suposta** (faixa de 3 a 5, pendência P08). A resposta do passo diz "valor estimado"; o nome na cena, não.

## O que a página atual tem, e onde está na nova

| Na atual | Na nova |
|---|---|
| Pedal com leitura (solto, fechando folgas, força) | sob a cena, nos três modos. **Diferença:** a leitura não diz mais o "% pisado" |
| Marcos do curso | novos: solto, uma pastilha encosta, a outra encosta, 100 N, passa do limite |
| ABS ligado ou desligado, com a roda travando | Mexer |
| Corte da pinça e do mestre | Desmontar, um de cada vez. **Diferença:** na atual uma caixa só cortava os dois |
| Vista explodida em etapas | "Separar", do sistema, da pinça ou do mestre |
| Seis vistas em "De onde olhar" | quatro na lista; as duas do corte vêm com a caixa do corte |
| Seis opções em "O que ver" | as mesmas seis |
| Sete leituras | as mesmas sete, com **números idênticos** em dez estados: cinco posições do pedal, com e sem ABS |
| Fluido em bar, velocidade da moto, câmera lenta | rodapé da cena. O aperto por pastilha foi para as leituras |
| Frase por fase; folga real e quantas vezes o desenho a aumenta | Mexer |
| Legenda (pressão em vermelho, ABS em azul) | rodapé da cena |
| Ficha por clique, com o valor da peça; duplo clique centraliza | igual, pelo molde |
| Procedimento das pastilhas | Desmontar |
| Três perguntas do caderno, o que é suposto, medidas com a origem, três imagens, ligação à E016 | embaixo da página |
| Passeio de seis passos | seis perguntas; o texto longo está em "Saiba mais" |
| Setas, fluido que avermelha, borracha que entorta, balança e eixo | iguais |
| `#F5-FREIOT/pinca` abre o passeio | continua, e abre a página nova, que já começa no passeio |

## O que mudou na elétrica

Dois defeitos do molde, achados com o freio e corrigidos nele:

- **Traços dos nomes sumiam** quando a tela ia de estreita para larga com a cena parada.
- **Nomes sob os botões de modo** em tela cheia no celular. É a única diferença de imagem na elétrica (0,135 % dos pontos, no instante `cheia-recolhido` a 390 px).

Fora isso, 0 % de diferença, salvo o contorno de dois números do passo 11 (0,017 %), que também oscila na versão antiga. Com o molde final foram repetidas duas das quatro
configurações (1440 escuro e 390 claro); as outras duas são da etapa 3.

## Críticas que ficaram

- O caminho do fluido, do mestre à pinça, não aparece em nenhum dos seis passos; só em Mexer e em "O que ver".
- O deslizamento da pinça e a folga são pequenos na tela; quem conta o movimento são as setas.
- O desenho não explica por que a pinça desliza (a reação do fluido); o "Saiba mais" explica.
- No passo 6, os nomes da borracha e do vão ficam colados.

## Limites

- Quem julga são modelos de linguagem, não pessoas. Uma sondagem antes não achou nada do projeto no contexto deles.
- O conserto dos nomes em tela cheia veio depois do julgamento, sem novo julgamento; não aparece nas tiras, que são a 1280 px.
- Numa rodada do vitest junto com três navegadores, 5 testes de colisão e câmera estouraram o tempo de 5 s; sozinha, a suíte passou inteira.
- O Chrome sem interface recusa a API de tela cheia: a medida foi na janela inteira, com a mesma disposição.
- As trocas de passo foram vistas num ponto do caminho (0,7 s), não em três.
- Custo até os testes: cerca de 67 minutos na sessão principal, fora os 15 juízes e a sondagem.
