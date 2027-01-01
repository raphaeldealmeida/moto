# P81: malha → ficha, por arquivo

O catálogo mostra as malhas que as páginas dos sistemas já tinham. A ligação está em `ref/catalogo/lote27_malhas.py`; quem monta é `lab/src/ui/pecas-soltas.ts`. Nenhuma forma foi modelada nem medida aqui: o que era suposto continua suposto.

São 294 fichas com modelo detalhado: 270 na tabela desta pendência (depois das correções da P83 e da P84), 21 da P80 e 3 de antes (`p36.6`, `u17.5`, `u17.9`). Das 270, 55 usam o modelo simples de outra ficha, porque são a mesma peça. As que não tinham modelo simples ganharam um em L1, do tamanho da malha (`dados/simples-da-malha.json`).

## Por que uma malha fica sem ficha

- **Contexto:** `carcaca_bomba`, `trecho_cabecote`, `bico_derivacao`, paredes e rolamentos do câmbio, `ponta_virabrequim`, `carcaca`, `tanque`, alojamentos e `face_motor` do óleo, trecho do quadro, `cilindro` de `valv-motor` (a ficha `motor.cilindro` é de contexto).
- **Líquidos e tinta:** `agua_*`, `oleo_*`, `gas_*`, `fluido_reserva`, `marca_*`.
- **Forma só de situar:** `elet-cargas.glb` inteiro e quase todo o `inj-motor.glb`. Mostrar o farol de 80 mm ou a central de 60 mm como a peça enganaria.
- **Repetida em outro arquivo:** rotor, ímãs, arruela e parafuso de `partida-rotor.glb` (as fichas usam o alternador); `parafuso_cima` (a ficha `p28.2` mostra o de baixo).
- **Mesmo parafuso, já mostrado:** `parafuso_tampa_e` e `parafuso_tampa_d` são o KAEQ0620 da ficha `p13.14`.
- **Sem ficha própria:** sedes e guias de válvula (vêm no cabeçote), `engrenagem_embreagem` do óleo (faz parte da cesta), `capa_cabo` (só um pedaço do cabo).

- **Mesma peça, já mostrada:** `abracadeira_mangueira_quente_2` é a outra `p15.7`.

## Conferência dos códigos nas pranchas (P83, 31/12/2026)

Olhadas uma a uma as pranchas 4, 6, 7, 8, 9, 14, 18, 19, 21, 26, 32, 33 e 35 do catálogo da UG2 e 5, 9, 10, 15, 19, 23, 34, 35 e 37 da carburada. A prancha diz qual número aponta para qual desenho; não diz medida.

- **Confirmadas:** `p28.7`, `u7.11` (eixo nu), `u9.11`, `u18.7`, `p19.4`, `p34.14` / `u32.14`, `u6.12` (três chavetas meia-lua), `p23.4` (roda com cubo, junto do motor) e `p23.5` (roda com pinhão). Que a `p23.4` seja o "limitador de torque" do manual continua inferência: o catálogo não usa esse nome.
- **Corrigidas:** `p15.7` (são as pontas do radiador, uma da mangueira quente e uma da fria; antes mostrava as duas da quente, agora mostra a da fria e avisa da outra); `u18.3` (é a mangueira inteira, não só o adaptador); `u9.1` e `u9.7` (estavam trocadas: a 1 é só a alavanca, a 7 é o mecanismo); `p10.1` (sem a borracha, que tem número próprio); `p23.9` (só o corpo, sem as travas); `p35.7` (ganhou as coifas); `arref.mangueira_reservatorio` (é o item 24, JL601227, não o 25); códigos dos kits menores das pinças (`YJL04004`, `JL131831`, `YJL04006`, `36DH4177`, `36DH4176`), que estavam nas fichas dos pistões e são só vedação.
- **Ganharam 3D:** `u14.8`, `u14.12`, `p15.8`, `p15.11`, `p15.25`, `u14.34`, `p19.2`, `u18.4`, `u18.12` e `p05.13` (a tampa do tensor). A `luva_tambor` entrou no conjunto do tambor (`p09.1`).
- **Sem como confirmar:** `p37.17` e `u35.17` (kit maior do mestre traseiro): as duas tabelas dizem N.I., não ilustrado. O conteúdo segue por comparação com o kit do mestre dianteiro.
- **Dúvidas do próprio catálogo:** a prancha 15 da carburada pede duas abraçadeiras `p15.8` e só mostra uma, e aponta a `p15.11` em dois lugares pedindo uma; a prancha 33 da UG2 desenha um kit maior (7) que a tabela não lista; `p35.5` repete o código da braçadeira do mestre; `p19.2` é "do duto" na tabela e aparece na luva, do lado do motor, no desenho.

## O resto das fichas com 3D (P84, 31/12/2026)

Olhadas as pranchas 1, 2, 3, 5, 10, 11, 12, 13, 16, 17, 20, 22, 31, 34, 36, 41, 49 e 50 da UG2, e 1, 3, 4, 6, 7, 8, 11, 12, 13, 14, 16, 17, 24, 28, 32, 33, 36, 38, 42, 54, 56 e 56A da carburada. Com a P83, toda ficha com 3D que tem número em prancha foi comparada com o desenho. Nenhuma forma mudou. Correções em `ref/catalogo/lote29_codigos.py`.

