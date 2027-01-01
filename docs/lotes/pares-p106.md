# Pares que se tocam em "Peças por dentro" (P106)

Gerado por `GERAR=1 npx vitest run test/atravessam.test.ts`, de `lab/test/apoio/pares-por-dentro.ts`. Só verificação: confere o desenho contra ele mesmo.

Medida: a tela de #MOTO montada com as malhas dela. Conta o par em que mais de 5 pontos da casca de uma peça, recuados 0,6 mm, caem dentro da outra. São 105 pares: 84 encaixes, 7 folgas e 14 erros que esperam outra pendência. Cada par conta uma vez (os "254" da P91 contavam os dois sentidos: eram 142 pares).

## Erro que espera outra pendência (14)

**Lugar da caixa de ar, que depende da inclinação da admissão e do lugar do motor.** Espera: P101.

- Caixa do filtro de ar (`injecao.caixa_filtro_ar`) × Amortecedor traseiro (monoshock) (`p28.1`): 1,5 mm

**Ponta do coletor na junta da tampa do cabeçote: depende da inclinação da admissão.** Espera: P101.

- Luva de borracha da admissão (`injecao.coletor`) × Junta da tampa do cabeçote (borracha) (`p01.2`): 0,6 mm

**A linha da corrente (105 mm do meio) e a largura da balança são supostas e não combinam.** Espera: P111 (linha da corrente, largura da balança e lugar do pivô).

- Balança (`quadro.balanca`) × Coroa (40 dentes) (`trans.coroa`): 14,7 mm
- Balança (`quadro.balanca`) × Corrente 520 com retentores (O-ring) (`trans.corrente`): 7,4 mm
- Deslizador da corrente (`p28.10`) × Corrente 520 com retentores (O-ring) (`trans.corrente`): 2,9 mm
- Tampa do tubo da balança (`p28.7`) × Coroa (40 dentes) (`trans.coroa`): 4,4 mm
- Cubo da coroa (acoplamento) (`p36.7`) × Balança (`quadro.balanca`): 2,4 mm

**A corrente passa na altura do pivô, por cima da ponta do eixo dele: falta o lugar certo do pivô e da corrente.** Espera: P111 (linha da corrente, largura da balança e lugar do pivô).

- Eixo do pivô da balança (`p28.17`) × Corrente 520 com retentores (O-ring) (`trans.corrente`): 7,2 mm
- Luva (`p28.4`) × Corrente 520 com retentores (O-ring) (`trans.corrente`): 3,6 mm
- Rolamento de agulhas (`p28.5`) × Corrente 520 com retentores (O-ring) (`trans.corrente`): 2,9 mm

**A torre do silencioso e a mangueira do freio cruzam a balança, cuja altura e largura são supostas.** Espera: P111 (linha da corrente, largura da balança e lugar do pivô).

- Silencioso (conjunto) (`p22.1`) × Balança (`quadro.balanca`): 10,7 mm
- Mangueira: unidade ABS → pinça traseira (`freio.t.mangueira_abs_pinca`) × Balança (`quadro.balanca`): 2,5 mm

**Tampa da bomba de água sobre a tampa da embreagem: a malha da tampa não tem o recorte onde a bomba é aparafusada.** Espera: P112 (tampa da bomba de água e cilindro mestre dianteiro).

- Bomba d'água (rotor e tampa) (`arref.bomba`) × Kit da tampa da embreagem (conjunto) preto fosco (`u15.1`): 6,7 mm

**O corpo do cilindro mestre encosta no tubo direito do garfo: está perto demais do meio da moto.** Espera: P112 (tampa da bomba de água e cilindro mestre dianteiro).

- Cilindro mestre dianteiro (com reservatório) (`freio.d.cilindro_mestre`) × Garfo invertido (dois tubos) (`garfo.tubos`): 11,7 mm

## Folga de desenho (7)

**Mecanismo de troca da página do câmbio junto da bomba, do filtro e da embreagem: os dois lados têm lugar suposto, e a sobra é menor que a faixa deles.**

