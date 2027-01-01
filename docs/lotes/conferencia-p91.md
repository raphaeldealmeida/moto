# P91, lotes 3 a 6: o que ainda era da moto antiga na moto inteira

Escrito em 01/01/2027. **Só verificação:** fotos e pranchas entram na montagem, nada foi medido na moto e nenhum dado publicado é previsto. Nível A. A regra está em `docs/margens.md` ("P91, lotes 3 a 6") e foi escrita antes de julgar.

Medir de novo: mapa do que é antigo, `ref/blender/mapa_antigas.py`; silhueta, `ref/casca/camera_fotos.py` com `--inicio dados/casca-ug2-cameras.json`.

## Lote 3: traseira

Três peças da prancha 45 da UG2, em `ref/blender/casca_ug2_traseira.py`: capa da corrente com para-lama (JL181205), acabamento da balança, só do lado direito (JL181253), e para-lama de trás com dois braços (DT181416). Imagens: `conferencia-p91-traseira.jpg` (foto, depois, antes) e `conferencia-p91-capa-corrente.jpg` (peça solta, na mesma ordem).

**Fotos.** As 18 do anúncio (JL181205, JL181209 e JL181253) foram baixadas por uma sessão interrompida. Aqui se conferiram de novo: as 18 somas sha256 batem com as fichas, e as formas batem com as pranchas 45 e 28. Os anúncios não mostram o código; ele vem da prancha. O para-lama de trás não tem foto da peça solta: só montado.

**Inventário.** O script da sessão interrompida citava um inventário que não existia. Foi feito agora, por um juiz sem contexto, **depois** da primeira versão do script, e não antes, como pede a regra. O script foi corrigido por ele.

| Item do inventário | Na peça? |
|---|---|
| Capa: arco com ponta em ogiva, vincos ao longo, rebaixo em flecha, recorte na frente | sim |
| Capa: dois pés com anel vazado | sim, com forma diferente da real (os seis juízes) |
| Capa: aba do lado direito com dois furos | sim; sem o ressalto em gota nem o rebaixo pequeno |
| Capa: calha com quina, lança, janela em cunha, dois parafusos, degrau embaixo | sim; a alça dos parafusos é mais redonda que a real |
| Capa: lingueta por dentro | sim, simples |
| Capa: nervuras, gravações e marcas do molde, fenda da ponte | não |
| Acabamento: contorno, dedo, recorte, aba, rebaixo, dois parafusos | sim; o canto largo do rebaixo é mais redondo que o real |
| Acabamento: verso (cubos, nervura, pino) | não: fica escondido |
| Para-lama de trás: arco, abas, braços só à direita, rebaixo do topo com parafuso | sim |
| Para-lama de trás: bolso entre os braços | só do lado direito; do esquerdo saía amassado e foi tirado |

**Juízes** (nova / antiga; ordem trocada, peça por peça):

| Juiz | Para-lama de trás | Capa da corrente | Acabamento |
|---|---|---|---|
| 1 | 3 / 2 | 3 / 2 | 4 / 2 |
| 2 | 3 / 2 | 3 / 2 (à antiga solta deu 1) | 4 / 2 |
| 3 | 3 / 2 | 3 / 2 | 4 / 2 |
| 4, depois da correção | 3 / 2 | 3 / 2 | 4 / 1 |
| 5, depois da correção | 3 / 2 | 3 / 2 | 4 / 1 |
| 6, depois da correção | 3 / 2 | 3 / 1 | 4 / 2 |
| **Média final** | **3,0: não passa** | **3,0: não passa** | **4,0: passa** |

Os seis preferiram a nova nas três peças. Na primeira rodada as letras X e Y estavam trocadas entre as pranchas de um mesmo juiz; os três perceberam e avisaram, e as notas acima já estão na versão certa. A correção permitida foi usada e não subiu as duas notas. Elas ficam publicadas assim, com o motivo na ficha.

**Silhueta da peça solta** (IoU). Em negrito, as fotos guardadas, que não serviram para modelar:

| Peça | Fotos |
|---|---|
| Capa da corrente, 00531714 | **-3: 0,839; -4: 0,839; -7: 0,840**; -2: 0,848; -5: 0,786. Antiga nas guardadas: 0,80, 0,66 e 0,77 |
| Acabamento, 00515555 | **-1: 0,951; -2: 0,957; -3: 0,935; -4: 0,942; -5: 0,884** |
| Para-lama de trás | sem foto solta |

**Silhueta nas 14 fotos do giro:** média de 0,9168 para 0,9184. Nas quatro guardadas, de 0,9269 para 0,9267. A regra pede que esta não caia: **não passa, por 0,0002**, e quem puxa é a giro-10 (−0,0042). As outras três sobem.

**Encontros.** Nada cruza roda, pneu, disco, coroa ou corrente. Menores folgas: capa e corrente, 0,6 mm; capa e pneu, 0,9 mm; para-lama de trás e pneu, 2,6 mm; capa e aro, 11,6 mm. A versão que os juízes viram tinha um defeito: o pé da frente da capa, do lado da corrente, entrava no pneu (82 faces). Foi levado de 6 a 21 mm à frente **depois** da rodada e das silhuetas, sem novo julgamento.