- **Perderam o 3D, porque mostravam outra peça:** `p37.16`, `u35.16` e `p10.6` (contrapinos; aparecia a trava do pino das pastilhas), `p37.19` (presilha em C; aparecia uma cinta), `u4.3` (placa curta; aparecia a guia comprida), `u3.7` e `u3.8` (placa e parafusos da UG2; apareciam os da carburada) e `p36.21` (espaçador curto do lado do disco; aparecia o do lado da coroa).
- **Trocaram de malha:** `u35.14` (é o pino do garfo do mestre, não o das pastilhas), `p36.20` (o espaçador do lado do disco), `p08.21` e `p08.19` (arruelas do eixo de saída), `u4.1` (a moldura do item 1 inclui os dois rolamentos), `p04.10` (o kit inclui o retentor), `freio.t.pedal`, `freio.t.reservatorio`, `roda.t.eixo`, `eletrica.estator` / `u22.2` e `injecao.bomba` (sem as peças que têm número próprio), `injecao.corpo_borboleta` (com o parafuso do injetor).
- **Trocaram de código:** `cambio.eixo_entrada` e `cambio.eixo_saida` mostram o conjunto e tinham o código do eixo nu; agora têm JG551028 e JG551026, e o eixo nu virou `p08.2` (JG551027) e `p08.13` (JG551025), no lugar de `p08.1` e `p08.12`. O 30191038 saiu do pino das pastilhas (`freio.t.pino`) e virou a ficha `p37.14`. O sangrador dianteiro ganhou o código da UG2, DE151046.
- **Ganharam 3D:** `p37.14`, `p36.15`, `p08.15`, `u7.13`, `u7.5`, `u7.22`, `u12.14`, `u41.7` e `u41.8`.
- **Código de conjunto ou kit:** a ficha avisa quando o código compra mais (ou menos) do que ela mostra: pistão do motor, virabrequim, primária, pinças, pastilhas, bomba d'água, alívio e engrenagem da bomba de óleo, corpo de borboleta e roda traseira.
- **Sem malha da peça certa:** as oito que perderam o 3D ganharam o desenho certo na P85 (`conferencia-p85.md`).
- **Sem número em prancha, então sem como conferir:** `injecao.tela_bomba`, `injecao.borboleta`, `freio.d.suporte`, `freio.d.pino`, `freio.d.travas` e `freio.t.pino`.
- **Cintas sem ficha:** `bracadeira_mestre` e `bracadeira_reserva` apertam a mangueira do reservatório; nenhum item das pranchas foi identificado como elas.

<!-- lista gerada por lab/test/fichas-malhas.test.ts (GERAR=1); o que está acima desta linha é escrito à mão -->

## aba-painel.glb

| Malha | Fichas |
|---|---|
| corpo | u43.6 |
| perna_e | u43.6 |
| perna_d | u43.6 |

Sem ficha: nenhuma.

## abs-unidade.glb

| Malha | Fichas |
|---|---|
| luva_1 | p15.4 |
| luva_2 | p15.4 |
| coxins | p15.3 |
| arruela_1a | u37.5 |
| arruela_1b | u37.5 |
| arruela_2a | u37.5 |
| arruela_2b | u37.5 |
| arruela_3a | u37.5 |
| arruela_3b | u37.5 |
| arruela_4a | u37.5 |
| arruela_4b | u37.5 |
| arruela_lisa | u37.11 |
| guia | u37.6 |
| banjo_1 | u37.4 |
| banjo_2 | u37.4 |
| banjo_3 | u37.4 |
| banjo_4 | u37.4 |
| parafusos_suporte | u37.12 |
| suporte | u37.13 |
| almofada | u37.13 |
| bloco | abs.unidade |
| tampoes | abs.unidade |
| caixa | abs.unidade |
| tampa | abs.unidade |
| pinos | abs.unidade |

Sem ficha: olhal_1, olhal_2, olhal_3, olhal_4, parafuso_unidade_1, parafuso_unidade_2.

## arref-bomba.glb

| Malha | Fichas |
|---|---|
| rotor | arref.bomba, u12.11 |
| pas_rotor | arref.bomba, u12.11 |
| eixo_bomba | arref.bomba |
| porca | arref.bomba, p13.6 |
| tampa_bomba | arref.bomba, p13.12, u12.12 |
| parafuso_dreno | p13.17 |
| parafuso_bomba_1 | p13.14, u12.14 |
| parafuso_bomba_2 | p13.14, u12.14 |
| parafuso_bomba_3 | p13.14, u12.14 |
| parafuso_bomba_4 | p13.14, u12.14 |
| parafuso_bomba_5 | p13.14, u12.14 |

Sem ficha: carcaca_bomba.

## arref-mangueiras.glb

| Malha | Fichas |
|---|---|
| abracadeira_mangueira_fria_2 | u14.12, p15.8 |
| abracadeira_mangueira_derivacao_2 | u14.12 |
| abracadeira_mangueira_fria_1 | p15.7 |
| abracadeira_mangueira_quente_1 | u14.8 |
| abracadeira_mangueira_derivacao_1 | p15.11 |
| mangueira_derivacao | arref.mangueira_derivacao, u14.11 |
| mangueira_fria | arref.mangueira_radiador_t |
| mangueira_quente | arref.mangueira_termostato_radiador |
| parafuso_t_1 | p15.14 |
| parafuso_t_2 | p15.14 |
| tubo_t | arref.tubo_t |

Sem ficha: abracadeira_mangueira_quente_2.

## arref-radiador.glb

| Malha | Fichas |
|---|---|
| mangueira_respiro | p15.25, u14.34 |
| mangueira_ladrao | arref.mangueira_reservatorio, u14.33 |
| tubos | p15.32, arref.radiador |
| aletas | p15.32, arref.radiador |
| parafuso_reservatorio_1 | p15.23 |
| parafuso_reservatorio_2 | p15.23 |
| chapa_e | arref.radiador |
| chapa_d | arref.radiador |
| tanque_e | arref.radiador |
| tanque_d | arref.radiador |
| travessa_cima | arref.radiador |
| travessa_baixo | arref.radiador |
| cinta_e | arref.radiador |
| bico_entrada | arref.radiador |
| bico_saida | arref.radiador |
| reservatorio | arref.reservatorio |
| tampa_reservatorio | arref.reservatorio, p15.18 |
| tampa_pressao | arref.tampa |
| moldura | arref.ventoinha |
| pas | arref.ventoinha |
| motor_ventoinha | arref.ventoinha |

Sem ficha: agua_tubos, agua_tanque_e, agua_tanque_d.

## arref-termostato.glb

