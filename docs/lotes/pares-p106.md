# Pares que se tocam em "Peças por dentro" (P106)

Gerado por `GERAR=1 npx vitest run test/atravessam.test.ts`, de `lab/test/apoio/pares-por-dentro.ts`. Só verificação: confere o desenho contra ele mesmo.

Medida: a tela de #MOTO montada com as malhas dela. Conta o par em que mais de 5 pontos da casca de uma peça, recuados 0,6 mm, caem dentro da outra. São 87 pares: 82 encaixes, 5 folgas e 0 erros que esperam outra pendência. Cada par conta uma vez (os "254" da P91 contavam os dois sentidos: eram 142 pares).

## Erro que espera outra pendência (0)



## Folga de desenho (5)

**Mecanismo de troca e trinco entre a parede do cárter e a cesta, junto da bomba: o lugar deles de lado a lado da moto é suposto nos dois lados, e a sobra é menor que a faixa (o filtro deixou de encostar com a P121).**

- Cesta da embreagem com a engrenagem primária movida (72 dentes) (`embreagem.cesta`) × Alavanca de troca (conjunto do eixo) (`p10.10`): 5,9 mm
- Cesta da embreagem com a engrenagem primária movida (72 dentes) (`embreagem.cesta`) × Trinco do tambor (conjunto) (`p11.17`): 0,9 mm
- Bomba de óleo (trocoidal) (`oleo.bomba`) × Alavanca de troca (conjunto do eixo) (`p10.10`): 0,5 mm
- Bomba de óleo (trocoidal) (`oleo.bomba`) × Trinco do tambor (conjunto) (`p11.17`): 2 mm
- Engrenagem da bomba de óleo (`oleo.engrenagem_bomba`) × Alavanca de troca (conjunto do eixo) (`p10.10`): 2,5 mm

## Encaixe de montagem (82)

**A peça de dentro é presa na de fora: a forma simples é maciça, sem o furo.**

- Mesa inferior (`direcao.mesa_inferior`) × Garfo invertido (dois tubos) (`garfo.tubos`): 23,4 mm
- Mesa superior (`direcao.mesa_superior`) × Garfo invertido (dois tubos) (`garfo.tubos`): 22,4 mm
- Garfo invertido (dois tubos) (`garfo.tubos`) × Eixo dianteiro (`roda.d.eixo`): 15,1 mm

**Caixa de direção por dentro (P126): a coluna é uma peça só com a mesa de baixo, a pista assenta no rebaixo dela e na boca do tubo, a coluna passa por dentro da pista de cima e da mesa de cima, a décimos delas, e a mesa fica entre a porca e o parafuso; o alívio da malha entra poucos décimos.**

- Coluna de direção (eixo que gira dentro do quadro) (`direcao.coluna`) × Mesa inferior (`direcao.mesa_inferior`): 0,5 mm
- Coluna de direção (eixo que gira dentro do quadro) (`direcao.coluna`) × Mesa superior (`direcao.mesa_superior`): 0,3 mm
- Coluna de direção (eixo que gira dentro do quadro) (`direcao.coluna`) × Rolamentos da coluna (em cima e embaixo) (`direcao.rolamentos`): 0,3 mm
- Mesa superior (`direcao.mesa_superior`) × Porca da direção (`p27.11`): 0,5 mm
- Mesa inferior (`direcao.mesa_inferior`) × Rolamentos da coluna (em cima e embaixo) (`direcao.rolamentos`): 0,5 mm
- Mesa superior (`direcao.mesa_superior`) × Parafuso superior da direção (steering top bolt) (`p40a.26`): 0,5 mm
- Rolamentos da coluna (em cima e embaixo) (`direcao.rolamentos`) × Quadro (conjunto) K14 EURO IV CKD (`u25.1`): 0,5 mm

**O comando e o suporte da manete abraçam a barra do guidão; a forma simples é maciça, sem o furo.**

- Guidão (semiguidões) e mesa (`direcao.guidao`) × Manete da embreagem com suporte (conjunto) (`p39.11`): 13 mm
- Guidão (semiguidões) e mesa (`direcao.guidao`) × Comando do lado esquerdo (`p39.19`): 23,5 mm
- Guidão (semiguidões) e mesa (`direcao.guidao`) × Comando do lado direito (`p39.20`): 23,7 mm