**Suposto:** espessuras, fundo dos relevos, largura no nariz e tudo o que fica por dentro.

## Lote 4: meio

A chapa preta em losango com o parafuso, logo abaixo do tanque, dos dois lados (`ref/blender/casca_ug2_meio.py`). É a cauda preta da tampa lateral do tanque (fichas u54.2b e u54.3b), e não uma peça separada. Imagem: `conferencia-p91-meio.jpg` (foto, depois, antes).

**Saíram sem substituto** a caixa sob o tanque e os dois tubos atrás do radiador: não aparecem em nenhuma foto do giro nem em prancha da UG2.

**Inventário**, por um agente sem contexto e, de novo, depois do script. Na peça: o losango, a borda de cima com a quebra, o parafuso pequeno num rebaixo redondo e o vinco que separa a faixa de baixo. Fora dela: o logotipo, de propósito; o furo e os suportes do verso, escondidos. O canto com textura à frente já existia na casca.

**Juízes** (nova / antiga, ordem trocada): 4 / 2, 4 / 2 e 4 / 2. **Média 4,0: passa**, na primeira rodada. Os três apontam o mesmo que falta: um vão entre a borda de cima e o tanque, maior que a fresta fina da foto; a ponta de trás termina cortada, antes do banco; a faixa de baixo é mais estreita que a real.

**Silhueta:** a chapa não tem foto solta que a mostre inteira, e no giro fica dentro da silhueta. Nas 14 fotos, a média vai de 0,9184 para 0,9182; nas quatro guardadas, de 0,9267 para 0,9268. Passa. A câmera é reajustada a cada medida, e uma foto sozinha varia até 0,004 sem que a silhueta mude.

**Encontros:** longe de roda e pneu.

**Suposto:** a profundidade (y) da chapa. O parafuso saiu do cruzamento de três fotos (erro de 0,5 pixel ou menos).

## Lote 5: pés

Suportes das pedaleiras do piloto (JL113060 à direita, JL113057 à esquerda) e do garupa (JL113015 e JL113013), as quatro pedaleiras, o pedal de câmbio com haste e alavanca (52JL2034) e o cilindro mestre do freio de trás visto por fora. Pranchas 27 e 9 da UG2; script `ref/blender/casca_ug2_pes.py`. Imagens, na ordem foto, depois, antes: `conferencia-p91-pes.jpg` (na moto) e `conferencia-p91-pes-soltas.jpg` (peças soltas).

**Fotos.** 40 novas da ChapaMotoParts, nas fichas u27.1, .2, .7, .8, .15, .16 e u9.7, com endereço, vendedor, data e sha256. Uma diferença: o anúncio do suporte direito (JL113060 na prancha) traz uma peça com JL113002 gravado na fundição.

**Cotas.** Os furos, pivôs e juntas saíram do cruzamento das fotos do giro com as câmeras da P122 (até 0,7 pixel nas três juntas do câmbio).

**Inventário**, por um juiz sem contexto e, neste lote, **antes** do script:

| Peça | Está na peça | Ficou de fora |
|---|---|---|
| Suportes do piloto | dois olhais, braço, bolso fechado, garfo, placa de calcanhar com janela, tubo com orelha furada à direita, pivô do câmbio à esquerda | nervuras do verso, três pinos atrás da placa direita |
| Suporte do garupa | o A com a travessa, braços com aresta, filete, protetor vazado | presilha metálica, verso. O lado esquerdo é espelho do direito: não há foto dele |
| Pedaleiras | garfo, corpo afilado, desenho da borracha, fenda na do garupa | mola e trava |
| Câmbio | pedal, borracha com anéis, duas juntas, haste recartilhada, alavanca em S, braçadeira com fenda | estrias por dentro da braçadeira |
| Cilindro mestre | corpo, fole, duas orelhas com parafuso, conexão e mangueira | corpo fundido de verdade: não há foto dele solto |

**Juízes** (nova / antiga; ordem trocada). Os seis preferiram a nova nas cinco peças:

| Juiz | Suportes do piloto | Suporte do garupa | Pedaleiras | Câmbio | Cilindro mestre |
|---|---|---|---|---|---|
| 1 | 3 / 1 | 3 / 2 | 4 / 1 | 3 / 1 | 2 / 1 |
| 2 | 3 / 2 | 3 / 2 | 4 / 1 | 4 / 1 | 2 / 1 |
| 3 | 3 / 1 | 3 / 2 | 4 / 1 | 3 / 1 | 3 / 1 |
| 4, depois da correção | 4 / 1 | 3 / 2 | 4 / 1 | 4 / 1 | 3 / 1 |
| 5, depois da correção | 4 / 1 | 3 / 2 | 4 / 1 | 4 / 1 | 3 / 1 |
| 6, depois da correção | 3 / 1 | 3 / 2 | 4 / 1 | 4 / 1 | 3 / 1 |
| **Média final** | **3,67: passa** | **3,0: não passa** | **4,0: passa** | **4,0: passa** | **3,0: não passa** |

