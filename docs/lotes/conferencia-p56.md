# P56 · Alternador por dentro refeito no padrão da partida (25/12/2026)

Só verificação. A regra, as perguntas e o gabarito foram escritos antes (`docs/margens.md`, P56). As duas versões estão no ar, para o dono escolher:
`#F5-ELET/dentro` (atual) e `#F5-ELET/dentro-nova` (nova). A forma das peças, os GLB e as contas não mudaram.

## O que a nova tem

Palco de estúdio; linha do tempo arrastável com marcos (`lab/src/pecas/elet-viva2.ts`, função pura de `t`); passeio em seis perguntas, com o texto
longo da atual em "Saiba mais"; o alternador se fecha até a folga entre ímã e bobina; uma bobina de perto, com seta que cresce, some e inverte;
medidor de tensão com a rotação subindo; barras de alternador, consumo e bateria; dois "e se falhar?" (o regulador não limita; o alternador para
de mandar corrente), só com números da conta da E012; troca de passo contínua, agora em módulo comum (`lab/src/ui/deslize.ts`), usado também pela partida.

## Resultado

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas só pelas tiras | **passou**: 5, 5 e 5 (na atual: 4, 4 e 3; ninguém via a tensão) |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6 preferem a nova, nas duas ordens |
| 390 px sem erro e ao menos metade dos quadros/s | **passou**: 390 px, 22,7 contra 18,4; 1280 px, 13,6 contra 15 |
| Teste de colisão | **passou**, também com o alternador abrindo e fechando |

A Q1 foi a menos segura: os juízes acertaram que as partes não se encostam com 65 a 75 % de certeza, porque o nome "Folga" e a legenda da faixa
amarela foram escondidos deles. Na página os dois aparecem.
O teste de colisão ignora a tampa abaixo de 20 % de abertura, quando ela tocaria a capa dos fios; na tela ela já sumiu abaixo de 60 %.

## Mudado depois do julgamento (sem novo julgamento)

- **Passo 5**, a crítica dos seis juízes da comparação (painéis demais, diodos minúsculos): tensão grande em cima, diodos maiores, ondas menores. A barra
  da saída diz "14,4" como a linha, e "alternador solto" virou "alternador sozinho".
- **Passo 6:** a nota explica o verde-claro (a sobra).
- **Tablet:** o gráfico cobria a peça em palcos de 560 a 760 px; agora fica ao lado.

## Defeito achado na partida, que já estava no ar

Se o palco tivesse largura zero por um instante ao abrir, a conta da câmera dava infinito, o desenho ficava em branco e a animação parava com um
erro no passo do corte. Reproduzido na versão publicada antes desta mudança e corrigido em `f5partida.ts` (e, por garantia, na página nova).

## Críticas que ficaram

- Vermelho é cor de fio e também "corrente da bateria"; laranja é cobre num passo e sentido da corrente noutro.
- O passo 4 tem muitos números, setas e curvas ao mesmo tempo. No passo 1 as setas são miúdas.
- No celular, o esquema dos diodos e as ondas do passo 5 continuam pequenos, e as notas dos gráficos somem.
- No "e se" do passo 5, a saída usa a tensão em vazio da conta; com carga seria menor.
- Continuam supostos, e escritos assim na tela: os 12 ímãs, a ligação das bobinas, a corrente máxima bem na troca do ímã, como o regulador limita a
  tensão, e o consumo da ventoinha e da central.

## Como foi conferido, e limites

- Trocas de passo: fotografadas a 25, 50 e 75 % do caminho, com o relógio da página seis vezes mais lento, nas duas páginas. Na nova, nada salta.
- Testes: 719 de 719 rodando sozinhos. Numa rodada junto com três navegadores, 2 falharam; não guardei quais, e a causa provável (tempo esgotado)
  não foi confirmada. Navegação (179), assuntos (731), tema e Python (16) sem problema.
- A linha de base foi filmada antes do ajuste do passo 6 (`margens.md`) e não pegou a marcha lenta: parte da vantagem na Q5 vem disso. Na comparação
  às cegas, as duas versões foram filmadas com o ajuste.
- Quem julga são modelos de linguagem, não pessoas. Quadros por segundo medidos por software, sem placa de vídeo.

## Custo (do início ao fim dos testes, cerca de 51 minutos)

| Quem | Modelo | Turnos | Minutos | Gravado no cache | Lido do cache | Saída |
|---|---|---|---|---|---|---|
| Sessão principal | Opus 5.6 | 33 | 49 | 233.785 | 7.032.493 | 37.563 |
| Construtor | Opus 5.6 | 20 | 33 | 711.958 | 3.817.977 | 96.670 |
| Sondagem | Sonnet 5.6 | 1 | menos de 1 | 30.346 | 0 | 399 |
| 3 juízes da linha de base | 2 Opus, 1 Sonnet | 9 | menos de 1 | 120.253 | 213.302 | 7.057 |
| 3 juízes de entendimento da nova | 2 Opus, 1 Sonnet | 9 | menos de 1 | 130.048 | 197.876 | 6.831 |
| 6 juízes da comparação | 4 Opus, 2 Sonnet | 18 | menos de 1 | 322.398 | 394.374 | 10.341 |
| **Total** | | 90 | **51** | **1.548.788** | **11.656.022** | **158.861** |

O laudo, o commit e a resposta final não estão na conta.
