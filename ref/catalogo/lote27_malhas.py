"""Lote 27 (P81): liga as fichas do catálogo às malhas que o site já tem (lab/public/pecas/detalhado/), sistema por sistema.

Uso: python3 ref/catalogo/lote27_malhas.py  (idempotente). Antes: lote28_codigos.py e lote29_codigos.py. Depois: cd lab && GERAR=1 npx vitest run test/fichas-malhas.test.ts
(tira das malhas o modelo simples das peças que não tinham um, em dados/simples-da-malha.json, e a lista malha → ficha em
docs/lotes/malhas-fichas-p81.md).

Cada linha: ficha, malhas, e `de` quando é a mesma peça com outra ficha (usa o modelo simples daquela). As que já têm modelo simples
ficam com ele; as outras ganham um em L1. O nível de quem já tinha nível não muda.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
E = lambda *n: [f"{x}_{s}" for x in n for s in ("adm", "esc")]
S = {}          # arquivo -> (rota, texto do link, origem, nota)
S["valv-"] = ("F5-TREM/valvulas", "Ver funcionando", "ref/blender/valv_ug2.py (Blender 4.2), P49: as mesmas peças da página das válvulas", "Forma pelas fotos do manual de serviço e pelas pranchas; o que a página das válvulas lista como suposto vale aqui. Nada medido.")
S["cambio-"] = ("F5-TREM/cambio", "Ver funcionando", "ref/blender/cambio_ug2.py (Blender 4.2), P48: as mesmas peças da página do câmbio", "Forma pelas fotos do manual de serviço e pelas pranchas; a escala vem da distância entre os eixos, que é suposta. Nada medido.")
S["freio-d-"] = ("F5", "Ver funcionando", "ref/blender/freio_d_ug2.py (Blender 4.2), P38: as mesmas peças da página do freio dianteiro", "Forma pelas fotos dos anúncios e pelas pranchas 32 e 33 da UG2; a escala da pinça e das pastilhas e todo o interior são supostos. Nada medido.")
S["freio-t-"] = ("F5-FREIOT", "Ver funcionando", "ref/blender/freio_t_ug2.py (Blender 4.2), P39: as mesmas peças da página do freio traseiro", "Forma pelas fotos dos anúncios e pelas pranchas 35 e 36 da UG2; as escalas e o interior são supostos. Nada medido.")
RODA = "Forma pelas fotos dos anúncios, com o inventário de um juiz sem contexto (docs/lotes/p86-inventario-{}.md); a escala vem do aro de 17 polegadas, e o interior do cubo é suposto. Nada medido."
S["susp-t-roda"] = ("F5-SUSPT", "Ver funcionando", "ref/blender/roda_t_ug2.py (Blender 4.2), P86: a mesma roda das páginas da suspensão traseira e do trem de força", RODA.format("traseira"))
S["roda-d"] = ("F5", "Ver funcionando", "ref/blender/roda_d_ug2.py (Blender 4.2), P86: a mesma roda da página do freio dianteiro", RODA.format("dianteira"))
S["susp-t-"] = ("F5-SUSPT", "Ver funcionando", "ref/blender/susp_t_ug2.py (Blender 4.2), P40: as mesmas peças da página da suspensão traseira", "Forma pelas fotos do amortecedor e pelos desenhos da balança; larguras, espessuras e o interior são supostos. Nada medido.")
S["arref-"] = ("F5-ARREF", "Ver funcionando", "ref/blender/arref_ug2.py (Blender 4.2), P42: as mesmas peças da página do arrefecimento", "Forma pelas fotos do radiador e do manual de serviço; a escala vem da largura do núcleo. Nada medido.")
S["oleo-"] = ("F5-OLEO", "Ver funcionando", "ref/blender/oleo_ug2.py (Blender 4.2), P41: as mesmas peças da página da lubrificação", "Forma pelas fotos do manual de serviço; a escala vem do rotor de 32 mm, que é suposto. Nada medido.")
S["inj-"] = ("F5-INJ", "Ver funcionando", "ref/blender/inj_ug2.py (Blender 4.2), P45: as mesmas peças da página da injeção", "Forma pelas fotos do manual da FI ABS; as escalas são supostas. Nada medido.")
S["elet-"] = ("F5-ELET", "Ver funcionando", "ref/blender/elet_ug2.py (Blender 4.2), P46: as mesmas peças da página da elétrica", "Forma pelas fotos dos manuais e dos anúncios; o rotor, as espessuras e o interior são supostos. Nada medido.")
S["partida-"] = ("F5-ELET/partida", "Ver funcionando", "ref/blender/partida_ug2.py (Blender 4.2), P54: as mesmas peças da página da partida", "Forma pelas fotos do manual de serviço e pela prancha 21 da UG2; dentes, módulos e distâncias são supostos. Nada medido.")

T = []
arq = None
def a(nome): global arq; arq = nome
def f(ficha, malhas, de=None, **x): T.append(dict(ficha=ficha, arquivo=arq, malhas=malhas.split() if isinstance(malhas, str) else malhas, de=de, **x))
def g(ficha, de, **x): m = next(t for t in T if t["ficha"] == de); T.append(dict(ficha=ficha, arquivo=m["arquivo"], malhas=m["malhas"], de=de, **x))

# ---- 1. Válvulas e motor
a("valv-valvulas")
f("p04.1", E("retentores")); f("p04.2", "valvulas_adm"); f("p04.3", "valvulas_esc")
for s, i in (("adm", "p04.4"), ("esc", "p04.5")): f(i, [f"{x}_{s}" for x in ("balancim", "rolete", "pino_rolete", "parafusos", "porcas")])
f("p04.6", E("eixo_balancim")); f("u3.7", "placa_trava", nota="Contorno lido na prancha 3 da UG2, com a perspectiva desfeita pelos dois eixos dos balancins; a espessura é suposta, e a mancha clara entre os furos, que pode ser relevo, não foi desenhada. Juízes às cegas: 3,2 de 5, abaixo da meta de 3,5, porque a única referência é um desenho pequeno e borrado. Nada medido.")
f("u3.8", "parafusos_placa", nota="São dois. O M6 vem do nome da peça; o comprimento e a forma da cabeça são lidos na prancha, sem o encaixe da chave, que ela não mostra. Nada medido.")
f("p04.9", E("travas", "travasb")); f("p04.10", E("molas", "pratos", "assentos", "retentores")); f("p04.12", E("arruelas"), nota="A malha traz também a arruela ondulada (p04.11), que fica entre as duas lisas de cada eixo."); f("p04.11", E("arruelas"), nota="A ondulada é a do meio; a malha traz também as duas lisas de cada eixo (p04.12).")
a("valv-avulsas")
SO_UG2 = "Ver a da UG2 no lugar"
f("p04.7", "placa_carburada", texto=SO_UG2, nota="É a placa da carburada, pela foto do manual de serviço (p. 5-19). A página das válvulas mostra a da UG2 (u3.7), que é outra peça. Nada medido.")
f("p04.8", "parafuso_carburada", texto=SO_UG2, nota="É o parafuso único da carburada, em pé sobre a torre. A UG2 usa dois M6 deitados (u3.8). Nada medido.")
f("u4.3", "placa_guia", texto="Ver a corrente e as guias", nota="Forma lida na prancha 4 da UG2: pontas planas, meio em arco e duas abas em lados opostos. O tamanho, a espessura e o sentido do arco são supostos. A página das válvulas não a mostra, porque o lugar dela no motor não foi confirmado. Juízes às cegas: 3,0 de 5, abaixo da meta de 3,5, porque a única referência é um desenho pequeno e borrado. Nada medido.")
a("valv-motor")
f("p01.1", "tampa"); g("u1.3", "p01.1"); f("u2.4", "cabecote torre_esquerda torre_direita"); f("motor.pistao", "pistao pino_pistao", nota="O código 36JL0007 é de um kit, com cilindro, pistão, anéis e pino; aqui aparecem só o pistão e o pino. Na UG2, o pistão montado sozinho é o da ficha u5.2."); f("u5.2", "pistao pino_pistao aneis", de="motor.pistao"); f("u5.3", "pino_pistao")
f("p06.2", "aneis"); f("motor.biela", "biela"); f("motor.virabrequim", "virabrequim", nota="O código é de um kit, que traz também a biela montada; aqui aparece só o virabrequim.")
a("valv-comando"); f("p05.13", "tampa_tensor"); f("p07.8", "roda_virabrequim"); g("u6.9", "p07.8")
# ---- 2. Câmbio
a("cambio-entrada")
f("cambio.eixo_entrada", "eixo_entrada arruela_e1 bucha_e6 e6 garras_e6 arr_e6 trava_e6 e34 garras_e4 garras_e3 e5 arr_e5 trava_e5 e2 arruela_e2"); f("p08.2", "eixo_entrada")
f("p08.3", "arruela_e1"); f("p08.4", "bucha_e6", nota="Das duas buchas do código, aparece a da 6ª; na página do câmbio, a da 2ª é um pouco mais curta."); f("p08.5", "e6 garras_e6"); f("p08.6", "arr_e6 arr_e5"); g("u7.5", "p08.6", nota="São quatro na UG2, iguais: aparecem as duas do eixo de entrada. O nome da peça traz a medida de verdade (16 × 26 × 1 mm); a do desenho é suposta e saiu maior."); f("p08.7", "trava_e6 trava_e5")
f("p08.8", "e34 garras_e4 garras_e3"); f("p08.9", "e5"); f("p08.10", "e2"); f("p08.11", "arruela_e2")
a("cambio-saida")
f("cambio.eixo_saida", "eixo_saida arruela_s1 bucha_s1 s1 s6 garras_s6d garras_s6e trava_s4 arr_s4 s4 arr_s3 s3 arr_s3b trava_s3 s5 garras_s5d garras_s5e trava_s2 bucha_s2 s2 arruela_s2 trava_s2b"); f("p08.13", "eixo_saida"); g("u7.11", "p08.13"); f("p08.14", "trava_s2b"); f("p08.16", "s2"); g("u7.14", "p08.16"); f("p08.17", "trava_s4 trava_s3"); f("p08.18", "s5 garras_s5d garras_s5e"); g("u7.15", "p08.18"); f("p08.19", "arr_s4 arr_s3b"); f("p08.20", "s3"); g("u7.16", "p08.20")
f("p08.21", "arr_s3"); f("p08.15", "arruela_s2"); g("u7.13", "p08.15", nota="O nome da peça traz a medida de verdade (20,2 × 27 × 1 mm); a do desenho é suposta e saiu maior."); f("p08.22", "s4"); f("p08.23", "s6 garras_s6d garras_s6e"); g("u7.19", "p08.23"); f("p08.24", "bucha_s1"); f("p08.25", "s1"); f("p08.26", "arruela_s1"); g("u7.22", "p08.26"); f("p08.27", "anel_o"); f("p08.28", "colar")
f("trans.pinhao", "pinhao", nota="No desenho, o passo dos dentes é de 12,7 mm; o da corrente 520 é de 15,875 mm. Por isso este pinhão sai menor que o da moto (P82). Nada medido."); f("p08.30", "placa_pinhao"); g("u7.26", "p08.30"); f("p08.31", "parafusos_pinhao")
a("cambio-seletor")
f("p09.1", "tambor luva_tambor"); f("p09.5", "estrela"); f("p09.6", "parafuso_estrela"); f("p09.7", "garfo_34"); f("p09.8", "garfo_5 garfo_6"); g("u8.8", "p09.8"); f("p09.9", "varao_entrada"); f("p09.10", "varao_saida"); f("p09.11", "mola_varao_1 mola_varao_2")
a("cambio-troca")
f("p11.15", "pino_trinco"); f("p11.17", "braco_trinco rolete"); f("p11.19", "mola_trinco"); f("p10.10", "eixo_troca chapa_troca garra pino_retorno mola_garra mola_retorno perna_1 perna_2"); g("u9.11", "p10.10"); f("p10.11", "mola_garra"); f("p10.12", "mola_retorno perna_1 perna_2"); g("u9.14", "p10.12")
f("p10.1", "pedal"); g("u9.1", "p10.1"); f("u9.7", "pedal borracha_pedal tirante braco_externo"); f("p10.2", "braco_externo"); g("u9.2", "p10.2"); f("p10.3", "borracha_pedal"); f("p10.4", "tirante"); g("u9.3", "p10.4"); f("p10.14", "pino_pedal")
# ---- 3. Freios
a("freio-d-pinca")
f("freio.d.pinca", "metade_pistoes metade_roda parafuso_metades_0 parafuso_metades_1", nota="O código é o da pinça inteira, com pistões, pastilhas e suporte; aqui aparece só o corpo."); f("freio.d.pistoes", "pistao_0 pistao_1", nota="O código é de um kit, que traz também as vedações; aqui aparece só o par de pistões."); f("p35.7", "vedador_0 vedador_1 guarda_po_0 guarda_po_1 capa_0 capa_1", nota="O kit traz também a capa do sangrador, que não está nesta malha."); f("freio.d.suporte", "suporte guia_0 guia_1 arruela_0 arruela_1"); f("p35.4", "capa_0 capa_1")
f("freio.d.pastilha_pistao", "pastilha_pistao_placa pastilha_pistao_atrito", nota="O código é o do jogo, com as duas pastilhas; aqui aparece uma."); f("freio.d.pastilha_fixa", "pastilha_fixa_placa pastilha_fixa_atrito", nota="O código é o do jogo, com as duas pastilhas; aqui aparece uma."); f("freio.d.pino", "pino"); f("freio.d.travas", "trava"); f("freio.d.mola", "mola"); f("freio.d.sangrador", "sangrador"); f("freio.d.banjo", "banjo")
a("freio-d-disco"); f("freio.d.disco", "pista aranha"); f("abs.fonica_d", "fonica_d", nota="Forma, número de janelas e raio pelas fotos da peça usada (ChapaMotoParts 00531575), com a perspectiva desfeita; a espessura é suposta. Nada medido.")
f("p33.6", [f"parafuso_disco_d_{i}" for i in range(5)], nota="Cinco no desenho, um por furo do disco e da roda fônica das fotos; o catálogo da UG2 diz 6. Ressalto, rosca e encaixe Torx pela foto, em proporção (a rosca é de sulcos, sem hélice); comprimento da rosca suposto. Juízes sem contexto: 3,25, abaixo da meta de 3,5. Nada medido.")
f("abs.sensor_d", "sensor_d parafuso_sensor_d", nota="Fica num bojo do pé do garfo, à frente do eixo, visto nas fotos dos garfos usados. Tamanho em proporção; o cabo é um traço simples. Juízes sem contexto: 2,75, abaixo da meta de 3,5, porque a cabeça dele é pequena demais nas fotos. Nada medido.")
a("freio-d-mestre")
f("freio.d.cilindro_mestre", "corpo_mestre tampa pistao_mestre labio_0 labio_1 mola_mestre bracadeira parafuso_bracadeira_0 parafuso_bracadeira_1 saida_mangueira"); f("freio.d.manete", "manete"); f("p34.2", "pivo"); f("p34.6", "tampa"); f("p34.13", "parafuso_bracadeira_0 parafuso_bracadeira_1"); g("u32.13", "p34.13")
f("p34.14", "pistao_mestre labio_0 labio_1 mola_mestre"); g("u32.14", "p34.14"); f("p34.15", "bracadeira"); g("u32.15", "p34.15")
a("freio-t-pinca")
f("freio.t.pinca", "corpo_pinca mola chapinha suporte inserto_suporte arruela_eixo guia_0 coifa_guia guia_1 capa_guia sanfona", nota="O código é o da pinça inteira; o pistão, as vedações e as pastilhas têm ficha própria."); f("freio.t.pistao", "pistao", nota="O código é de um kit, que traz também as vedações; aqui aparece só o pistão."); f("p37.12", "vedador guarda_po"); f("freio.t.pastilha_pistao", "pastilha_pistao_placa pastilha_pistao_atrito", nota="O código é o do jogo, com as duas pastilhas; aqui aparece uma."); f("freio.t.pastilha_fixa", "pastilha_fixa_placa pastilha_fixa_atrito", nota="O código é o do jogo, com as duas pastilhas; aqui aparece uma.")
f("freio.t.pino", "pino trava_0 trava_1"); f("freio.t.sangrador", "sangrador"); f("p37.9", "capa_sangrador"); f("freio.t.banjo", "banjo")
a("freio-t-disco"); f("freio.t.disco", "disco miolo_disco", nota="Refeito na P87 pela foto da peça usada (ChapaMotoParts 00515315): redondo, 36 furos, miolo preto com seis abas. Escala pela borda de 230 mm. Nada medido."); f("p36.17", [f"parafuso_disco_{i}" for i in range(6)]); g("u34.19", "p36.17"); f("abs.fonica_t", "fonica_t", nota="Forma, número de janelas e raio pelas fotos das peças usadas (ChapaMotoParts 00531576 e 00515442); a escala vem das três orelhas do cubo, e a espessura é suposta. Nada medido.")
f("u34.21", [f"parafuso_fonica_{i}" for i in range(3)])
a("freio-t-pinca"); f("abs.sensor_t", "sensor_t parafuso_sensor_t", nota="Fica no furo do suporte da pinça, que a foto da JR131883 mostra. Tamanho em proporção ao furo; o cabo é um traço simples. Juízes sem contexto: 2,75, abaixo da meta de 3,5, porque a cabeça dele é pequena demais nas fotos. Nada medido.")
a("freio-t-mestre")
f("freio.t.cilindro_mestre", "corpo_mestre cotovelo bracadeira_mestre banjo_mestre pistao_mestre labio_0 labio_1 mola_mestre haste coifa_haste pino_garfo"); f("p37.17", "pistao_mestre labio_0 labio_1 mola_mestre"); g("u35.17", "p37.17"); f("p37.14", "pino_garfo"); g("u35.14", "p37.14")
f("freio.t.pedal", "pedal"); g("u36.1", "freio.t.pedal"); f("p38.2", "parafuso_pedal"); g("u36.6", "p38.2"); f("p38.3", "eixo_pedal"); g("u36.3", "p38.3"); f("p38.9", "mola_pedal")
a("freio-t-avulsas")
f("p37.16", "contrapino_novo", nota="Contrapino novo, com as pernas ainda juntas; montado, elas se abrem em volta do pino, como na página do freio traseiro. Fio de 2 mm e comprimento de 15 mm são supostos. Nada medido."); g("u35.16", "p37.16")
f("p37.19", "presilha", nota="Forma lida na foto da prancha 39 do catálogo de 2019: dois grampos em C numa peça só. O tamanho é suposto, e a página do freio traseiro não a mostra, porque o lugar exato na mangueira não foi confirmado. Nada medido.")
a("freio-t-reserva"); f("freio.t.reservatorio", "copo_reserva", nota="Só o copo, que é a peça deste código; a tampa (p37.20) e a mangueira (p37.6) têm código próprio."); f("p37.20", "tampa_reserva"); f("p37.21", "copo_reserva tampa_reserva"); g("u35.20", "p37.21")
# ---- 4. Suspensão traseira
a("susp-t-amortecedor"); f("p28.1", "corpo tampa_reservatorio pistao_flutuante bucha_borracha_baixo bucha_aco_baixo tubo anel_mola guia_haste mola haste pistao vedacao_pistao batente prato olhal_cima bucha_borracha_cima bucha_aco_cima")
a("susp-t-balanca"); CARACOL = "Forma pelas fotos do anúncio (JL122001-esticador-ml-1 e -2): caracol com 50 riscos, números pares e garra; o mesmo desenho da casca (ref/blender/esticador_corrente.py). Montagem pela nota de treinamento da FI (p. 30 do PDF) e pelas fotos do giro. São supostos o tamanho (proporção de foto de anúncio), a espessura, a fundura dos riscos, o lado da dobra da garra e a marca 10 no pino. Nada medido."
f("quadro.balanca", "balanca suporte_amortecedor chapa_ponta_e chapa_ponta_d"); f("p28.2", "parafuso_baixo", nota="São dois iguais; aparece o de baixo."); f("p28.4", "luva_e luva_d"); f("p28.5", "rolamento_e rolamento_d"); f("p28.7", "tampa_ponta_e tampa_ponta_d"); f("p28.8", "esticador_e", nota=CARACOL); f("p28.9", "esticador_d", nota=CARACOL); f("p28.10", "protetor_corrente")
f("p28.13", "calco_esticador_e calco_esticador_d", nota="Forma pela prancha 26 da UG2, que o desenha do lado de dentro do braço; as fotos da moto não o mostram por fora. Tamanho e janela supostos. Nada medido."); f("p28.14", "espacador_central"); f("p28.17", "eixo_pivo"); f("p28.18", "tampa_pivo_e tampa_pivo_d"); f("p28.19", "porca_pivo"); g("u26.19", "p28.19"); f("roda.t.eixo", "eixo_roda"); f("p36.15", "espacador_roda_e"); f("p36.20", "espacador_roda_d", nota="Fica por fora, encostado no braço da balança. Os dois espaçadores do lado do disco repartem o vão na proporção do desenho da prancha (1 para 1,4); o vão é suposto. Nada medido.")
f("p36.21", "espacador_roda_d2", nota="Fica junto do cubo, por dentro do espaçador I. Os dois repartem o vão na proporção do desenho da prancha (1 para 1,4); o vão é suposto. Nada medido.")
a("susp-t-roda"); ISO = "Tamanho de norma (série ISO), pelo nome da peça no catálogo da UG2; esferas e gaiola não são desenhadas. A profundidade no cubo é suposta."
f("p36.4", "rolamento_t_dir", nota=ISO); g("u34.16", "p36.4", nota=ISO); f("p36.3", "rolamento_t_esq", nota=ISO); f("p36.5", "luva_t", nota="Só o tubo que separa os dois rolamentos; o comprimento é o vão entre os alojamentos, suposto. Nada medido.")
f("roda.t", "pneu aro aro_usinado", nota="O código JL131209 é só o do aro; o pneu é a ficha p32.5. As fotos são da roda da UG2 (JR131246)."); f("u30.4", "aro aro_usinado"); f("p32.5", "pneu", nota="Forma simples, com sulcos desenhados por alto; o tamanho vem do código 130/70-17.")
a("roda-d"); f("p33.3", "rolamento_d_dir rolamento_d_esq", nota=ISO); g("u31.3", "p33.3", nota=ISO + " São dois; o mesmo código serve também ao lado da coroa na roda traseira."); f("p33.2", "luva_d", nota="Tubo que separa os dois rolamentos; o comprimento é o vão entre os alojamentos, suposto. Nada medido.")
f("p33.4", "retentor_d", nota="Forma simples; fica por fora do rolamento do lado do disco, como na prancha 31 da UG2. Nada medido."); f("u31.10", "espacador_d", nota="Forma pela prancha 31 da UG2, com a aba do lado do garfo; medidas supostas. Nada medido.")
f("roda.d", "pneu_d aro_d face_usinada_d valvula_d bico_valvula_d rolamento_d_dir rolamento_d_esq bucha_d", nota="O código é o da roda sem pneu; o pneu tem ficha própria."); f("p32.3", "aro_d", nota="As fotos são da roda da UG2 (JR131040); se o aro da carburada é igual, não foi conferido."); f("p32.1", "pneu_d", nota="Forma simples, com sulcos desenhados por alto; o tamanho vem do código 100/80-17."); f("p32.2", "valvula_d bico_valvula_d", nota="Aparece a da roda dianteira; a traseira usa uma igual.")
# ---- 5. Arrefecimento
a("arref-radiador")
f("arref.radiador", "tubos aletas chapa_e chapa_d tanque_e tanque_d travessa_cima travessa_baixo cinta_e bico_entrada bico_saida"); f("p15.32", "tubos aletas"); f("arref.tampa", "tampa_pressao"); f("arref.ventoinha", "moldura pas motor_ventoinha"); f("arref.reservatorio", "reservatorio tampa_reservatorio"); f("p15.18", "tampa_reservatorio"); f("p15.23", "parafuso_reservatorio_1 parafuso_reservatorio_2"); f("arref.mangueira_reservatorio", "mangueira_ladrao"); g("u14.33", "arref.mangueira_reservatorio"); f("p15.25", "mangueira_respiro"); g("u14.34", "p15.25")
a("arref-termostato"); f("arref.termostato", "corpo_termostato valvula mola mola_ponta vedacao_termostato"); g("u2.11", "arref.termostato"); f("p03.12a", "vedacao_termostato"); f("arref.tampa_termostato", "tampa_termostato")
a("arref-bomba"); f("arref.bomba", "rotor pas_rotor eixo_bomba porca tampa_bomba", nota="O código JG601013 é só o do rotor; as outras peças têm ficha própria."); f("u12.11", "rotor pas_rotor"); f("p13.6", "porca"); f("p13.12", "tampa_bomba"); g("u12.12", "p13.12"); f("p13.14", [f"parafuso_bomba_{i}" for i in range(1, 6)]); g("u12.14", "p13.14"); f("p13.17", "parafuso_dreno")
a("arref-mangueiras")
f("arref.mangueira_termostato_radiador", "mangueira_quente"); f("arref.mangueira_radiador_t", "mangueira_fria"); f("arref.mangueira_derivacao", "mangueira_derivacao"); g("u14.11", "arref.mangueira_derivacao"); f("arref.tubo_t", "tubo_t"); f("p15.7", "abracadeira_mangueira_fria_1", nota="São duas, nas mangueiras quente e fria, do lado do radiador; aparece a da fria."); f("u14.8", "abracadeira_mangueira_quente_1"); f("p15.11", "abracadeira_mangueira_derivacao_1", nota="Lugar da prancha 14 da UG2: na derivação, junto do termostato. Na da carburada o mesmo código aparece também na mangueira quente."); f("u14.12", "abracadeira_mangueira_fria_2 abracadeira_mangueira_derivacao_2"); f("p15.8", "abracadeira_mangueira_fria_2", nota="São duas; a prancha 15 da carburada só mostra esta, onde a mangueira do radiador entra no tubo em T."); f("p15.14", "parafuso_t_1 parafuso_t_2")
# ---- 6. Óleo
a("oleo-bomba")
f("oleo.bomba", "corpo_bomba rotor_fora rotor_dentro engrenagem_bomba trava pistao_alivio mola_alivio arruela_alivio parafuso_1 parafuso_2 parafuso_3 guia_1 guia_3"); f("oleo.valvula_alivio", "pistao_alivio mola_alivio arruela_alivio", nota="O código é o da bomba inteira (JU571000)."); f("oleo.engrenagem_bomba", "engrenagem_bomba", nota="O código é o da bomba inteira (JU571000). Na UG2 a engrenagem tem código próprio, na ficha u13.3."); g("u13.3", "oleo.engrenagem_bomba"); f("u13.2", "rotor_dentro")
f("p14.2", "trava"); g("u13.4", "p14.2"); f("p14.3", "guia_1 guia_3"); f("p14.4", "parafuso_1 parafuso_2 parafuso_3")
a("oleo-filtro"); f("oleo.filtro", "papel boca_filtro tampa_boca_filtro tampa_cega_filtro"); f("oleo.tampa_filtro", "tampa_filtro"); g("u10.26", "oleo.tampa_filtro"); f("p11.25", "anel_filtro"); f("p11.27", "parafuso_filtro_1 parafuso_filtro_2"); g("u10.27", "p11.27")
a("oleo-tela"); f("oleo.tela", "gaiola_tela malha_tela"); g("u11.14", "oleo.tela"); f("oleo.tampa_tela", "tampa_tela")
a("oleo-motor"); f("trans.primaria_motora", "engrenagem_motor", nota="O código da UG2 é de um kit, com esta engrenagem e a da cesta da embreagem."); g("p07.14", "trans.primaria_motora")
# ---- 7. Injeção
a("inj-injetor"); f("injecao.injetor", "inj_placa inj_sede inj_tubo inj_agulha inj_mola inj_nucleo inj_filtro inj_arruela inj_anel_baixo inj_anel_cima inj_carcaca inj_carretel inj_bobina inj_capa inj_pinos"); f("u18.10", "presilha")
a("inj-corpo")
f("injecao.corpo_borboleta", "corpo_borboleta disco eixo polia porca_eixo mola_borboleta parafuso_batente suporte_cabo motor_passo pino_passo parafusos_passo tps parafuso_tps tmap anel_tmap parafuso_tmap parafuso_injetor", nota="Na prancha 18 da UG2 o código inclui também o injetor, a presilha e a mangueira, que têm ficha própria."); f("injecao.borboleta", "disco eixo"); f("injecao.tps", "tps"); f("injecao.tmap", "tmap anel_tmap"); f("injecao.motor_passo", "motor_passo pino_passo"); f("injecao.coletor", "luva"); f("p19.4", "abracadeira_1"); f("p19.2", "abracadeira_2"); f("u18.7", "parafuso_tmap"); f("u18.4", "parafusos_passo parafuso_injetor", nota="São cinco na moto; os dois do suporte do cabo não foram desenhados."); f("u18.12", "parafuso_tps", nota="São dois na moto; um foi desenhado."); f("u18.11", "suporte_cabo")
a("inj-bomba")
f("injecao.bomba", "bomba_flange bomba_carcaca bomba_motor bomba_roda bomba_cotovelo bomba_conector bomba_chicote regulador regulador_esfera regulador_mola fio_vermelho fio_preto fio_branco"); f("injecao.tela_bomba", "bomba_tela")
a("inj-tanque")     # P98
f("u41.7", "placa_bomba"); f("u41.8", "parafusos_bomba"); f("injecao.boia", "sensor_base sensor_braco"); g("p42.6", "injecao.boia"); f("injecao.mangueira_combustivel", "mangueira"); g("u18.3", "injecao.mangueira_combustivel", nota="O copo que cobre o injetor também faz parte da peça; ele aparece na página da injeção.")
a("inj-motor"); f("arref.sensor_temperatura", "sensor_temperatura"); f("u20.14", "sonda", nota="Forma simples, só para situar a sonda no escape. Nada medido.")
# ---- 8. Elétrica e partida
a("elet-alternador")
f("eletrica.estator", "nucleo_estator bobina capa_estator pontas_estator terminais_estator amarra_estator sensor cabo_sensor"); g("u22.2", "eletrica.estator"); f("p23.17", "parafuso_estator"); f("p23.18", "parafuso_sensor_1 parafuso_sensor_2"); f("eletrica.rotor", "copo_rotor ima"); g("u22.1", "eletrica.rotor"); f("p23.13", "arruela_rotor"); g("u21.8", "p23.13"); f("u21.9", "parafuso_rotor"); f("u6.12", "chaveta"); f("eletrica.tampa_magneto", "tampa_magneto"); g("u16.1", "eletrica.tampa_magneto")
a("elet-caixas"); f("eletrica.regulador", "regulador chicote_regulador"); f("eletrica.rele_partida", "corpo_rele lata_rele borne_rele_1 porca_rele_1 borne_rele_2 porca_rele_2 porta_fusivel fusivel filamento_fusivel lamina_fusivel_1 lamina_fusivel_2 chicote_rele conector_rele"); f("eletrica.bateria", "caixa_bateria_12v tampa_bateria borne_mais borne_menos"); g("u50.6", "eletrica.bateria")
a("partida-motor"); f("eletrica.motor_partida", "motor_corpo motor_tampa_frente motor_anel motor_tampa_tras motor_borne pinhao_motor")
a("partida-trem"); f("p23.4", "lim_roda lim_mola lim_cubo lim_tampa"); f("p23.5", "intermediaria"); f("p23.6", "engrenagem_embreagem agulhas"); f("p23.9", "corpo_embreagem"); f("u21.11", "gaiola trava"); f("p23.11", "arruela_dentada"); g("u21.12", "p23.11"); f("p23.12", "parafuso_embreagem")

# ---- 9. Quadro (P92): peças sem página de sistema; a ficha é o único lugar delas
S["suporte-motor-"] = (None, "", "ref/blender/suporte_motor_ug2.py (Blender 4.2), P92", "Forma pelas fotos dos anúncios: cinco fotos deram juntas a posição das pontas, dos furos e dos pinos. A escala vem dos furos de parafuso M8 e pode errar uns 8 %; alturas e espessuras são supostas. Nada medido.")
JB = "Juízes às cegas: 3,4 e 3,5 de 5, no limite da meta de 3,5: na peça o cotovelo é mais marcado e as torres dos parafusos, mais altas."
a("suporte-motor-e"); f("p26.1", "braco", nota="As letras da fundição não são desenhadas. " + JB); f("p26.7", "chapa", nota="Juízes às cegas: 3,5 e 3,0 de 5, abaixo da meta de 3,5: o rebaixo em volta do parafuso de cima e a dobra da aba são mais marcados na peça."); f("u24.9", "parafuso_1 parafuso_2", nota="São quatro, dois de cada lado; aparecem os do lado esquerdo.")
a("suporte-motor-d"); f("p26.2", "braco", nota="O braço é o espelho do esquerdo; só a chapa do radiador muda de um lado para o outro. As letras da fundição não são desenhadas. " + JB); f("p26.8", "chapa arame", nota="A guia de arame é soldada na chapa. Juízes às cegas: 3,0 e 3,0 de 5, abaixo da meta de 3,5: na peça o degrau entre os parafusos é mais fundo, a aba do furo é mais larga e o arame, mais redondo; as fotos são pequenas e escuras.")

# ---- 10. Embreagem da UG2 (P92): um arquivo com um exemplar de cada; a ficha repete os que são vários
S["emb-"] = ("F5-TREM", "Ver funcionando", "ref/blender/embreagem_pecas_ug2.py (Blender 4.2), P92: as mesmas peças da página do trem de força", "Forma pela foto da prancha 17 da UG2, em que cada disco tem uns 85 px; espessuras do manual. Nada medido.")
a("emb-pecas")
f("u17.6", "alma faixa alma_estreita faixa_estreita", nota="São seis discos com oito abas. A foto da prancha mostra cinco; o sexto, mais estreito, sai da altura do pacote dada no manual (25,4 a 26,4 mm). Raios de um disco paralelo da KTM 200 Duke (Newfren): 110 × 91 mm, e 109,5 × 100 mm no sexto. As 48 pastilhas de cada face são uma leitura fraca da foto. Juízes às cegas: 4,0, 4,0 e 4,5 de 5.")
f("u17.7", "aco", nota="A contagem na foto deu 30 dentes em cada um dos cinco discos; a largura da coroa foi acertada com discos sintéticos, borrados como a foto, e conferida de novo na P53: raiz dos dentes em 43,7 mm e ponta em 40,9. Por fora, 110 mm, do disco paralelo da KTM 200 Duke; os dentes daquele disco teriam outro raio (45,25 e 42,75 mm), que não bate com a foto da UG2. Juízes às cegas: 4,0, 4,0 e 3,5 de 5.")
f("u17.8", "placa", nota="Diâmetro e furo do meio pela foto, com a escala do cubo; na P114 o raio passou de 40 para 38,4 mm, dentro do erro de 1 px, para a placa entrar no copo da aba do cubo; a espessura, os relevos e o lugar dos três furos são supostos. Juízes às cegas: 3,0 e 3,5 de 5, abaixo da meta de 3,5: a foto só mostra três marcas fracas onde o desenho tem os furos.")
f("u17.10", "mola", nota="São três, desenhadas comprimidas, como ficam montadas (36,6 mm; livres têm 44,6 mm no manual). A grossura vem da foto (±2 mm); o arame e o número de voltas são supostos. Juízes às cegas: 3,5 e 3,5 de 5.")
f("u17.11", "parafuso", nota="M6 × 22, pelo nome na prancha; a cabeça sextavada com aba e o começo da rosca são supostos. Juízes às cegas: 2,5 e 3,0 de 5, abaixo da meta de 3,5: na foto, muito pequena, a haste parece mais comprida e fina; valem os 22 mm do catálogo.")
f("u17.16", "anel", nota="Na foto, os itens 15 e 16 aparecem juntos, como um anel fino só, de uns 4,2 mm de largura (±1); o cone raso da mola é suposto. Por fora, o que cabe no furo de 100 mm do sexto disco. Juízes às cegas: 4,5, 4,5 e 4,5 de 5."); f("u17.15", "assento", nota="Na foto, os itens 15 e 16 aparecem juntos, como um anel fino só, de uns 4,2 mm de largura (±1); a espessura é suposta.")

# ---- 11. Tampa da embreagem (P92)
S["tampa-embreagem"] = ("F5-TREM", "Ver a embreagem que fica atrás dela", "ref/blender/tampa_embreagem_ug2.py (Blender 4.2), P92", "Forma pelas fotos do anúncio, por fora e por dentro. A escala vem dos parafusos M6 × 30 (±6 %); a altura total vem do motor montado (±5 mm); a espessura da parede e as alturas das nervuras são supostas. Nada medido.")
a("tampa-embreagem")
f("u15.1", "tampa interior chapa parafusos placa parafusos_placa retentor injetor bucha aro medalhao visor lente arame", nota="O anúncio diz 2023 e não mostra o código; a forma bate com a prancha 15 da UG2 (11 parafusos em volta, 5 na chapa). O medalhão fica liso, sem o logo, e as letras da fundição não são desenhadas; o eixo com a alavanca é outra peça. Juízes às cegas: 3,75 e 4,0 de 5 (por fora 4,0 e 4,0; por dentro 3,5 e 4,0). Na peça, os relevos da chapa são arcos mais suaves e os tubos de óleo, mais separados da parede.")
f("u15.8", "visor lente", nota="Visto só montado na tampa; o lado de dentro do anel é suposto.")

# ---- 12. Tanque interno (P92)
S["tanque-interno"] = (None, "", "ref/blender/tanque_ug2.py (Blender 4.2), P92", "Forma pelas cinco fotos do anúncio, que deram juntas as câmeras. A escala vem do círculo de furos da tampa do tanque e pode errar uns 4 %; a espessura da chapa e as alturas dos relevos são supostas. Nada medido.")
a("tanque-interno")
f("u41.1", "casco_cima casco_baixo flange_solda gargalo boca reforco_sensor colarinho_sensor prisioneiros sede_bomba prisioneiros_bomba reforco_frente grampos buchas_rosca suportes reforcos_lado ponte soldas", nota="Peça usada, 2025-2026; o anúncio não mostra o código. A cor é mais clara que a real, para o relevo aparecer. O volume de dentro dá 13,5 L, contra 12 L no manual: não prova a forma. Juízes às cegas, terceira rodada: 3,5 e 3,6 de 5. Na peça, a ponte de baixo é mais amassada, os rebaixos da frente são mais fundos e o tubo do gargalo tem a parede mais grossa.")

# ---- 13. Tampas laterais (P92)
S["tampa-lateral-"] = (None, "", "ref/blender/tampas_laterais_ug2.py (Blender 4.2), P92", "Forma pelas cinco fotos do anúncio da tampa esquerda, com ajuda de duas da direita. A escala vem do tamanho da tela nas fotos da moto inteira e pode errar uns 5 %; a espessura da parede (2,5 mm) e os raios são supostos. Nada medido.")
JL_ = "Juízes às cegas, terceira rodada: 3,1 e 3,1 de 5, abaixo da meta de 3,5. Contorno, orelhas, pinos e parafusos batem com as fotos; na peça, os vincos são mais vivos, o lado de dentro é mais plano e a ponta de trás, mais redonda."
a("tampa-lateral-e"); f("u54.9", "casca tela moldura parafusos pinos", nota="Peça usada, 2025-2026; o anúncio não mostra o código. O adesivo não é desenhado. A cor é mais clara que a real, para o relevo aparecer. Aliviada, é também a da moto inteira (P95). " + JL_)
a("tampa-lateral-d"); f("u54.10", "casca tela moldura parafusos pinos", nota="É o espelho da esquerda, conferido nas fotos da direita; só a torre do pino da frente muda, uns 17 mm mais alta. O adesivo não é desenhado. A cor é mais clara que a real. Aliviada, é também a da moto inteira (P95). " + JL_)

# ---- 14. Capa do tanque (P92 e P94)
S["capa-tanque"] = ("MOTO/u41.1", "Ver o tanque que fica embaixo dela", "ref/blender/capa_tanque_ug2.py (Blender 4.2), P92 e P94", "Forma pelas fotos dos anúncios; o lugar na moto, pelas fotos em volta dela. A escala vem do furo da boca, que recebe a tampa do tanque. São supostos a espessura (2,5 mm), o fundo do assento dos parafusos, do encaixe da peça preta e da concha do guidão e os níveis da peça preta. Nada medido.")
CT = "A mesma forma vale para as quatro cores; o desenho está na vermelha. Pintada por fora, fosca por dentro. O nome em relevo e os adesivos com logo não são desenhados. Juízes às cegas, terceira rodada: 3,5 e 3,5 de 5, na meta de 3,5 (só verificação; a versão anterior, julgada junto, teve 3,0 e 3,0). O que ainda difere: a aresta do lado é mais viva na peça, o painel da peça preta tem bordas mais redondas, o degrau dos assentos dos parafusos é mais nítido, e os suportes de dentro têm abas de base que não são desenhadas. Montada, a capa ainda entra até 5 mm nos suportes de trás do tanque interno: é erro de forma ou de escala do tanque, não contato de montagem."
a("capa-tanque"); f("u54.1b", "capa capa_dentro faixa traseira_preta presilhas", nota=CT)
for x in ("u54.1", "u54.1c", "u54.1d"): g(x, "u54.1b", nota=CT + " " + S["capa-tanque"][3])

# ---- 14b. Tampa central do tanque (P92)
S["tampa-central"] = ("MOTO/u41.1", "Ver o tanque que fica atrás dela", "ref/blender/tampa_central_ug2.py (Blender 4.2), P92", "Forma por oito fotos de duas peças usadas, que deram juntas as câmeras. A escala vem do encaixe na borda da capa do tanque e das abas da moto inteira (erro médio de 4 mm) e pode errar uns 3 %. Espessura (2,5 mm), fundo dos relevos, dos rebaixos e do bolso da ponta e nervuras dos ganchos são supostos. Nada medido.")
a("tampa-central"); f("p43.17", "casca", nota="Peça usada, 2025-2026; os anúncios não mostram o código, mas a forma é a do item 6 da prancha 42 da UG2. Trincas, soldas e textura não são desenhadas. A cor é mais clara que a real, para o relevo aparecer. Aliviada, é também a da moto inteira. Juízes às cegas, segunda rodada: 3,5, 3,5 e 3,0 de 5, abaixo da meta de 3,5. Contorno, rasgos e furos batem com as fotos; na peça, a chapa do meio dobra em vincos vivos, o bolso do parafuso da ponta é fechado e a lingueta nasce da borda em curva.")

# ---- 14c. Moldura interna da rabeta (P92)
S["moldura-rabeta"] = (None, "", "ref/blender/moldura_rabeta_ug2.py (Blender 4.2), P92", "Forma pelas cinco fotos do anúncio, que deram juntas as câmeras. A escala vem da bucha do parafuso M6 (furo de 6,2 mm, o da arruela da prancha) e do encaixe na rabeta da moto inteira, e pode errar uns 8 %. Espessura (2,3 mm), fundo dos engates e das nervuras, pino de plástico, porca de chapa e a igualdade dos dois lados são supostos. Nada medido.")
a("moldura-rabeta"); f("p44.10", "moldura bucha_e bucha_d porca_e porca_d pino_e pino_d", nota="Peça usada, 2025-2026; o anúncio não mostra o código, mas a forma é a do item 23 da prancha 42 da UG2. Fica escondida sob o banco do garupa, por dentro da rabeta, e por isso não está na moto inteira; o lugar mostrado é aproximado, pelo encaixe na rabeta. Juízes às cegas, segunda rodada: 3,0, 3,0 e 3,0 de 5, abaixo da meta de 3,5. Contorno, discos e furos batem com as fotos; na peça, os dentes dos engates são largos e chatos, o canal da ponta em V tem fundo e parede marcados, a orelha da frente é uma placa só e não há fresta entre o braço e o disco.")

# ---- 14d. Aba do painel (P92)
S["aba-painel"] = (None, "", "ref/blender/aba_painel_ug2.py (Blender 4.2), P92", "Forma pelas cinco fotos do anúncio, que deram juntas as câmeras. A escala vem do furo de passagem dos parafusos M8 das pernas (9 mm) e pode errar uns 8 %. Com ela a aba cerca o painel da moto inteira sem ajuste. Espessura (2,3 mm), raio das quinas, caixa da tomada, dobras de dentro e a igualdade das duas pernas são supostos. Nada medido.")
a("aba-painel"); f("u43.6", "corpo perna_e perna_d", nota="Peça usada, 2025-2026; o anúncio não mostra o código, mas a forma é a do desenho de baixo da prancha 43 da UG2 (a do painel novo), com a janela da tomada do carregador à esquerda. Aliviada, é também a da moto inteira. Espumas, letras e as presilhas do verso não são desenhadas. Juízes às cegas, segunda rodada: 3,0, 2,5 e 2,5 de 5, abaixo da meta de 3,5. A chapa do fundo, a janela e os furos batem com as fotos; na peça, as pernas são feitas de placas planas de canto vivo, a capa entra nelas por um pescoço largo, a boca tem um lábio plano e a borda de fora tem degraus.")

# ---- 14e. Defletores internos do radiador (P92)
S["defletor-"] = (None, "", "ref/blender/defletor_radiador_ug2.py (Blender 4.2), P92", "Forma por sete fotos de três anúncios, que deram juntas as câmeras; a RH é o espelho da LH. A escala vem da distância entre os dois parafusos na foto do giro (116 mm) e pode errar uns 8 %. Espessura (2,2 mm), raio das quinas e altura da saia são supostos. Nada medido.")
DEFLETOR = "Tira preta com a fenda, entre o radiador e a tampa; prende-se a ela por três orelhas. Aliviada, é também a da moto inteira. Não são desenhadas as letras, a tabela de datas e as marcas do verso. Juízes às cegas, segunda rodada: 4,0, 3,5 e 3,5 de 5 (média 3,67; meta 3,5). O que ainda difere: o degrau em volta da fenda e as quinas são mais moles do que na peça, e o vinco da ponta para antes da borda. Em duas fotos que não serviram para modelar, a silhueta bate em 0,90 (IoU)."
a("defletor-lh"); f("u55.8", "defletor", nota="O nome engana: a peça LH, com essas letras gravadas no verso, vai no lado direito da moto. A prancha 55 a desenha com a forma que a prancha 40 monta na tampa direita, e as fotos do giro mostram o mesmo. " + DEFLETOR)
a("defletor-rh"); f("u55.13", "defletor", nota="O nome engana: a peça RH, com essas letras gravadas no verso, vai no lado esquerdo da moto. A prancha 55 a desenha com a forma que a prancha 40 monta na tampa esquerda, e as fotos do giro mostram o mesmo. " + DEFLETOR)

# ---- 15. Unidade do ABS e o que a prende (P89)
S["abs-"] = ("F5", "Ver no freio dianteiro", "ref/blender/abs_unidade_ug2.py (Blender 4.2), P89: as mesmas peças das páginas dos dois freios", "Forma pelas fotos dos anúncios, que deram juntas as câmeras. A escala vem da cabeça do parafuso banjo, de 14 mm, e pode errar uns 6 %. Nada medido.")
a("abs-unidade")
f("abs.unidade", "bloco tampoes caixa tampa pinos", nota="O miolo (válvulas, bomba e motor) não aparece em foto nenhuma e não é desenhado; a profundidade dos furos é suposta. Os números, o código e as letras gravados ficam de fora. Três juízes sem contexto deram 4, 4 e 4 à forma (docs/lotes/conferencia-p89.md).")
f("u37.4", "banjo_1 banjo_2 banjo_3 banjo_4", nota="São oito na moto: quatro na unidade, que aparecem aqui, e uma em cada outra ponta das mangueiras. A cabeça de 14 mm vem da chave dada na nota de treinamento; a rosca e o furo de lado são supostos.")
f("u37.5", [f"arruela_{i}{x}" for i in range(1, 5) for x in "ab"], nota="Duas por ligação, uma de cada lado do olhal. A de baixo fica escondida nas fotos; espessura suposta.")
f("u37.6", "guia", nota="Nenhuma foto achada: forma lida na prancha 37 da UG2 e nos desenhos da nota de treinamento da FI USD (versão anterior, com o painel de antes do TFT). Altura, espessura e recortes supostos.")
f("u37.13", "suporte almofada", nota="Inclui a almofada colada na chapa, que as fotos mostram e a prancha não lista. As espessuras da chapa (2,5 mm) e da almofada são supostas. Três juízes sem contexto deram 3, 4 e 4 à forma: as dobras saíram um pouco suaves demais, e a borda da frente, reta demais (docs/lotes/conferencia-p89.md).")
f("u37.11", "arruela_lisa", nota="Lida na prancha, em um dos três parafusos do suporte; tamanho suposto."); f("u37.12", "parafusos_suporte", nota="M6 pelo nome no catálogo; comprimento e cabeça supostos. São os três que prendem o suporte ao quadro.")
VIZ = "O catálogo usa o mesmo código em outros lugares da moto; aqui aparecem os dois que seguram a unidade do ABS (prancha 37 da UG2). "
f("p15.3", "coxins", nota=VIZ + "Forma pelas fotos do suporte; a espessura das golas é lida com folga."); f("p15.4", "luva_1 luva_2", nota=VIZ + "O comprimento sai da distância entre a chapa e o bloco, e a parede é suposta.")

# ---- Mesmo código em outro lugar da moto: a forma é a mesma, o link leva a onde o site a mostra
COD = "O código é o mesmo da ficha {}, e a forma também; o lugar mostrado no link é o de lá. Nada medido."
def codigo(ficha, de, texto): g(ficha, de, nota=COD.format(de), texto=texto)
codigo("p10.6", "p37.16", "Ver um igual no freio traseiro"); codigo("p35.3", "p37.9", "Ver no freio traseiro"); codigo("p54.20", "p38.2", "Ver no pedal do freio")
codigo("p17.4", "p14.3", "Ver na bomba de óleo"); codigo("p16.11", "p14.3", "Ver na bomba de óleo"); codigo("p23.15", "p04.8", "Ver nas válvulas")
a("valv-comando"); f("p11.7", "anel_trava", de="p05.4", nota=COD.format("p05.4"), texto="Ver no comando")

ORIGEM_SIMPLES = "lab/src/pecas/simples-da-malha.ts (P81)"


def aplica():
    arqs = {p: json.loads(p.read_text(encoding="utf-8")) for p in sorted((RAIZ / "dados/catalogo").glob("*.json"))}
    fichas = {x["id"]: x for d in arqs.values() for x in d["pecas"]}
    for t in T:
        x, sis = fichas[t["ficha"]], next(v for k, v in S.items() if t["arquivo"].startswith(k)); m = x["modelo3d"]
        assert "detalhado" not in m or m["detalhado"].get("partes"), t["ficha"]
        proprio = m["nivel"] is not None and "mesmaDe" not in m and m["origem"] != ORIGEM_SIMPLES       # já tinha modelo simples
        if t["de"] and not proprio:
            de = t["de"]; m.update(nivel=fichas[de]["modelo3d"]["nivel"] or "L1", detalhe="L1", origem=f"o modelo da ficha {de}, a mesma peça em outra versão", nota=f"o mesmo desenho da ficha {de}; as diferenças entre as duas versões não são desenhadas. Nada medido", mesmaDe=de)
        elif not proprio:
            m.pop("mesmaDe", None); m.update(nivel="L1", detalhe="L1", origem=ORIGEM_SIMPLES, nota="modelo simples (cilindros, anéis e caixas) tirado do tamanho da malha " + ("da página do sistema" if sis[0] else "detalhada") + "; medidas supostas. Nada medido")
        m["detalhado"] = {"arquivo": f"pecas/detalhado/{t['arquivo']}.glb", "partes": t["malhas"], "origem": sis[2], "fotos": [], "porDentro": [{"rota": sis[0], "texto": t.get("texto", sis[1])}] if sis[0] else [], "nota": f"{t.get('nota', '')} {sis[3]}".strip() if "Nada medido" not in t.get("nota", "") else t["nota"], "centrar": True}
        m["vista"] = "moto"
        x["pendencias"] = [q for q in x["pendencias"] if not q.startswith("3D:")]
    for p, d in arqs.items():
        novo = json.dumps(d, ensure_ascii=False, indent=1) + "\n"
        if novo != p.read_text(encoding="utf-8"): p.write_text(novo, encoding="utf-8")
    print(len(T), "fichas;", sum(1 for t in T if t["de"]), "com o modelo de outra")


if __name__ == "__main__":
    aplica()