**O suporte do guidão é parafusado na mesa de cima e fica encostado na ponta do tubo do garfo (P132).**

- Guidão (semiguidões) e mesa (`direcao.guidao`) × Mesa superior (`direcao.mesa_superior`): 1 mm
- Guidão (semiguidões) e mesa (`direcao.guidao`) × Garfo invertido (dois tubos) (`garfo.tubos`): 1 mm

**A braçadeira do cilindro mestre abraça a barra, com 0,1 mm de folga no furo; o alívio da malha entra poucos décimos (P132).**

- Guidão (semiguidões) e mesa (`direcao.guidao`) × Cilindro mestre dianteiro (com reservatório) (`freio.d.cilindro_mestre`): 0,5 mm

**O cabo entra no punho ou na polia que ele puxa.**

- Cabo do acelerador (`injecao.cabo_acelerador`) × Comando do lado direito (`p39.20`): 13,6 mm
- Cabo do acelerador (`injecao.cabo_acelerador`) × Corpo de borboleta (`injecao.corpo_borboleta`): 1,7 mm
- Manete da embreagem com suporte (conjunto) (`p39.11`) × Cabo da embreagem (`p48.2`): 4,5 mm

**Interruptor encaixado no suporte da manete.**

- Cilindro mestre dianteiro (com reservatório) (`freio.d.cilindro_mestre`) × Interruptor do freio dianteiro (`p34.9`): 1,7 mm

**O fio entra no conector, no borne ou no furo de passagem da outra peça.**

- Cabo de carga (regulador → fusível → bateria +) (`eletrica.cabo_carga`) × Regulador/retificador (`eletrica.regulador`): 2,6 mm
- Cabo de carga (regulador → fusível → bateria +) (`eletrica.cabo_carga`) × Relé de partida (com o fusível principal) (`eletrica.rele_partida`): 6,6 mm
- Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`) × Regulador/retificador (`eletrica.regulador`): 1,9 mm
- Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`) × Tampa do magneto (`eletrica.tampa_magneto`): 3,1 mm
- Estator do alternador (bobina de carga) (`eletrica.estator`) × Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`): 0,5 mm

**Os dois fios se juntam na emenda ou no mesmo conector.**

- Cabo de carga (regulador → fusível → bateria +) (`eletrica.cabo_carga`) × Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`): 2,7 mm

**A mangueira entra no terminal, no cotovelo ou na presilha.**

- Cilindro mestre dianteiro (com reservatório) (`freio.d.cilindro_mestre`) × Mangueira: cilindro mestre → unidade ABS (`freio.d.mangueira_mestre_abs`): 4,2 mm
- Parafuso banjo e arruelas de cobre (`freio.d.banjo`) × Mangueira: unidade ABS → pinça (`freio.d.mangueira_abs_pinca`): 2,2 mm
- Mangueira: unidade ABS → pinça (`freio.d.mangueira_abs_pinca`) × Presilha da mangueira e do cabo do sensor (`freio.d.presilha`): 5,9 mm
- Parafuso banjo (pinça traseira) (`freio.t.banjo`) × Mangueira: unidade ABS → pinça traseira (`freio.t.mangueira_abs_pinca`): 1,4 mm
- Cilindro mestre traseiro (com haste) (`freio.t.cilindro_mestre`) × Mangueira: cilindro mestre traseiro → unidade ABS (`freio.t.mangueira_mestre_abs`): 1,3 mm
- Cilindro mestre traseiro (com haste) (`freio.t.cilindro_mestre`) × Reservatório do freio traseiro (`freio.t.reservatorio`): 4,3 mm

**Parafuso rosqueado na orelha do garfo, que a forma simples desenha sem o furo.**

- Parafusos da pinça (2) (`freio.d.parafusos_pinca`) × Garfo invertido (dois tubos) (`garfo.tubos`): 4,6 mm

**O eixo da bomba de água é a ponta do balanceador (prancha 12 da UG2), que a forma simples desenha maciço.**

- Bomba d'água (rotor e tampa) (`arref.bomba`) × Balanceador (conjunto) (`p13.1`): 7,2 mm

