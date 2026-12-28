# P74 · Para-lama, queixo da máscara, bolha, aba e banco da casca UG2

28/12/2026. Só verificação: nada aqui é medida, e nenhum dado publicado foi previsto. A regra foi escrita antes de modelar (`docs/margens.md`, "P74", commit e9796d4).

**Resultado: não passou.** Os três juízes preferiram a peça nova em todas as comparações (12 a 0), mas nenhum disse que alguma das quatro peças tem a mesma forma da real (0 sim em 12). A regra previa: publica-se com a falha escrita, sem segunda rodada.

![Fotos, P73 e P74](conferencia-p74.jpg)

| Critério | Pedia | Deu |
|---|---|---|
| 1. Mesma forma da peça real | 2 sins em 3, por peça | **0 em 3 nas quatro: não passou** |
| 2. Preferência às cegas, ordem trocada | 2 de 3, por peça | 3 de 3 nas quatro: passou |
| 3. Silhueta nas quatro fotos separadas, câmeras paradas | média ≥ 0,90, nenhuma < 0,87, queda ≤ 0,005 | 0,9183 (P73: 0,9174), pior 0,908: passou |
| 4. Arquivo | até 9,0 MB | 8,92 MB (P73: 8,68): passou |
| 5. Testes | todos, sem mudar teste nem limite | passou, depois de ajustar uma peça do raio X (abaixo) |

Tamanho da diferença, juízes 1, 2 e 3: para-lama grande, média, média a grande; máscara média, grande, média; banco pequena, média, pequena; aba pequena nas três.

## O que foi feito

As cotas saíram das fotos: o mesmo ponto, marcado na giro-01, na giro-02 e na giro-05, com a câmera conhecida de cada uma, dá a posição em três eixos (o cruzamento das linhas fechou quase sempre em menos de 5 mm). É leitura de foto, não medida.

- **Para-lama** (`paralama`): o corpo tinha 87 mm de meia largura, e a foto dá uns 63 a 71. A perna virou uma chapa larga voltada para a frente, com vinco; antes fazia barriga para fora. Braço de trás recortado, com duas orelhas e furos.
- **Máscara** (`farol`, `cobertura`): o farol do modelo descia 15 mm além do real e espremia o queixo. Subiu, e o queixo ganhou a altura da foto, com placa, bochechas e rasgos. O degrau do ombro virou uma face. Bolha com pé mais largo.
- **Aba** (`ABA`, `aba_y`, `chifre`): bico arredondado, sem os prismas soltos; barriga entre o vinco e a fenda.
- **Banco** (`GARUPA`): frente recuada 15 mm, cava no meio, traseira mais estreita em cima.
- **Farol do raio X** (`FAROL_UG2`, em `lab/src/pecas/eletrica.ts`): seguia o contorno antigo, e o teste que o compara com a casca acusou (85 % dentro, pede 95 %). Subiu junto; teste e limite não mudaram.

## O que os juízes ainda apontam (os três, salvo nota)

- **Para-lama:** braço de trás fino e deitado; o real é uma chapa larga que desce em diagonal. Perna quase a prumo e em ponta; a real inclina para trás, com a ponta larga atrás. Corpo visto de frente oval; o real tem lados paralelos (dois juízes).
- **Banco:** bloco alto e bojudo na frente; o real é mais baixo, com quina entre o topo e a lateral. A cava é um sulco estreito; a real é larga e funda.
- **Aba:** painel de baixo quase liso, sem o bojo com vinco e o plano dobrado da borda. A fenda abre demais em direção à tela; na peça é uma fresta fina.
- **Máscara:** bolha em leque, com cintura curva; a real tem lados quase retos e degrau nítido. Ombros lisos; os reais são facetados e abraçam a bolha. Sobre o queixo eles divergem: largo demais para um, raso para outro.

## Ressalvas

- **0 em 12 não quer dizer que piorou.** Na P73, a aba teve 3 sins, com quase a mesma forma, e agora teve 0. O sim ou não absoluto varia demais de uma rodada para outra para servir de régua; a preferência, 12 a 0 nas duas rodadas, é a parte estável.
- **A instrução não foi idêntica à da P73**, como a regra pedia: o texto daquela não estava guardado no projeto, e reescrevi com as mesmas perguntas. Pode ter saído mais dura. O texto usado agora está no fim deste laudo.
- Algumas críticas contrariam as fotos do giro (a perna, vista de lado, segue o contorno da giro-05). As fotos das peças soltas estão em outro ângulo, e os três juízes avisaram que julgaram proporção a olho.
- As fotos serviram para modelar e para julgar; as quatro fotos separadas já foram vistas antes.
- Numa execução com a máquina sobrecarregada, dois testes de peças que não mudaram (bomba de óleo e suspensão) falharam. Repetidos sozinhos e na bateria inteira, passaram. A mensagem da falha não foi guardada; limite de tempo é a causa provável, não confirmada.

**Expectativa contra resultado:** acertei as preferências e a aba como a mais apertada. Errei a forma: esperava as quatro aprovadas, e nenhuma passou.

## Instrução dada aos juízes

> Parte 1 (item): em cima, fotos reais da peça; embaixo, um modelo 3D montado na moto. Cor, textura, brilho, adesivos e letras não contam: julgue só a forma. Pergunta por peça: o modelo tem a mesma forma da peça real? Responda SIM ou NÃO. "Uma parte sim, outra não" conta como NÃO. Diga os 2 ou 3 maiores desvios de forma, com a região.
>
> Parte 2 (pref): em cima, as fotos; depois duas versões do modelo, A e B, nas mesmas vistas. Qual tem a forma mais parecida com a peça real: A, B ou EMPATE? Diga por quê em uma frase e se a diferença é grande, média ou pequena.