| Malha | Fichas |
|---|---|
| tampa_termostato | arref.tampa_termostato |
| corpo_termostato | arref.termostato, u2.11 |
| valvula | arref.termostato, u2.11 |
| mola | arref.termostato, u2.11 |
| mola_ponta | arref.termostato, u2.11 |
| vedacao_termostato | arref.termostato, p03.12a, u2.11 |

Sem ficha: parafuso_tampa_e, parafuso_tampa_d, trecho_cabecote, bico_derivacao.

## cambio-entrada.glb

| Malha | Fichas |
|---|---|
| trava_e6 | p08.7, cambio.eixo_entrada |
| trava_e5 | p08.7, cambio.eixo_entrada |
| arr_e6 | p08.6, u7.5, cambio.eixo_entrada |
| arr_e5 | p08.6, u7.5, cambio.eixo_entrada |
| arruela_e1 | p08.3, cambio.eixo_entrada |
| arruela_e2 | p08.11, cambio.eixo_entrada |
| bucha_e6 | p08.4, cambio.eixo_entrada |
| eixo_entrada | p08.2, cambio.eixo_entrada |
| e6 | cambio.eixo_entrada, p08.5 |
| garras_e6 | cambio.eixo_entrada, p08.5 |
| e34 | cambio.eixo_entrada, p08.8 |
| garras_e4 | cambio.eixo_entrada, p08.8 |
| garras_e3 | cambio.eixo_entrada, p08.8 |
| e5 | cambio.eixo_entrada, p08.9 |
| e2 | cambio.eixo_entrada, p08.10 |

Sem ficha: nenhuma.

## cambio-saida.glb

| Malha | Fichas |
|---|---|
| trava_s2b | p08.14, cambio.eixo_saida |
| trava_s4 | p08.17, cambio.eixo_saida |
| trava_s3 | p08.17, cambio.eixo_saida |
| anel_o | p08.27 |
| arruela_s2 | p08.15, u7.13, cambio.eixo_saida |
| arr_s4 | p08.19, cambio.eixo_saida |
| arr_s3b | p08.19, cambio.eixo_saida |
| arruela_s1 | u7.22, p08.26, cambio.eixo_saida |
| arr_s3 | p08.21, cambio.eixo_saida |
| bucha_s1 | p08.24, cambio.eixo_saida |
| colar | p08.28 |
| eixo_saida | u7.11, p08.13, cambio.eixo_saida |
| s1 | cambio.eixo_saida, p08.25 |
| s6 | cambio.eixo_saida, p08.23, u7.19 |
| garras_s6d | cambio.eixo_saida, p08.23, u7.19 |
| garras_s6e | cambio.eixo_saida, p08.23, u7.19 |
| s4 | cambio.eixo_saida, p08.22 |
| s3 | cambio.eixo_saida, p08.20, u7.16 |
| s5 | cambio.eixo_saida, p08.18, u7.15 |
| garras_s5d | cambio.eixo_saida, p08.18, u7.15 |
| garras_s5e | cambio.eixo_saida, p08.18, u7.15 |
| trava_s2 | cambio.eixo_saida |
| bucha_s2 | cambio.eixo_saida |
| s2 | cambio.eixo_saida, p08.16, u7.14 |
| parafusos_pinhao | p08.31 |
| pinhao | trans.pinhao |
| placa_pinhao | p08.30, u7.26 |

Sem ficha: nenhuma.

## cambio-seletor.glb

| Malha | Fichas |
|---|---|
| varao_entrada | p09.9 |
| varao_saida | p09.10 |
| garfo_5 | u8.8, p09.8 |
| garfo_6 | u8.8, p09.8 |
| garfo_34 | p09.7 |
| estrela | p09.5 |
| mola_varao_1 | p09.11 |
| mola_varao_2 | p09.11 |
| parafuso_estrela | p09.6 |
| tambor | p09.1 |
| luva_tambor | p09.1 |

Sem ficha: nenhuma.

## cambio-troca.glb

| Malha | Fichas |
|---|---|
| mola_trinco | p11.19 |
| pino_trinco | p11.15 |
| braco_trinco | p11.17 |
| rolete | p11.17 |
| pedal | u9.1, p10.1, u9.7 |
| eixo_troca | u9.11, p10.10 |
| chapa_troca | u9.11, p10.10 |
| garra | u9.11, p10.10 |
| pino_retorno | u9.11, p10.10 |
| mola_garra | u9.11, p10.10, p10.11 |
| mola_retorno | u9.11, p10.10, p10.12, u9.14 |
| perna_1 | u9.11, p10.10, p10.12, u9.14 |
| perna_2 | u9.11, p10.10, p10.12, u9.14 |
| borracha_pedal | p10.3, u9.7 |
| braco_externo | p10.2, u9.2, u9.7 |
| tirante | p10.4, u9.7, u9.3 |
| pino_pedal | p10.14 |

Sem ficha: parede_direita, parede_esquerda, rolamentos.

## capa-tanque.glb

| Malha | Fichas |
|---|---|
| capa | u54.1, u54.1c, u54.1b, u54.1d |
| capa_dentro | u54.1, u54.1c, u54.1b, u54.1d |
| faixa | u54.1, u54.1c, u54.1b, u54.1d |
| traseira_preta | u54.1, u54.1c, u54.1b, u54.1d |
| presilhas | u54.1, u54.1c, u54.1b, u54.1d |

Sem ficha: nenhuma.

## defletor-lh.glb

| Malha | Fichas |
|---|---|
| defletor | u55.8 |

Sem ficha: nenhuma.

## defletor-rh.glb

| Malha | Fichas |
|---|---|
| defletor | u55.13 |

Sem ficha: nenhuma.

## direcao-caixa.glb

| Malha | Fichas |
|---|---|

Sem ficha: caixa.

## direcao-conjunto.glb