**Engrenagem primária montada na ponta do virabrequim, junto com a roda da corrente do comando.**

- Virabrequim (manivela de 24,5 mm) (`motor.virabrequim`) × Engrenagem primária do virabrequim (22 dentes) (`trans.primaria_motora`): 9,3 mm
- Roda dentada do virabrequim (`p07.8`) × Engrenagem primária do virabrequim (22 dentes) (`trans.primaria_motora`): 3,8 mm

**Dentes engrenados; o alívio da malha entra poucos décimos.**

- Cesta da embreagem com a engrenagem primária movida (72 dentes) (`embreagem.cesta`) × Engrenagem da bomba de óleo (`oleo.engrenagem_bomba`): 0,9 mm
- Cesta da embreagem com a engrenagem primária movida (72 dentes) (`embreagem.cesta`) × Engrenagem primária do virabrequim (22 dentes) (`trans.primaria_motora`): 1,1 mm

**A corrente passa em volta da roda dentada; aqui ela é um tubo, sem elos.**

- Coroa (40 dentes) (`trans.coroa`) × Corrente 520 com retentores (O-ring) (`trans.corrente`): 3,6 mm
- Corrente 520 com retentores (O-ring) (`trans.corrente`) × Pinhão (14 dentes) (`trans.pinhao`): 4,3 mm

**Pino do garfo dentro do rasgo do tambor.**

- Tambor seletor (conjunto) (`p09.1`) × Garfo seletor da saída (2 peças) (`p09.8`): 3 mm

**Peças da embreagem montadas no estriado do eixo ou uma sobre a outra.**

- Discos de aço (5) (`u17.7`) × Cubo central da embreagem (`u17.9`): 0,3 mm
- Molas da embreagem (3) (`u17.10`) × Cubo central da embreagem (`u17.9`): 0,2 mm
- Haste do acionador (`p16.6`) × Kit da tampa da embreagem (conjunto) preto fosco (`u15.1`): 2,2 mm

**Galeria: é um furo; o desenho do óleo entra na peça que o recebe ou passa por dentro da parede dela.**

- Eixo de entrada do câmbio com 6 engrenagens (`cambio.eixo_entrada`) × Passagem ao câmbio (carcaça esquerda) (`oleo.galeria_cambio`): 5 mm
- Bomba de óleo (trocoidal) (`oleo.bomba`) × Galeria de sucção (da tela à bomba) (`oleo.galeria_succao`): 2,9 mm
- Filtro de óleo (papel) (`oleo.filtro`) × Passagem ao virabrequim (pela tampa da embreagem) (`oleo.galeria_virabrequim`): 2,7 mm
- Passagem ao virabrequim (pela tampa da embreagem) (`oleo.galeria_virabrequim`) × Tampa do filtro de óleo (`oleo.tampa_filtro`): 4,3 mm
- Passagem ao virabrequim (pela tampa da embreagem) (`oleo.galeria_virabrequim`) × Kit da tampa da embreagem (conjunto) preto fosco (`u15.1`): 3,4 mm
- Galeria de sucção (da tela à bomba) (`oleo.galeria_succao`) × Tela do óleo (filtro de malha) (`oleo.tela`): 3,4 mm

**Galerias que saem do mesmo ponto.**

- Bico de óleo do pistão (`oleo.bico_pistao`) × Passagem ao câmbio (carcaça esquerda) (`oleo.galeria_cambio`): 3,6 mm
- Passagem ao cabeçote (cilindro acima) (`oleo.galeria_cabecote`) × Passagem ao câmbio (carcaça esquerda) (`oleo.galeria_cambio`): 3,8 mm

**A junta simples é uma moldura sem o túnel da corrente, por onde as guias e a corrente passam.**

- Junta do cabeçote (`p03.6`) × Kit das guias da corrente do comando (`p05.15`): 3,9 mm
- Junta do cabeçote (`p03.6`) × Corrente do comando (`p05.8`): 0,7 mm

**Junta ou arruela apertada entre as duas peças, ou peça assentada na outra.**

