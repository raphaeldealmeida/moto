# P116: onde o motor fica na moto (medida e dependências)

Escrito em 01/01/2027, **antes de mover qualquer peça**. Só verificação: são leituras de figura, não medida da moto. Ninguém mediu o motor do dono.

Medir de novo: `~/.local/bin/blender -b --python ref/blender/medir_motor.py -- saida.json` (segundos; só lê, não muda peça).

## Como se mediu

Referencial da moto, em mm: x para a frente a partir do contato do pneu traseiro, z do chão. A câmera de cada figura é acertada **só pelas rodas** (beirada dos dois pneus e pontas dos eixos); o motor não entra no ajuste. A faixa (±, dois desvios) vem de sorteio: 1 pixel de leitura, 12 a 15 mm na profundidade suposta e 1,5 m na distância da câmera.

| Figura | Versão | O que se lê | x; z (mm) |
|---|---|---|---|
| Foto do giro 11, lado esquerdo | **UG2** | virabrequim (centro da tampa do magneto) | 752,7 ± 6; 376,8 ± 5 |
| Foto do giro 5, lado direito | **UG2** | eixo de entrada do câmbio (centro da embreagem) | 678,4 ± 7; 386,3 ± 5 |
| Foto do giro 5 | **UG2** | cilindro | 10,3 ± 1,0° para a frente |
| Motor de 2025 no quadro (52JL1045, ChapaMotoParts, foto 3), levado à giro-11 pelos parafusos da tampa do magneto | UG2 (peça de 2025) | cilindro | 9,6 ± 0,9° |
| Desenho de lado da nota de treinamento da FI USD, p. 45 do PDF | versão anterior, painel de antes do TFT | virabrequim, pelas rodas | 763,5 ± 5; 368,2 ± 4 |
| O mesmo desenho, casado com a giro-11 por 5 pontos do quadro | versão anterior | virabrequim | 748,1; 375,7 |
| Foto do dono pela esquerda, casada por 9 pontos do quadro | **UG2, a moto dele** | virabrequim | 750,5; 374,0 |
| Foto do dono pela direita, casada com a giro-5 por 5 pontos | **UG2, a moto dele** | eixo de entrada | 678,5; 389,1 |
| Carcaça do manual de serviço da FI ABS, p. 89 impressa (93 do PDF), levada à giro-11 por 11 furos (sobra de até 2,3 mm) | versão anterior | virabrequim | 751,0 ± 5; 378,3 ± 3 |
| A mesma carcaça | versão anterior | pinhão | 623,1 ± 5; 403,5 ± 4 |
| A mesma carcaça | versão anterior | balanceador | 814,3 ± 5; 365,4 ± 4 |

Outras duas leituras, mais fracas, da nota de treinamento: p. 38 (quadro transparente), pinhão uns 132 mm atrás e 26 mm acima do virabrequim; p. 39 (de cima), boca de trás do corpo de borboleta uns 174 mm atrás do meio da tampa do cabeçote (com o cilindro a 10° o desenho dá 172; com 20°, 190).

**Erro que o sorteio não mostra:** o pivô da balança, que é um ponto só, dá 551,7 pela esquerda e 563,3 pela direita. Há uns ± 6 mm de erro em x entre os dois lados. Por isso a faixa adotada é maior que a do sorteio.

## Comparação com o 3D e com a casca

| | 3D antes | medido | diferença | casca da moto inteira |
|---|---|---|---|---|
| virabrequim, x | 772,6 | 760 ± 12 | na ponta da faixa | 753 |
| virabrequim, z | 396,3 | 376 ± 10 | **20 alto** | 397 |
| cilindro | 20,05° | 10 ± 2° | **10° deitado demais** | 9° |
| eixo de entrada | 688,0; 387,8 | 678 ± 9; 387 ± 7 | na ponta da faixa | sem eixo próprio |
| pinhão | 642,6; 345,5 | 623 a 637; 402 ± 8 | **57 baixo** | sem eixo próprio |
| pivô da balança | 548,0; 380,8 | 558 ± 9; 400 ± 7 | 19 baixo | 562; 414 |

A casca tem o quadro e a carcaça uns 14 a 20 mm altos em relação às próprias rodas (o pivô dela está a 414, e as fotos dão 400). Ela é da P94 e não muda aqui.

A P101 dizia 776 e 360 mm e "uns 36 mm alto": era uma leitura errada do desenho da p. 45 (o centro da tampa do magneto foi tomado 16 pixels para o lado). Relido, são 20 mm.

![Desenho da p. 45 com o 3D por cima: antes e depois](lugar-motor-p116.jpg)

## Decisão

As figuras concordam em 12 mm e em 2°. **O conjunto do motor muda de lugar**, por uma origem só (`refTrem`, `lab/src/pecas/trem-forca.ts`):

- **virabrequim em (772; 377)**: a altura é a medida (fato novo `motor.virabrequim_altura`, 0,365 a 0,387 m). O x sai da distância da primária (85 mm, suposta) a partir do eixo de entrada, que fica onde está. Dá 772, na ponta da faixa medida (748 a 772): recuar mais exigiria recuar o eixo de entrada, e com ele o câmbio inteiro;
- **cilindro a 10°** (`motor.inclinacao_cilindro`, 0,1745 rad, faixa de 0,14 a 0,21; era 0,35, suposto).