| Malha | Fichas |
|---|---|
| coluna | direcao.coluna, u39.16 |
| rosca_coluna | direcao.coluna, u39.16 |
| mesa_inferior | direcao.mesa_inferior, u39.16 |
| mesa_inferior_usinada | direcao.mesa_inferior, u39.16 |
| retentor | direcao.mesa_inferior, u39.16 |
| mesa_superior | direcao.mesa_superior, u55.3 |
| mesa_superior_usinada | direcao.mesa_superior, u55.3 |
| allen_1_e | u39.17 |
| allen_1_d | u39.17 |
| allen_2_e | u39.17 |
| allen_2_d | u39.17 |
| parafuso | p40a.26 |
| pista_mesa | direcao.rolamentos, u25.4 |
| gaiola_baixo | direcao.rolamentos, u25.18 |
| esferas_baixo | direcao.rolamentos, u25.18 |
| pista_quadro_baixo | direcao.rolamentos, u25.4 |
| pista_porca | direcao.rolamentos, u25.4 |
| gaiola_cima | direcao.rolamentos, u25.17 |
| esferas_cima | direcao.rolamentos, u25.17 |
| pista_quadro_cima | direcao.rolamentos, u25.4 |
| capa | u25.8 |
| porca | p27.11 |
| rosca_porca | p27.11 |

Sem ficha: nenhuma.

## direcao-guidao.glb

| Malha | Fichas |
|---|---|
| suporte_e | direcao.guidao |
| suporte_d | direcao.guidao |
| barra_e | direcao.guidao |
| barra_d | direcao.guidao |
| manopla_e | direcao.guidao |
| manopla_d | direcao.guidao |
| peso_e | direcao.guidao |
| peso_d | direcao.guidao |

Sem ficha: nenhuma.

## elet-alternador.glb

| Malha | Fichas |
|---|---|
| arruela_rotor | p23.13, u21.8 |
| nucleo_estator | u22.2, eletrica.estator |
| bobina | u22.2, eletrica.estator |
| capa_estator | u22.2, eletrica.estator |
| pontas_estator | u22.2, eletrica.estator |
| terminais_estator | u22.2, eletrica.estator |
| amarra_estator | u22.2, eletrica.estator |
| sensor | u22.2, eletrica.estator |
| cabo_sensor | u22.2, eletrica.estator |
| parafuso_estator | p23.17 |
| parafuso_rotor | u21.9 |
| parafuso_sensor_1 | p23.18 |
| parafuso_sensor_2 | p23.18 |
| copo_rotor | u22.1, eletrica.rotor |
| ima | u22.1, eletrica.rotor |
| tampa_magneto | eletrica.tampa_magneto, u16.1 |
| chaveta | u6.12 |

Sem ficha: ponta_virabrequim, carcaca.

## elet-caixas.glb

| Malha | Fichas |
|---|---|
| caixa_bateria_12v | eletrica.bateria, u50.6 |
| tampa_bateria | eletrica.bateria, u50.6 |
| borne_mais | eletrica.bateria, u50.6 |
| borne_menos | eletrica.bateria, u50.6 |
| regulador | eletrica.regulador |
| chicote_regulador | eletrica.regulador |
| corpo_rele | eletrica.rele_partida |
| lata_rele | eletrica.rele_partida |
| borne_rele_1 | eletrica.rele_partida |
| porca_rele_1 | eletrica.rele_partida |
| borne_rele_2 | eletrica.rele_partida |
| porca_rele_2 | eletrica.rele_partida |
| porta_fusivel | eletrica.rele_partida |
| fusivel | eletrica.rele_partida |
| filamento_fusivel | eletrica.rele_partida |
| lamina_fusivel_1 | eletrica.rele_partida |
| lamina_fusivel_2 | eletrica.rele_partida |
| chicote_rele | eletrica.rele_partida |
| conector_rele | eletrica.rele_partida |

Sem ficha: nenhuma.

## elet-cargas.glb

| Malha | Fichas |
|---|---|

Sem ficha: farol_corpo, farol_lente, farol_lampada, ventoinha_aro, ventoinha_helice, central, quadro, quadro_cargas, parafuso_terra_3, parafuso_terra_4, parafuso_terra_5, parafuso_terra_1, parafuso_terra_2.

## emb-pecas.glb

| Malha | Fichas |
|---|---|
| assento | u17.15 |
| aco | u17.7 |
| alma | u17.6 |
| faixa | u17.6 |
| alma_estreita | u17.6 |
| faixa_estreita | u17.6 |
| anel | u17.16 |
| mola | u17.10 |
| parafuso | u17.11 |
| placa | u17.8 |

Sem ficha: nenhuma.

## freio-d-disco.glb

| Malha | Fichas |
|---|---|
| pista | freio.d.disco |
| aranha | freio.d.disco |
| fonica_d | abs.fonica_d |
| sensor_d | abs.sensor_d |
| parafuso_sensor_d | abs.sensor_d |
| parafuso_disco_d_0 | p33.6 |
| parafuso_disco_d_1 | p33.6 |
| parafuso_disco_d_2 | p33.6 |
| parafuso_disco_d_3 | p33.6 |
| parafuso_disco_d_4 | p33.6 |

Sem ficha: nenhuma.

## freio-d-mestre.glb

| Malha | Fichas |
|---|---|
| bracadeira | p34.15, freio.d.cilindro_mestre, u32.15 |
| corpo_mestre | freio.d.cilindro_mestre |
| tampa | freio.d.cilindro_mestre, p34.6 |
| pistao_mestre | freio.d.cilindro_mestre, p34.14, u32.14 |
| labio_0 | freio.d.cilindro_mestre, p34.14, u32.14 |
| labio_1 | freio.d.cilindro_mestre, p34.14, u32.14 |
| mola_mestre | freio.d.cilindro_mestre, p34.14, u32.14 |
| parafuso_bracadeira_0 | freio.d.cilindro_mestre, p34.13, u32.13 |
| parafuso_bracadeira_1 | freio.d.cilindro_mestre, p34.13, u32.13 |
| saida_mangueira | freio.d.cilindro_mestre |
| manete | freio.d.manete |
| pivo | p34.2 |

Sem ficha: nenhuma.

## freio-d-pinca.glb