- Cesta da embreagem com a engrenagem primária movida (72 dentes) (`embreagem.cesta`) × Alavanca de troca (conjunto do eixo) (`p10.10`): 2,7 mm
- Bomba de óleo (trocoidal) (`oleo.bomba`) × Alavanca de troca (conjunto do eixo) (`p10.10`): 1,4 mm
- Engrenagem da bomba de óleo (`oleo.engrenagem_bomba`) × Alavanca de troca (conjunto do eixo) (`p10.10`): 2,3 mm
- Filtro de óleo (papel) (`oleo.filtro`) × Alavanca de troca (conjunto do eixo) (`p10.10`): 1,8 mm
- Filtro de óleo (papel) (`oleo.filtro`) × Trinco do tambor (conjunto) (`p11.17`): 1,4 mm

**Ponta do eixo junto da tampa do magneto, desenhada redonda e sem o recorte do câmbio; as duas larguras são supostas.**

- Eixo de entrada do câmbio com 6 engrenagens (`cambio.eixo_entrada`) × Tampa do magneto (`eletrica.tampa_magneto`): 3,4 mm
- Tampa do magneto (`eletrica.tampa_magneto`) × Passagem ao câmbio (carcaça esquerda) (`oleo.galeria_cambio`): 2,3 mm

## Encaixe de montagem (84)

**A peça de dentro é presa na de fora: a forma simples é maciça, sem o furo.**

- Coluna de direção (eixo que gira dentro do quadro) (`direcao.coluna`) × Mesa inferior (`direcao.mesa_inferior`): 12 mm
- Coluna de direção (eixo que gira dentro do quadro) (`direcao.coluna`) × Mesa superior (`direcao.mesa_superior`): 12 mm
- Mesa inferior (`direcao.mesa_inferior`) × Garfo invertido (dois tubos) (`garfo.tubos`): 23,4 mm
- Mesa superior (`direcao.mesa_superior`) × Garfo invertido (dois tubos) (`garfo.tubos`): 22,4 mm
- Guidão (semiguidões) e mesa (`direcao.guidao`) × Garfo invertido (dois tubos) (`garfo.tubos`): 19,3 mm
- Mesa superior (`direcao.mesa_superior`) × Chave de ignição (`p39.18`): 6,4 mm
- Garfo invertido (dois tubos) (`garfo.tubos`) × Eixo dianteiro (`roda.d.eixo`): 15,1 mm

**O comando abraça o guidão; a forma simples é maciça, sem o furo.**

- Guidão (semiguidões) e mesa (`direcao.guidao`) × Cilindro mestre dianteiro (com reservatório) (`freio.d.cilindro_mestre`): 10,6 mm
- Guidão (semiguidões) e mesa (`direcao.guidao`) × Comando do lado esquerdo (`p39.19`): 13,8 mm
- Guidão (semiguidões) e mesa (`direcao.guidao`) × Comando do lado direito (`p39.20`): 13,4 mm

**O cabo entra no punho ou na polia que ele puxa.**

- Guidão (semiguidões) e mesa (`direcao.guidao`) × Cabo do acelerador (`injecao.cabo_acelerador`): 5,4 mm
- Cabo do acelerador (`injecao.cabo_acelerador`) × Comando do lado direito (`p39.20`): 13,6 mm
- Cabo do acelerador (`injecao.cabo_acelerador`) × Corpo de borboleta (`injecao.corpo_borboleta`): 1,7 mm
- Manete da embreagem com suporte (conjunto) (`p39.11`) × Cabo da embreagem (`p48.2`): 2,4 mm

**Interruptor encaixado no suporte da manete.**

- Cilindro mestre dianteiro (com reservatório) (`freio.d.cilindro_mestre`) × Interruptor do freio dianteiro (`p34.9`): 1,7 mm
- Interruptor da embreagem (6 A, com diodo) (`p39.13`) × Comando do lado esquerdo (`p39.19`): 0,4 mm