As pedaleiras já tinham passado na primeira rodada e não mudaram. Duas ressalvas: as peças antigas soltas foram recortadas da malha e vêm com restos, o que pode ter baixado a nota delas; e os juízes avisam que a do cilindro mestre é a menos segura, porque a foto é escura ali.

O que falta nas duas que não passam: no garupa, as orelhas do garfo são maiores e mais separadas (a nossa parece um carretel), e o protetor é mais fino. No cilindro mestre, o corpo fundido com a flange e a conexão em cotovelo.

**Silhueta da peça solta** (IoU). Em negrito, as guardadas:

| Peça | Fotos |
|---|---|
| Suporte direito | **00515303: 0,858; 0,796; 0,832; 0,852; 0,798**. De modelar, 00531640: 0,847; 0,780; 0,866 |
| Suporte esquerdo | **00515304: 0,867; 0,858; 0,744; 0,856; 0,863**. De modelar, 00531639: 0,837; 0,872; 0,857 |
| Suporte do garupa | **00515305, -4 a -6: 0,724; 0,726; 0,757**. De modelar, -1 a -3: 0,756; 0,659; 0,696 |
| Pedaleira do piloto | **00515296: 0,947; 0,946; 0,919; 0,934** |
| Pedaleira do garupa | sem foto guardada. De modelar, 00515310: 0,907; 0,923 |
| Pedal de câmbio | **00515309, -1 e -3: 0,805; 0,865**; a -2 deu 0,73, com câmera incerta; a -4 é um detalhe e não serve |
| Haste e alavanca | **00515300: 0,53; 0,56; 0,717; 0,750**. Nas duas primeiras a câmera não casou: as juntas giram livres, e no anúncio estão em outro ângulo |

As correções dos suportes não subiram a silhueta: a direita guardada tinha 0,824 de média e ficou com 0,827; a do garupa, 0,730 e 0,735. O ganho foi no relevo, que a silhueta não vê.

**Silhueta nas 14 fotos do giro:** de 0,9182 para 0,9186; nas quatro guardadas, de 0,9268 para 0,9281. Passa.

**Encontros.** Nada cruza roda, pneu, disco ou corrente. Menores folgas: corrente, 52,9 mm; pneu, 96,2; aro, 124,4; disco, 181,1.

**Suposto:** espessuras, fundo dos bolsos, face de dentro e o cilindro mestre quase todo.

## Lote 6: miúdos

Cada pedaço antigo que sobrava foi procurado nas fotos do giro. Imagem: `conferencia-p91-miudos.jpg` (foto, depois, antes).

| Pedaço antigo | Na foto | O que se fez |
|---|---|---|
| Disco na base da viga do quadro, dos dois lados | aparece: ponta redonda de eixo ao lado do parafuso (giro-05 e 11) | refeito em `casca_ug2_mecanica.py` |
| Peça sob a rabeta | aparece outra coisa no lugar: a cunha preta entre a rabeta e a tampa lateral, com a fechadura do banco à esquerda (giro-05, 11, 12 e 14) | refeita em `casca_ug2_traseira.py`, `fundo_rabeta` |
| Dois parafusos de trás da quilha | os novos já existiam; os antigos estavam repetidos ao lado deles | saem |
| Parafusos de baixo da frente da quilha | não | saem |
| Duas peças na frente do motor | não | saem |
| Peça dentro da balança | não | sai |

A peça sob a rabeta quase saiu sem substituto. A silhueta mostrou que ela cobria um lugar em que a foto tem moto, e por isso foi refeita.

**Mapa:** `mapa_antigas.py` imprime "ANTIGOS 0" (eram 168 pedaços no começo da P91). O script já não abre o arquivo da artista. O crédito continua, porque a casca partiu dele.

**Silhueta nas 14 fotos do giro**, contra o lote 5:

| Como se mede | 14 fotos | Quatro guardadas | Passa? |
|---|---|---|---|
| Rotina de sempre, a da regra: a câmera é reajustada | 0,9186 para 0,9177 | 0,9281 para 0,9264 | **não**, nas guardadas |
| A mesma câmera para as duas cascas | 0,9186 para 0,9188 | 0,9281 para 0,9283 | sim |

A diferença é do reajuste, que parou num ponto pior: a própria casca nova dá mais com a câmera anterior do que com a que o ajuste achou (a giro-11 sozinha caiu 0,015 no reajuste). Fica escrito que, pela regra ao pé da letra, não passa.

**Da P91 inteira** (lotes 3 a 6), com a rotina: 14 fotos, de 0,9168 para 0,9177; guardadas, de 0,9269 para 0,9264 (**não passa, por 0,0005**). Com as câmeras do começo, paradas: de 0,9168 para 0,9180 e de 0,9269 para 0,9276.

**Encontros:** nada novo perto de roda, pneu, disco ou corrente; a cunha fica a 141 mm do pneu. Arquivo: 4,41 MB.

**Não teve juízes:** a regra não pede neste lote.

**Suposto:** a cunha por dentro e acima da borda da rabeta; o lado direito com a mesma largura do esquerdo.