| Malha | Fichas |
|---|---|
| capa_0 | p35.4, p35.7 |
| capa_1 | p35.4, p35.7 |
| metade_pistoes | freio.d.pinca |
| metade_roda | freio.d.pinca |
| parafuso_metades_0 | freio.d.pinca |
| parafuso_metades_1 | freio.d.pinca |
| vedador_0 | p35.7 |
| vedador_1 | p35.7 |
| guarda_po_0 | p35.7 |
| guarda_po_1 | p35.7 |
| mola | freio.d.mola |
| banjo | freio.d.banjo |
| sangrador | freio.d.sangrador |
| pastilha_fixa_placa | freio.d.pastilha_fixa |
| pastilha_fixa_atrito | freio.d.pastilha_fixa |
| pastilha_pistao_placa | freio.d.pastilha_pistao |
| pastilha_pistao_atrito | freio.d.pastilha_pistao |
| pino | freio.d.pino |
| pistao_0 | freio.d.pistoes |
| pistao_1 | freio.d.pistoes |
| suporte | freio.d.suporte |
| guia_0 | freio.d.suporte |
| guia_1 | freio.d.suporte |
| arruela_0 | freio.d.suporte |
| arruela_1 | freio.d.suporte |
| trava | freio.d.travas |

Sem ficha: nenhuma.

## freio-t-avulsas.glb

| Malha | Fichas |
|---|---|
| contrapino_novo | p37.16, u35.16, p10.6 |
| presilha | p37.19 |

Sem ficha: nenhuma.

## freio-t-disco.glb

| Malha | Fichas |
|---|---|
| disco | freio.t.disco |
| miolo_disco | freio.t.disco |
| fonica_t | abs.fonica_t |
| parafuso_disco_0 | u34.19, p36.17 |
| parafuso_disco_1 | u34.19, p36.17 |
| parafuso_disco_2 | u34.19, p36.17 |
| parafuso_disco_3 | u34.19, p36.17 |
| parafuso_disco_4 | u34.19, p36.17 |
| parafuso_disco_5 | u34.19, p36.17 |
| parafuso_fonica_0 | u34.21 |
| parafuso_fonica_1 | u34.21 |
| parafuso_fonica_2 | u34.21 |

Sem ficha: nenhuma.

## freio-t-mestre.glb

| Malha | Fichas |
|---|---|
| corpo_mestre | freio.t.cilindro_mestre |
| cotovelo | freio.t.cilindro_mestre |
| bracadeira_mestre | freio.t.cilindro_mestre |
| banjo_mestre | freio.t.cilindro_mestre |
| pistao_mestre | freio.t.cilindro_mestre, p37.17, u35.17 |
| labio_0 | freio.t.cilindro_mestre, p37.17, u35.17 |
| labio_1 | freio.t.cilindro_mestre, p37.17, u35.17 |
| mola_mestre | freio.t.cilindro_mestre, p37.17, u35.17 |
| haste | freio.t.cilindro_mestre |
| coifa_haste | freio.t.cilindro_mestre |
| pino_garfo | freio.t.cilindro_mestre, p37.14, u35.14 |
| eixo_pedal | u36.3, p38.3 |
| mola_pedal | p38.9 |
| parafuso_pedal | u36.6, p38.2, p54.20 |
| pedal | u36.1, freio.t.pedal |

Sem ficha: contrapino.

## freio-t-pinca.glb

| Malha | Fichas |
|---|---|
| capa_sangrador | p35.3, p37.9 |
| vedador | p37.12 |
| guarda_po | p37.12 |
| banjo | freio.t.banjo |
| sangrador | freio.t.sangrador |
| pastilha_fixa_placa | freio.t.pastilha_fixa |
| pastilha_fixa_atrito | freio.t.pastilha_fixa |
| pastilha_pistao_placa | freio.t.pastilha_pistao |
| pastilha_pistao_atrito | freio.t.pastilha_pistao |
| corpo_pinca | freio.t.pinca |
| mola | freio.t.pinca |
| chapinha | freio.t.pinca |
| suporte | freio.t.pinca |
| inserto_suporte | freio.t.pinca |
| arruela_eixo | freio.t.pinca |
| guia_0 | freio.t.pinca |
| coifa_guia | freio.t.pinca |
| guia_1 | freio.t.pinca |
| capa_guia | freio.t.pinca |
| sanfona | freio.t.pinca |
| pino | freio.t.pino |
| trava_0 | freio.t.pino |
| trava_1 | freio.t.pino |
| pistao | freio.t.pistao |
| sensor_t | abs.sensor_t |
| parafuso_sensor_t | abs.sensor_t |

Sem ficha: nenhuma.

## freio-t-reserva.glb

| Malha | Fichas |
|---|---|
| copo_reserva | u35.20, p37.21, freio.t.reservatorio |
| tampa_reserva | u35.20, p37.21, p37.20 |

Sem ficha: fluido_reserva, bracadeira_reserva.

## inj-bomba.glb

| Malha | Fichas |
|---|---|
| bomba_tela | injecao.tela_bomba |
| bomba_flange | injecao.bomba |
| bomba_carcaca | injecao.bomba |
| bomba_motor | injecao.bomba |
| bomba_roda | injecao.bomba |
| bomba_cotovelo | injecao.bomba |
| bomba_conector | injecao.bomba |
| bomba_chicote | injecao.bomba |
| regulador | injecao.bomba |
| regulador_esfera | injecao.bomba |
| regulador_mola | injecao.bomba |
| fio_vermelho | injecao.bomba |
| fio_preto | injecao.bomba |
| fio_branco | injecao.bomba |

Sem ficha: placa_bomba, parafusos_bomba, tanque, boia, engate, mangueira, gas_mangueira, gas_succao, gas_bomba, gas_coluna.

## inj-caixa.glb