- Tampa do cabeçote (`p01.1`) × Junta da tampa do cabeçote (borracha) (`p01.2`): 0,6 mm
- Junta do tensor (`p05.12`) × Tensor da corrente do comando (`p05.9`): 0,4 mm
- Unidade ABS (modulador hidráulico + ECU) (`abs.unidade`) × Guia da mangueira (`u37.6`): 0,3 mm
- Passa-fio da carenagem do radiador (`p15.3`) × Suporte da unidade ABS (`u37.13`): 0,3 mm

**Peça montada na outra com ajuste justo; o alívio da malha entra poucos décimos.**

- Tampa do termostato (`arref.tampa_termostato`) × Termostato (`arref.termostato`): 0,2 mm
- Parafusos da pinça (2) (`freio.d.parafusos_pinca`) × Suporte da pinça (`freio.d.suporte`): 0,4 mm
- Pinça traseira (flutuante, 1 pistão) (`freio.t.pinca`) × Pistão da pinça traseira (`freio.t.pistao`): 0,2 mm
- Espaçador central da balança (`p28.14`) × Eixo do pivô da balança (`p28.17`): 0,4 mm
- Pistão (Ø72 mm) (`motor.pistao`) × Kit de anéis do pistão (`p06.2`): 0,1 mm
- Rotor do magneto (volante) (`eletrica.rotor`) × Corpo da embreagem de partida (`p23.9`): 0,4 mm
- Corpo de borboleta (`injecao.corpo_borboleta`) × Injetor de combustível (`injecao.injetor`): 0,2 mm
- Corpo da pinça (flutuante) (`freio.d.pinca`) × Pistões da pinça (2) (`freio.d.pistoes`): 0,3 mm
- Pino das pastilhas (`freio.d.pino`) × Travas do pino (snap pins) (`freio.d.travas`): 0,2 mm
- Disco do freio traseiro (230 mm) (`freio.t.disco`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 0,3 mm
- Rolamento de esferas do cubo (`p33.3`) × Roda dianteira (aro de liga de 5 raios em Y + pneu 100/80-17) (`roda.d`): 0,3 mm
- Rolamento de esferas (cubo, lado esquerdo) (`p36.3`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 0,3 mm
- Rolamento de esferas (cubo, lado direito) (`p36.4`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 0,5 mm

**No eixo da roda: o eixo passa por dentro; a folga é de décimos.**

- Espaçador I (`p36.20`) × Eixo da roda traseira (`roda.t.eixo`): 0,2 mm

**O eixo do pivô é preso nas duas vigas do quadro, no furo do lugar que a P121 deu; aqui o eixo simples é mais comprido que o furo e a malha das vigas está aliviada (P128).**

- Eixo do pivô da balança (`p28.17`) × Quadro (conjunto) K14 EURO IV CKD (`u25.1`): 9 mm

**Parafuso do amortecedor montado na balança.**

- Parafuso com soquete M10 × 1,25 × 55 (`p28.2`) × Balança (`quadro.balanca`): 0,5 mm

**Porta-coroa simples, maciço: o eixo, o rolamento, o espaçador e as borrachas ficam dentro dele, e ele dentro do cubo.**

- Espaçador do acoplamento (`p36.15`) × Cubo da coroa (acoplamento) (`p36.7`): 15 mm
- Rolamento de esferas (cubo, lado esquerdo) (`p36.3`) × Cubo da coroa (acoplamento) (`p36.7`): 5,8 mm
- Amortecedor da coroa (borrachas) (`p36.6`) × Cubo da coroa (acoplamento) (`p36.7`): 5,8 mm
- Cubo da coroa (acoplamento) (`p36.7`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 9 mm
- Cubo da coroa (acoplamento) (`p36.7`) × Eixo da roda traseira (`roda.t.eixo`): 15 mm

**Borracha apertada no alojamento do cubo.**

- Amortecedor da coroa (borrachas) (`p36.6`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 5,4 mm

**Bico do respiro soldado no tanque (lugar suposto).**

- Cânister (EVAP) (`injecao.canister`) × Tanque de combustível (conjunto) (`u41.1`): 3,7 mm

**O tubo de escape entra no silencioso.**

- Silencioso (conjunto) (`p22.1`) × Tubo de escape A (conjunto) (`p22.2`): 4,7 mm