**O fio entra no conector, no borne ou no furo de passagem da outra peça.**

- Cabo de carga (regulador → fusível → bateria +) (`eletrica.cabo_carga`) × Regulador/retificador (`eletrica.regulador`): 2,6 mm
- Cabo de carga (regulador → fusível → bateria +) (`eletrica.cabo_carga`) × Relé de partida (com o fusível principal) (`eletrica.rele_partida`): 6,6 mm
- Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`) × Regulador/retificador (`eletrica.regulador`): 1,9 mm
- Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`) × Tampa do magneto (`eletrica.tampa_magneto`): 3,1 mm
- Estator do alternador (bobina de carga) (`eletrica.estator`) × Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`): 0,5 mm

**Os dois fios se juntam na emenda ou no mesmo conector.**

- Cabo de carga (regulador → fusível → bateria +) (`eletrica.cabo_carga`) × Chicote principal e caixa de fusíveis (`eletrica.chicote`): 5,5 mm
- Cabo de carga (regulador → fusível → bateria +) (`eletrica.cabo_carga`) × Fios do estator (3 fases, amarelos) (`eletrica.fios_estator`): 2,7 mm

**A mangueira entra no terminal, no cotovelo ou na presilha.**

- Parafuso banjo e arruelas de cobre (`freio.d.banjo`) × Mangueira: unidade ABS → pinça (`freio.d.mangueira_abs_pinca`): 2,2 mm
- Mangueira: unidade ABS → pinça (`freio.d.mangueira_abs_pinca`) × Presilha da mangueira e do cabo do sensor (`freio.d.presilha`): 5,9 mm
- Parafuso banjo (pinça traseira) (`freio.t.banjo`) × Mangueira: unidade ABS → pinça traseira (`freio.t.mangueira_abs_pinca`): 1,4 mm
- Cilindro mestre traseiro (com haste) (`freio.t.cilindro_mestre`) × Mangueira: cilindro mestre traseiro → unidade ABS (`freio.t.mangueira_mestre_abs`): 1,3 mm
- Cilindro mestre traseiro (com haste) (`freio.t.cilindro_mestre`) × Reservatório do freio traseiro (`freio.t.reservatorio`): 4,3 mm

**Parafuso rosqueado na orelha do garfo, que a forma simples desenha sem o furo.**

- Parafusos da pinça (2) (`freio.d.parafusos_pinca`) × Garfo invertido (dois tubos) (`garfo.tubos`): 4,6 mm

**Engrenagem primária montada na ponta do virabrequim, junto com a roda da corrente do comando.**

- Virabrequim (manivela de 24,5 mm) (`motor.virabrequim`) × Engrenagem primária do virabrequim (22 dentes) (`trans.primaria_motora`): 9,3 mm
- Roda dentada do virabrequim (`p07.8`) × Engrenagem primária do virabrequim (22 dentes) (`trans.primaria_motora`): 3,8 mm

**Dentes engrenados; o alívio da malha entra poucos décimos.**

- Cesta da embreagem com a engrenagem primária movida (72 dentes) (`embreagem.cesta`) × Engrenagem da bomba de óleo (`oleo.engrenagem_bomba`): 0,9 mm
- Cesta da embreagem com a engrenagem primária movida (72 dentes) (`embreagem.cesta`) × Engrenagem primária do virabrequim (22 dentes) (`trans.primaria_motora`): 1,1 mm

**A corrente passa em volta da roda dentada; aqui ela é um tubo, sem elos.**

- Coroa (40 dentes) (`trans.coroa`) × Corrente 520 com retentores (O-ring) (`trans.corrente`): 3,6 mm
- Corrente 520 com retentores (O-ring) (`trans.corrente`) × Pinhão (14 dentes) (`trans.pinhao`): 4,3 mm

**Pino do garfo dentro do rasgo do tambor, e garfo dentro do rasgo da engrenagem.**

- Tambor seletor (conjunto) (`p09.1`) × Garfo seletor da saída (2 peças) (`p09.8`): 3 mm
- Eixo de entrada do câmbio com 6 engrenagens (`cambio.eixo_entrada`) × Garfo seletor da entrada (`p09.7`): 0,4 mm

**Peças da embreagem montadas no estriado do eixo ou uma sobre a outra.**

- Eixo de entrada do câmbio com 6 engrenagens (`cambio.eixo_entrada`) × Cubo central da embreagem (`u17.9`): 1,3 mm
- Eixo de entrada do câmbio com 6 engrenagens (`cambio.eixo_entrada`) × Porca do cubo (`p18.13`): 1,7 mm
- Discos de aço (5) (`u17.7`) × Cubo central da embreagem (`u17.9`): 0,3 mm
- Molas da embreagem (3) (`u17.10`) × Cubo central da embreagem (`u17.9`): 0,2 mm
- Mola anti-trepidação e assento (`u17.16`) × Cubo central da embreagem (`u17.9`): 0,2 mm
- Rolamento do acionador (`p18.14`) × Placa levantadora (`u17.8`): 0,1 mm
- Haste do acionador (`p16.6`) × Kit da tampa da embreagem (conjunto) preto fosco (`u15.1`): 2,2 mm

**O platô aperta o primeiro disco de fricção: as faces se encostam, e o alívio da malha entra décimos.**

- Discos de fricção (6) (`embreagem.discos`) × Platô da embreagem (`u17.5`): 0,2 mm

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

- Pistão (Ø72 mm) (`motor.pistao`) × Kit de anéis do pistão (`p06.2`): 0,1 mm
- Rotor do magneto (volante) (`eletrica.rotor`) × Corpo da embreagem de partida (`p23.9`): 0,4 mm
- Borboleta (válvula do acelerador) (`injecao.borboleta`) × Corpo de borboleta (`injecao.corpo_borboleta`): 0,2 mm
- Corpo de borboleta (`injecao.corpo_borboleta`) × Injetor de combustível (`injecao.injetor`): 0,2 mm
- Corpo da pinça (flutuante) (`freio.d.pinca`) × Pistões da pinça (2) (`freio.d.pistoes`): 0,3 mm
- Pino das pastilhas (`freio.d.pino`) × Travas do pino (snap pins) (`freio.d.travas`): 0,2 mm
- Disco do freio traseiro (230 mm) (`freio.t.disco`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 0,3 mm
- Rolamento de esferas do cubo (`p33.3`) × Roda dianteira (aro de liga de 5 raios em Y + pneu 100/80-17) (`roda.d`): 0,3 mm
- Rolamento de esferas (cubo, lado esquerdo) (`p36.3`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 0,3 mm
- Rolamento de esferas (cubo, lado direito) (`p36.4`) × Roda traseira (aro de liga de 5 raios em Y + pneu) (`roda.t`): 0,5 mm
- Sensor de velocidade da roda traseira (`abs.sensor_t`) × Pinça traseira (flutuante, 1 pistão) (`freio.t.pinca`): 0,2 mm

**No eixo da roda: o eixo passa por dentro; a folga é de décimos.**

- Espaçador do esticador da corrente (`p28.13`) × Eixo da roda traseira (`roda.t.eixo`): 0,3 mm
- Espaçador do acoplamento (`p36.15`) × Eixo da roda traseira (`roda.t.eixo`): 0,3 mm
- Espaçador I (`p36.20`) × Eixo da roda traseira (`roda.t.eixo`): 0,2 mm

**Pivô e parafuso do amortecedor montados na balança.**

- Parafuso com soquete M10 × 1,25 × 55 (`p28.2`) × Balança (`quadro.balanca`): 0,5 mm
- Luva (`p28.4`) × Rolamento de agulhas (`p28.5`): 0,2 mm
- Rolamento de agulhas (`p28.5`) × Balança (`quadro.balanca`): 0 mm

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