| Malha | Fichas |
|---|---|
| respiro_presilhas | u19.7, injecao.caixa_filtro_ar, u19.5 |
| dreno_presilha | u19.10, injecao.caixa_filtro_ar |
| abracadeira_tubo_1 | u19.8, injecao.caixa_filtro_ar |
| abracadeira_tubo_2 | u19.8, injecao.caixa_filtro_ar |
| caixa_baixo | injecao.caixa_filtro_ar |
| caixa_buchas | injecao.caixa_filtro_ar |
| tampa | injecao.caixa_filtro_ar |
| duto | injecao.caixa_filtro_ar |
| parafusos_caixa | injecao.caixa_filtro_ar, u19.2 |
| junta_cima | injecao.caixa_filtro_ar, u19.4 |
| elemento_quadro | injecao.caixa_filtro_ar, u19.3 |
| elemento_papel | injecao.caixa_filtro_ar, u19.3 |
| junta_baixo | injecao.caixa_filtro_ar, u19.4 |
| tubo_ligacao | injecao.caixa_filtro_ar, u19.11 |
| respiro_tubo | injecao.caixa_filtro_ar, u19.6, u19.5 |
| dreno_tubo | injecao.caixa_filtro_ar, u19.9 |

Sem ficha: nenhuma.

## inj-corpo.glb

| Malha | Fichas |
|---|---|
| abracadeira_1 | p19.4 |
| abracadeira_2 | p19.2 |
| disco | injecao.borboleta, injecao.corpo_borboleta |
| eixo | injecao.borboleta, injecao.corpo_borboleta |
| corpo_borboleta | injecao.corpo_borboleta |
| polia | injecao.corpo_borboleta |
| porca_eixo | injecao.corpo_borboleta |
| mola_borboleta | injecao.corpo_borboleta |
| parafuso_batente | injecao.corpo_borboleta |
| suporte_cabo | injecao.corpo_borboleta, u18.11 |
| motor_passo | injecao.corpo_borboleta, injecao.motor_passo |
| pino_passo | injecao.corpo_borboleta, injecao.motor_passo |
| parafusos_passo | injecao.corpo_borboleta, u18.4 |
| tps | injecao.corpo_borboleta, injecao.tps |
| parafuso_tps | injecao.corpo_borboleta, u18.12 |
| tmap | injecao.corpo_borboleta, injecao.tmap |
| anel_tmap | injecao.corpo_borboleta, injecao.tmap |
| parafuso_tmap | injecao.corpo_borboleta, u18.7 |
| parafuso_injetor | injecao.corpo_borboleta, u18.4 |
| luva | injecao.coletor |

Sem ficha: capa_cabo.

## inj-injetor.glb

| Malha | Fichas |
|---|---|
| inj_placa | injecao.injetor |
| inj_sede | injecao.injetor |
| inj_tubo | injecao.injetor |
| inj_agulha | injecao.injetor |
| inj_mola | injecao.injetor |
| inj_nucleo | injecao.injetor |
| inj_filtro | injecao.injetor |
| inj_arruela | injecao.injetor |
| inj_anel_baixo | injecao.injetor |
| inj_anel_cima | injecao.injetor |
| inj_carcaca | injecao.injetor |
| inj_carretel | injecao.injetor |
| inj_bobina | injecao.injetor |
| inj_capa | injecao.injetor |
| inj_pinos | injecao.injetor |
| presilha | u18.10 |

Sem ficha: adaptador, gas_injetor, gas_adaptador.

## inj-motor.glb

| Malha | Fichas |
|---|---|
| sensor_temperatura | arref.sensor_temperatura |
| sonda | u20.14 |

Sem ficha: cabecote, valvula_admissao, valvula_escape, cilindro, pistao, tubo_escape, rotor, sensor_virabrequim, central.

## inj-tanque.glb

| Malha | Fichas |
|---|---|
| sensor_base | p42.6, injecao.boia |
| sensor_braco | p42.6, injecao.boia |
| filtro_corpo | injecao.filtro_gasolina |
| filtro_papel | injecao.filtro_gasolina |
| mangueira | u18.3, injecao.mangueira_combustivel |
| mangueira_filtro | injecao.mangueira_combustivel |
| engates_filtro | injecao.mangueira_combustivel |
| parafusos_bomba | u41.8 |
| placa_bomba | u41.7 |

Sem ficha: gasolina, gas_filtro, gas_mangueira.

## moldura-rabeta.glb

| Malha | Fichas |
|---|---|
| moldura | p44.10 |
| bucha_e | p44.10 |
| bucha_d | p44.10 |
| porca_e | p44.10 |
| porca_d | p44.10 |
| pino_e | p44.10 |
| pino_d | p44.10 |

Sem ficha: nenhuma.

## oleo-bomba.glb

| Malha | Fichas |
|---|---|
| guia_1 | p17.4, oleo.bomba, p14.3, p16.11 |
| guia_3 | p17.4, oleo.bomba, p14.3, p16.11 |
| trava | p14.2, u13.4, oleo.bomba |
| corpo_bomba | oleo.bomba |
| rotor_fora | oleo.bomba |
| rotor_dentro | oleo.bomba, u13.2 |
| engrenagem_bomba | oleo.bomba, oleo.engrenagem_bomba, u13.3 |
| pistao_alivio | oleo.bomba, oleo.valvula_alivio |
| mola_alivio | oleo.bomba, oleo.valvula_alivio |
| arruela_alivio | oleo.bomba, oleo.valvula_alivio |
| parafuso_1 | oleo.bomba, p14.4 |
| parafuso_2 | oleo.bomba, p14.4 |
| parafuso_3 | oleo.bomba, p14.4 |

Sem ficha: face_motor, oleo_rasgo_succao, oleo_rasgo_recalque, oleo_alivio, oleo_retorno, oleo_succao, oleo_recalque.

## oleo-filtro.glb

| Malha | Fichas |
|---|---|
| anel_filtro | p11.25 |
| papel | oleo.filtro |
| boca_filtro | oleo.filtro |
| tampa_boca_filtro | oleo.filtro |
| tampa_cega_filtro | oleo.filtro |
| parafuso_filtro_1 | p11.27, u10.27 |
| parafuso_filtro_2 | p11.27, u10.27 |
| tampa_filtro | oleo.tampa_filtro, u10.26 |