**Fica de fora, com o motivo, o triângulo do câmbio** (pinhão, eixo de entrada, tambor, eixo de troca). O 3D tem o pinhão uns 57 mm baixo, e três figuras concordam nisso. Mas a distância entre os dois eixos do câmbio é fraca: as fotos dão 36 a 59 mm (cada eixo lido de um lado da moto), e o desenho usa 62, suposto, embutido nas engrenagens, nos garfos e no tambor. Mover só o pinhão mudaria também o ângulo da corrente (`trans.angulo_balanca`), que entra na conta de três experimentos, o que a P116 proíbe. Fica como pendência.

## Tudo o que depende do lugar, e de onde lê

Levantado de dois jeitos: pela leitura do código, e movendo o motor num rascunho e comparando a caixa de cada uma das 379 peças simples e das 148 malhas antes e depois.

**1. Seguem sozinhas** (leem `refTrem`, direto ou por `refOleo`, `refArref`, `refInjecao`, `refEletrica`, `LUGAR_MOTOR`):

| Sistema | O que segue | Lê em |
|---|---|---|
| Trem de força | virabrequim, biela, pistão, cilindro, primária (forma simples), carcaça | `trem-forca.ts` |
| Válvulas | tudo: comando, corrente, tensor, guias, válvulas, cabeçote, tampa, junta, vela | `ui/cambio-no-lugar.ts` (`LUGAR_MOTOR`), `lote01`, `lote05`, `lote17`, `lote18`, `lote22` |
| Elétrica | rotor, estator, tampa do magneto, motor de partida, redução (pelo virabrequim) | `eletrica.ts`, `elet-moto.ts` |
| Arrefecimento, forma simples | bomba, tubo em T, termostato, sensor, derivação | `arrefecimento.ts` |
| Injeção | corpo de borboleta, injetor, sensores, luva, caixa de ar | `injecao.ts` (pela boca do cabeçote) |
| Óleo, forma simples | bico do pistão, interruptor, galerias do virabrequim e do cabeçote | `lubrificacao.ts` |
| Câmaras do balanceador, parafusos do motor | `p13.*`, `p02.*` | `lote22.ts`, `lote24.ts`, `lote21.ts` |

**2. Copiam o número e ficariam para trás** (o que precisa de mão):

| O quê | Onde o número está copiado |
|---|---|
| Engrenagem primária da página do óleo (a malha) | `oleo-viva.ts`, `EIXO_MOTOR` = embreagem + (84,57; 8,5) |
| Bomba d'água, termostato, tubo em T e as três mangueiras (malhas) | `arref-viva.ts`, `QUADROS`, `T_ALTO`, `T_BAIXO`, `RA`, `RB`, `TRECHOS`; `ref/blender/arref_ug2.py`, ramo das mangueiras |
| Caminho do líquido em volta da camisa | `arref-viva.ts`, `TRECHOS.motor` (772,6; 396,3 e o seno e o cosseno de 20,05°) |
| Tanque, bomba de gasolina, boia, filtro em linha e nível: **não** andam com o motor, mas são dados a partir da borboleta | `inj-tanque.ts`, `CORPO_MOTO`, `NIVEIS`, `PIVO_NA_MOTO`, `FILTRO`, mangueiras; `ref/blender/inj_tanque.py`, `CORPO` |
| Luva, cabeçote simples e sensor da página da injeção | `ref/blender/inj_ug2.py`, `LB`, `ADM`, `ESC`, `SENSOR`; `inj-viva.ts`, `DUTO`; `ui/inj/pecas.ts`, `EIXO_VIRA` |
| Boca da admissão em relação à borboleta | `injecao.ts`, `DA_BOCA` |
| Fio do sensor de temperatura | `arrefecimento.ts`, `fioDoSensor` (dez pontos absolutos) |
| Fios do alternador, cabos da partida, chicote | `elet-moto.ts`, `FIOS_MOTO`; `eletrica.ts`, emenda e chicote; `elet-unica.ts` |
| Câmeras das páginas, com a mira em número | `ui/f5oleo.ts`, `ui/f5arref.ts`, `ui/arref/definicao.ts`, `ui/inj/definicao.ts` e as outras `definicao.ts` |
| Textos e notas dos fatos | `dados/fatos.json` (admissão, radiador, caixa do filtro) |
| Engrenagens da partida e a carcaça delas (achadas só ao mover) | `partida-viva.ts`, `EIXOS`; `ref/blender/partida_ug2.py` |
| Etiquetas do virabrequim, do pistão e das galerias (achadas só ao mover) | `ui/oleo/nomes.ts`, `ui/oleo/definicao.ts`, `ui/embreagem/nomes.ts` |
| Malhas aliviadas da moto inteira | `lab/public/pecas/moto/*.glb` (GERAR=1) |

**3. Não dependem** (ficam onde estão): eixo de entrada, embreagem e tampa dela, bomba de óleo, filtro, tela, câmbio, pinhão, corrente, coroa, balança, amortecedor, rodas, freios, radiador, tanque, bateria, regulador, escape (o cano e o silencioso têm pontos próprios: conferir a flange no cabeçote).