Sem ficha: alojamento_filtro, oleo_filtro_fora, oleo_filtro_dentro, oleo_pregas, oleo_boca, oleo_saida.

## oleo-motor.glb

| Malha | Fichas |
|---|---|
| engrenagem_motor | p07.14, trans.primaria_motora |

Sem ficha: engrenagem_embreagem.

## oleo-tela.glb

| Malha | Fichas |
|---|---|
| tampa_tela | oleo.tampa_tela |
| gaiola_tela | oleo.tela, u11.14 |
| malha_tela | oleo.tela, u11.14 |

Sem ficha: alojamento_tela, oleo_tela, oleo_tela_saida, oleo_entrada.

## partida-motor.glb

| Malha | Fichas |
|---|---|
| motor_corpo | eletrica.motor_partida |
| motor_tampa_frente | eletrica.motor_partida |
| motor_anel | eletrica.motor_partida |
| motor_tampa_tras | eletrica.motor_partida |
| motor_borne | eletrica.motor_partida |
| pinhao_motor | eletrica.motor_partida |

Sem ficha: nenhuma.

## partida-rotor.glb

| Malha | Fichas |
|---|---|

Sem ficha: rotor, imas, arruela_rotor, parafuso_rotor, virabrequim, carcaca, eixo_intermediaria, eixo_limitador.

## partida-trem.glb

| Malha | Fichas |
|---|---|
| arruela_dentada | p23.11, u21.12 |
| engrenagem_embreagem | p23.6 |
| agulhas | p23.6 |
| corpo_embreagem | p23.9 |
| gaiola | u21.11 |
| trava | u21.11 |
| intermediaria | p23.5 |
| lim_roda | p23.4 |
| lim_mola | p23.4 |
| lim_cubo | p23.4 |
| lim_tampa | p23.4 |
| parafuso_embreagem | p23.12 |

Sem ficha: marca_roda, marca_cubo.

## quadro.glb

| Malha | Fichas |
|---|---|
| caixa | u25.1 |
| viga_e | u25.1 |
| viga_d | u25.1 |
| chapa_motor_e | u25.1 |
| chapa_motor_d | u25.1 |
| travessa_frente | u25.1 |
| reforco_cima | u25.1 |
| reforco_baixo | u25.1 |
| travessa_alta | u25.1 |
| travessa_baixo | u25.1 |
| trilho_e | u25.1 |
| trilho_d | u25.1 |
| escora_e | u25.1 |
| escora_d | u25.1 |
| ampulheta_e | u25.1 |
| ampulheta_d | u25.1 |
| raiz_escora_e | u25.1 |
| raiz_escora_d | u25.1 |
| travessa_amortecedor | u25.1 |
| ponte_banco | u25.1 |
| ponta_e | u25.1 |
| ponta_d | u25.1 |
| travessa_rabeta | u25.1 |
| orelha_tanque_e | u25.1 |
| orelha_tanque_d | u25.1 |
| chapa_pedaleira_e | u25.1 |
| chapa_pedaleira_d | u25.1 |
| argola | u25.1 |
| presilhas_e | u25.1 |
| presilhas_d | u25.1 |

Sem ficha: nenhuma.

## roda-d.glb

| Malha | Fichas |
|---|---|
| aro_d | p32.3, roda.d |
| espacador_d | u31.10 |
| luva_d | p33.2 |
| pneu_d | p32.1, roda.d |
| retentor_d | p33.4 |
| face_usinada_d | roda.d |
| valvula_d | roda.d, p32.2 |
| bico_valvula_d | roda.d, p32.2 |
| rolamento_d_dir | roda.d, u31.3, p33.3 |
| rolamento_d_esq | roda.d, u31.3, p33.3 |
| bucha_d | roda.d |

Sem ficha: nenhuma.

## suporte-motor-d.glb

| Malha | Fichas |
|---|---|
| braco | p26.2 |
| chapa | p26.8 |
| arame | p26.8 |

Sem ficha: parafuso_1, parafuso_2.

## suporte-motor-e.glb

| Malha | Fichas |
|---|---|
| parafuso_1 | u24.9 |
| parafuso_2 | u24.9 |
| braco | p26.1 |
| chapa | p26.7 |

Sem ficha: nenhuma.

## susp-t-amortecedor.glb

| Malha | Fichas |
|---|---|
| corpo | p28.1 |
| tampa_reservatorio | p28.1 |
| pistao_flutuante | p28.1 |
| bucha_borracha_baixo | p28.1 |
| bucha_aco_baixo | p28.1 |
| tubo | p28.1 |
| anel_mola | p28.1 |
| guia_haste | p28.1 |
| mola | p28.1 |
| haste | p28.1 |
| pistao | p28.1 |
| vedacao_pistao | p28.1 |
| batente | p28.1 |
| prato | p28.1 |
| olhal_cima | p28.1 |
| bucha_borracha_cima | p28.1 |
| bucha_aco_cima | p28.1 |

Sem ficha: nenhuma.

## susp-t-balanca.glb

| Malha | Fichas |
|---|---|
| balanca | quadro.balanca |
| suporte_amortecedor | quadro.balanca |
| chapa_ponta_e | quadro.balanca |
| chapa_ponta_d | quadro.balanca |
| protetor_corrente | p28.10 |
| eixo_roda | roda.t.eixo |
| eixo_pivo | p28.17 |
| espacador_central | p28.14 |
| espacador_roda_e | p36.15 |
| calco_esticador_e | p28.13 |
| calco_esticador_d | p28.13 |
| espacador_roda_d | p36.20 |
| espacador_roda_d2 | p36.21 |
| esticador_d | p28.9 |
| esticador_e | p28.8 |
| luva_e | p28.4 |
| luva_d | p28.4 |
| parafuso_baixo | p28.2 |
| porca_pivo | u26.19, p28.19 |
| rolamento_e | p28.5 |
| rolamento_d | p28.5 |
| tampa_pivo_e | p28.18 |
| tampa_pivo_d | p28.18 |
| tampa_ponta_e | p28.7 |
| tampa_ponta_d | p28.7 |

Sem ficha: nenhuma.

## susp-t-quadro.glb

| Malha | Fichas |
|---|---|

Sem ficha: quadro, parafuso_cima.

## susp-t-roda.glb

| Malha | Fichas |
|---|---|
| aro | u30.4, roda.t |
| aro_usinado | u30.4, roda.t |
| luva_t | p36.5 |
| pneu | p32.5, roda.t |
| rolamento_t_dir | p36.4, u34.16 |
| rolamento_t_esq | p36.3 |

Sem ficha: nenhuma.

## tampa-central.glb

| Malha | Fichas |
|---|---|
| casca | p43.17 |

Sem ficha: nenhuma.

## tampa-embreagem.glb

| Malha | Fichas |
|---|---|
| tampa | u15.1 |
| interior | u15.1 |
| chapa | u15.1 |
| parafusos | u15.1 |
| placa | u15.1 |
| parafusos_placa | u15.1 |
| retentor | u15.1 |
| injetor | u15.1 |
| bucha | u15.1 |
| aro | u15.1 |
| medalhao | u15.1 |
| visor | u15.1, u15.8 |
| lente | u15.1, u15.8 |
| arame | u15.1 |

Sem ficha: nenhuma.

## tampa-lateral-d.glb

| Malha | Fichas |
|---|---|
| casca | u54.10 |
| tela | u54.10 |
| moldura | u54.10 |
| parafusos | u54.10 |
| pinos | u54.10 |

Sem ficha: nenhuma.

## tampa-lateral-e.glb

| Malha | Fichas |
|---|---|
| casca | u54.9 |
| tela | u54.9 |
| moldura | u54.9 |
| parafusos | u54.9 |
| pinos | u54.9 |

Sem ficha: nenhuma.

## tanque-interno.glb

| Malha | Fichas |
|---|---|
| casco_cima | u41.1 |
| casco_baixo | u41.1 |
| flange_solda | u41.1 |
| gargalo | u41.1 |
| boca | u41.1 |
| reforco_sensor | u41.1 |
| colarinho_sensor | u41.1 |
| prisioneiros | u41.1 |
| sede_bomba | u41.1 |
| prisioneiros_bomba | u41.1 |
| reforco_frente | u41.1 |
| grampos | u41.1 |
| buchas_rosca | u41.1 |
| suportes | u41.1 |
| reforcos_lado | u41.1 |
| ponte | u41.1 |
| soldas | u41.1 |

Sem ficha: nenhuma.

## valv-avulsas.glb

| Malha | Fichas |
|---|---|
| parafuso_carburada | p23.15, p04.8 |
| placa_carburada | p04.7 |
| placa_guia | u4.3 |

Sem ficha: nenhuma.

## valv-comando.glb

| Malha | Fichas |
|---|---|
| anel_trava | p05.4, p11.7, u4.4 |
| anelo_tensor | p05.10 |
| eixo_comando | u4.1, p05.1 |
| ressalto_adm | u4.1, p05.1 |
| ressalto_esc | u4.1, p05.1 |
| rolamento_menor | u4.1, p05.1, p05.3, u4.16 |
| rolamento_maior | u4.1, p05.1, u4.15, p05.2 |
| elo_par | p05.8, u4.8 |
| elo_impar | p05.8, u4.8 |
| roda_comando | p05.6 |
| marcas_roda | p05.6 |
| espacador | u4.5, p05.5 |
| junta_tensor | p05.12 |
| guia_movel | p05.15 |
| guia_fixa | p05.15 |
| parafuso_pivo | p05.14 |
| parafuso_comando | p05.7, u4.7 |
| parafusos_tensor | p05.11 |
| roda_virabrequim | u6.9, p07.8 |
| tampa_tensor | p05.13 |
| tensor | p05.9 |
| placa_tensor | p05.9 |
| anel_tensor | p05.9 |
| parafuso_tensor | p05.9 |
| haste_tensor | p05.9 |
| ponta_tensor | p05.9 |
| mola_tensor | p05.9 |
| chave_tensor | p05.9 |

Sem ficha: nenhuma.

## valv-motor.glb

| Malha | Fichas |
|---|---|
| biela | motor.biela |
| cabecote | u2.4 |
| torre_esquerda | u2.4 |
| torre_direita | u2.4 |
| aneis | p06.2, u5.2 |
| pino_pistao | u5.3, u5.2, motor.pistao |
| pistao | u5.2, motor.pistao |
| tampa | p01.1, u1.3 |
| virabrequim | motor.virabrequim |

Sem ficha: cilindro.

## valv-valvulas.glb

| Malha | Fichas |
|---|---|
| arruelas_adm | p04.12, p04.11 |
| arruelas_esc | p04.12, p04.11 |
| balancim_adm | p04.4 |
| rolete_adm | p04.4 |
| pino_rolete_adm | p04.4 |
| parafusos_adm | p04.4 |
| porcas_adm | p04.4 |
| balancim_esc | p04.5 |
| rolete_esc | p04.5 |
| pino_rolete_esc | p04.5 |
| parafusos_esc | p04.5 |
| porcas_esc | p04.5 |
| eixo_balancim_adm | p04.6 |
| eixo_balancim_esc | p04.6 |
| molas_adm | p04.10 |
| molas_esc | p04.10 |
| pratos_adm | p04.10 |
| pratos_esc | p04.10 |
| assentos_adm | p04.10 |
| assentos_esc | p04.10 |
| retentores_adm | p04.10, p04.1 |
| retentores_esc | p04.10, p04.1 |
| parafusos_placa | u3.8 |
| placa_trava | u3.7 |
| travas_adm | p04.9 |
| travas_esc | p04.9 |
| travasb_adm | p04.9 |
| travasb_esc | p04.9 |
| valvulas_adm | p04.2 |
| valvulas_esc | p04.3 |

Sem ficha: sedes_adm, guias_adm, sedes_esc, guias_esc.
