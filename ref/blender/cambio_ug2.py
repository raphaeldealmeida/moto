"""P48: câmbio de seis marchas (eixos, engrenagens, garras, garfos, tambor, trinco e alavanca de troca), a partir das fotos.

Uso: blender -b --python ref/blender/cambio_ug2.py -- <pasta de saída> [entrada|saida|seletor|troca|depurar]
Referencial único (mm): X ao longo dos eixos, crescendo para o lado ESQUERDO da moto (o do pinhão); Y para cima; Z para a frente.
Origem no eixo de saída, na face direita da engrenagem da 1ª. As peças saem montadas, em neutro, com os dentes já casados.

Fontes: manual de serviço (manuais/bajaj_pulsar_200_nsServiceManual.pdf), páginas do PDF 210 a 216: p. 213 (eixo de entrada numerado), p. 214
(eixo de saída numerado, 1ª, 6ª, 4ª, 3ª, 5ª, 2ª, e a estrela do tambor), p. 211 (eixo da troca, trinco), p. 215 e 216 (garfos, canal, sulcos, garras e
janelas); pranchas 7, 8 e 9 do catálogo da UG2. Medidas publicadas usadas como estão: garfo 4,93 a 5,00; canal 5,08 a 5,18; pino 4,46 a 4,49;
sulco 4,60 a 4,70; furo do garfo 12,000 a 12,027; eixo do garfo 11,966 a 11,984. Dentes: dados/fatos.json.
Quem desliza, pela foto e pela prancha: só três peças têm canal de garfo e bucha estriada: a dupla 3ª/4ª da entrada, a 6ª e a 5ª da saída.
Quem gira solta: as que têm bucha lisa (1ª e 2ª da saída, 6ª da entrada) ou ficam entre arruela dentada e trava (3ª e 4ª da saída, 5ª da entrada).
Contados em foto: 5 garras e 5 janelas (p. 216), 6 estrias (desenho da p. 212), 6 pontas e 6 pinos na estrela (p. 214).
Lugar dos eixos (P121, docs/lotes/cambio-corrente-p121.md): distância e ângulo entre os dois por lugar_motor.py; tambor e eixo de troca lidos na p. 90 e na p. 89 impressas
do manual da FI ABS. Os eixos, as engrenagens e as garras foram desenhados com 62 mm entre os eixos e são reduzidos na exportação (`encolhe`); garfo, canal, pino, sulco, eixo do
garfo e pinhão da corrente ficam com as medidas publicadas.
Supostos: larguras, lugar dos eixos dos garfos, folgas e desenho dos sulcos.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Matrix, Vector
from solidos import (PECAS, abertas, casco, circ, cone, exportar, fundido, ligar, limpar, mais, malha, menos, prisma, solido, tubo)
from solidos import pronta as _pronta
import lugar_motor as lugar

SAIDA = sys.argv[sys.argv.index("--") + 1]
RELATORIO = os.path.expanduser("~/tmp/ca-{}.json")
G = math.radians
cx = lambda r, a, b, c=(0, 0), n=64: cone(r, a, r, b, c, "x", n)          # c = (y, z)
kx = lambda r0, a, r1, b, c=(0, 0), n=64: cone(r0, a, r1, b, c, "x", n)
px = lambda c, a, b: prisma(c, a, b, "x")


def pronta(ob, nome, bisel=0.0):
    if bisel == 0 and abertas(ob) == 0:
        ob.name = ob.data.name = nome; PECAS.append(ob); return ob
    return _pronta(ob, nome, bisel, segmentos=1)


def entra(ob):
    return desloca(ob, (0.0, 0.0), DENTRO)


# ---------- Lugar de cada eixo, no plano (Y, Z). Os mesmos números estão em lab/src/pecas/cambio-viva.ts ----------
R_TAMBOR = 21.5; R_VARAO = 34.5                                             # raio do tambor e distância dele aos eixos dos garfos
A = 62.0                                                                  # distância entre os eixos com que as rodas foram desenhadas
REAL = lugar.FATOS["trans.distancia_eixos_cambio"] * 1000; E = REAL / A     # a medida, e quanto os eixos e as rodas encolhem na exportação
U = (math.sin(lugar.ANG_CAMBIO), math.cos(lugar.ANG_CAMBIO)); N = (-U[1], U[0])                   # da saída para a entrada; e perpendicular, para baixo e para trás
noP = lambda p, q: (p * U[0] + q * N[0], p * U[1] + q * N[1])
O, I0, I, D = (0.0, 0.0), noP(A, 0), noP(REAL, 0), noP(35, 47)                # I0: a entrada no desenho de 62 mm; I: no lugar. O tambor foi lido entre (32; 36) e (40; 45) e fica onde não toca as rodas
dist = lambda p, q: math.hypot(p[0] - q[0], p[1] - q[1])


def encontro(c0, r0, c1, r1, s):
    L = dist(c0, c1); x = (r0 * r0 - r1 * r1 + L * L) / (2 * L); h = math.sqrt(r0 * r0 - x * x); e = ((c1[0] - c0[0]) / L, (c1[1] - c0[1]) / L)
    return (c0[0] + x * e[0] - s * h * e[1], c0[1] + x * e[1] + s * h * e[0])


R_VS, R_VE = 43.5, 36.5                                                    # dos eixos do câmbio aos dos garfos (supostos: o que deixa o garfo entrar sem tocar a roda vizinha)
VA_S, VA_E = encontro(O, R_VS, D, R_VARAO, 1), encontro(I, R_VE, D, R_VARAO, -1)    # eixos dos garfos: o da saída (dois garfos) e o da entrada (um)
if dist(VA_S, I) < dist(encontro(O, R_VS, D, R_VARAO, -1), I): VA_S = encontro(O, R_VS, D, R_VARAO, -1)
if dist(VA_E, O) < dist(encontro(I, R_VE, D, R_VARAO, 1), O): VA_E = encontro(I, R_VE, D, R_VARAO, 1)
FORA = 20.0                                                               # o braço, a haste e o pedal passam por fora do pé do quadro (P128): antes o cubo do pedal ficava dentro dele
T = (-115.0, -29.8)                                                        # eixo da alavanca de troca, lido na carcaça da p. 89 impressa (606; 291 na moto)
L_T = dist(D, T); SDIR = ((T[0] - D[0]) / L_T, (T[1] - D[1]) / L_T); ALONGA = L_T - 44.0; APERTA = 33.5 / (33.5 + ALONGA)      # a chapa e a garra foram desenhadas para 44 mm: esticam, e os dentes guardam a largura
girado = lambda g, r: (D[0] + r * (SDIR[0] * math.cos(g) - SDIR[1] * math.sin(g)), D[1] + r * (SDIR[0] * math.sin(g) + SDIR[1] * math.cos(g)))      # a partir do tambor, contado do eixo de troca
PT = girado(math.radians(-70), 40.0)                                                         # pino do braço do trinco: foto da p. 9-24, com os 69,6 mm do tambor ao eixo de troca como régua (P135)
DENTRO = 21.0                                                             # P135: quanto a estrela, a unha, a chapa e o trinco entraram no motor. Foram desenhados 21 mm para fora, na ponta de uma luva lisa que a foto da p. 90 impressa da FI ABS não mostra
G30 = math.radians(30)
RODIR = tuple(a - b for a, b in zip(girado(math.radians(13.8), 1.0), D)); R_ROL = 5.6; R_PONTA, C_PONTA, R_VALE = 2.2, 17.1, 12.9     # rolete; pontas quase triangulares da estrela
# Proporções da foto da p. 214, tomando o círculo dos pinos (10,5 mm) como régua: ponta a 19,3 e vale a 12,9. Lados retos, do vale até a ponta redonda.
_a, _b = R_VALE * math.cos(G30) - C_PONTA, R_VALE * math.sin(G30); T_LADO = math.atan2(_b, _a) - math.acos(R_PONTA / math.hypot(_a, _b)); C_LADO = R_VALE * math.cos(G30 - T_LADO)
RO0 = (C_LADO + R_ROL) / math.cos(T_LADO - G30)                            # rolete assentado no vale, encostado nos dois lados
Z = {1: (12, 34), 2: (15, 31), 3: (18, 28), 4: (21, 26), 5: (22, 23), 6: (24, 22)}


# ---------- Dentes: evolvente em volta do raio primitivo de TRABALHO, tirado da relação e da distância entre os eixos ----------
PRESSAO = G(25); FOLGA = 0.16
inv = lambda a: math.tan(a) - a


def dentes(z, soma, rcorte=None, centro_no_dente=0.0, dente=True):
    """Contorno da roda de `z` dentes num par de `soma` dentes. `centro_no_dente`: ângulo onde fica um dente (ou um vão)."""
    m = 2 * A / soma; rp = m * z / 2; rb = rp * math.cos(PRESSAO); ra = rp + 0.92 * m; rf = rp - 1.18 * m
    meia = lambda r: (math.pi * m / 2 - FOLGA) / (2 * rp) + inv(PRESSAO) - inv(math.acos(min(1, rb / r)))
    r0 = max(rb, rf); sub = [r0 + (ra - r0) * k / 5 for k in range(6)]
    meio = [(rf, meia(r0) + (0.02 if rf < rb else 0.0))] + [(r, meia(r)) for r in sub if r > rf + 0.05]
    passo = 2 * math.pi / z; pts = []
    for i in range(z):
        c = centro_no_dente + (i if dente else i + 0.5) * passo
        pts += [(r, c - a) for r, a in meio] + [(ra, c)] + [(r, c + a) for r, a in reversed(meio)]
        pts += [(rf, c + passo / 2)]
    corta = lambda q: [(min(r, q) * math.cos(a), min(r, q) * math.sin(a)) for r, a in pts]
    return corta(rcorte or 1e9), corta(ra - 1.0), corta(ra - 0.3), ra, rf, rp


ANG_OI = math.atan2(U[1], U[0])


def roda(k, lado, x0, x1):
    """Roda dentada cheia, com a quina dos dentes quebrada nas duas faces (as fotos mostram o chanfro)."""
    zi, zo = Z[k]
    c, b, b2, ra, rf, rp = dentes(zi, zi + zo, None, ANG_OI + math.pi, True) if lado == "entrada" else dentes(zo, zi + zo, None, ANG_OI, False)
    ob = solido([(b, x0), (b2, x0 + 0.35), (c, x0 + 0.9), (c, x1 - 0.9), (b2, x1 - 0.35), (b, x1)], "x")
    if lado == "entrada": desloca(ob, I0)
    return ob, ra, rf


def desloca(ob, c, x=0.0):
    ob.data.transform(Matrix.Translation((x, c[0], c[1]))); return ob


def encolhe():
    """Leva as peças do desenho de 62 mm para a distância medida: só no plano dos eixos; ao longo deles nada muda."""
    for q in PECAS: q.data.transform(Matrix.Diagonal((1, E, E, 1)))


def setor(r0, r1, meio, meia, n=8, canto=0.0):
    """Setor de coroa circular (ângulos em graus); `canto` arredonda as quatro quinas de leve."""
    a0, a1 = G(meio - meia), G(meio + meia); ce, ci = canto / r1, canto / r0
    fora = [(r1 - canto, a0)] + [(r1, a0 + ce + (a1 - a0 - 2 * ce) * i / n) for i in range(n + 1)] + [(r1 - canto, a1)] if canto else [(r1, a0 + (a1 - a0) * i / n) for i in range(n + 1)]
    den = [(r0 + canto, a1)] + [(r0, a1 - ci - (a1 - a0 - 2 * ci) * i / n) for i in range(n + 1)] + [(r0 + canto, a0)] if canto else [(r0, a1 - (a1 - a0) * i / n) for i in range(n + 1)]
    return [(r * math.cos(a), r * math.sin(a)) for r, a in fora + den]


def janelas(r0, r1, meia, x0, x1, giro=0.0):
    return [px(setor(r0, r1, giro + 72 * j, meia, 8, 1.6), x0, x1) for j in range(5)]


def garras(nome, c, r0, r1, face, ponta, meia=11.0, giro=0.0):
    """Cinco garras em cima de uma face, com a ponta um pouco menor."""
    s = 1 if ponta > face else -1; ob = None
    for j in range(5):
        a = setor(r0, r1, giro + 72 * j, meia, 6, 0.8); b = setor(r0 + 0.5, r1 - 0.5, giro + 72 * j, meia - 1.6, 6, 0.8)
        camadas = [(a, face), (a, ponta - s * 0.8), (b, ponta)]
        g = solido(camadas if s > 0 else camadas[::-1], "x"); ob = g if ob is None else juntar(ob, g)
    desloca(ob, c); return pronta(ob, nome)


def juntar(a, *bs):
    """Une malhas separadas (que não se tocam) sem booleana."""
    import bpy
    bpy.ops.object.select_all(action="DESELECT")
    for q in (a, *bs): q.select_set(True)
    bpy.context.view_layer.objects.active = a; bpy.ops.object.join(); return a


R_E, R_F, MEIA_E = 12.0, 10.0, 15.0                                        # estrias: raio de fora, de dentro e meia largura (graus)


def estrias(d=0.0, da=0.0):
    """Contorno de seis estrias. d > 0: furo que as recebe."""
    P = []
    for i in range(6):
        c = 60 * i; h = MEIA_E + da
        P += [(R_F + d, c - 30)] + [(R_F + d, c - h - 3)] + [(R_E + d, c - h + 0.5)] + [(R_E + d, c - h / 2), (R_E + d, c), (R_E + d, c + h / 2)] + [(R_E + d, c + h - 0.5), (R_F + d, c + h + 3)]
    return [(r * math.cos(G(a)), r * math.sin(G(a))) for r, a in P]


arruela = lambda r0, r1, a, b, c, n=48: menos(cx(r1, a, b, c, n), cx(r0, a - 2, b + 2, c, n))


def dentada(nome, c, a, b, r1=15.4):
    """Arruela com dentes por dentro, que entram nas estrias."""
    w = cx(r1, a, b, c, 48); f = px(estrias(0.14, 1.4), a - 2, b + 2); desloca(f, c); return pronta(menos(w, f), nome)


def trava(nome, c, a, b, r1=14.4, r0=11.0, abertura=9):
    """Anel elástico aberto; o canal dele está no eixo."""
    w = arruela(r0, r1, a, b, c); corte = px([(0, -abertura / 2), (30, -abertura / 2), (30, abertura / 2), (0, abertura / 2)], a - 2, b + 2)
    corte.data.transform(Matrix.Rotation(G(30), 4, "X")); desloca(corte, c); return pronta(menos(w, corte), nome)


def bucha(nome, c, r0, r1, a, b):
    w = arruela(r0, r1, a, b, c); menos(w, *[ligar(((a + b) / 2, c[0], c[1]), ((a + b) / 2, c[0] + 30 * math.cos(q), c[1] + 30 * math.sin(q)), 1.3, 20) for q in (0.4, 0.4 + math.pi)])
    return pronta(w, nome)


def eixo(c, trechos, est, canais, recuo=1.0):
    """Eixo: [(raio, x0, x1)], trecho estriado (x0, x1) e canais das travas [(x0, x1)]."""
    e = desloca(px(estrias(), *est), c)
    mais(e, *[solido([(circ(r - recuo * (0.7 if i == 0 or i == len(trechos) - 1 else 0.3), c, 64), a - 0.02), (circ(r, c, 64), a + 0.7), (circ(r, c, 64), b - 0.7), (circ(r - recuo * (0.7 if i == 0 or i == len(trechos) - 1 else 0.3), c, 64), b + 0.02)], "x") for i, (r, a, b) in enumerate(trechos)])
    for a, b in canais:
        menos(e, menos(cx(16, a, b, c), cx(10.8, a - 1, b + 1, c)))
    return e


# ---------- Eixo de entrada ----------
def entrada():
    I = I0
    e = eixo(I, [(9.5, 113.9, 130), (13.5, -24, 0.6), (11.5, -56, -23.4), (9.4, -59, -55.4)], (13.4, 114.1), [(32.25, 33.55), (80.15, 81.35)], 0.8)
    r1, _, _ = roda(1, "entrada", 0, 14); mais(e, r1)
    ev = [(r * math.cos(2 * math.pi * i / 72), r * math.sin(2 * math.pi * i / 72)) for i in range(72) for r in ((11.2 if i % 4 in (0, 1) else 9.6),)]
    mais(e, desloca(px(ev, -77, -58.4), I), cx(9.0, -78.5, -76.4, I))
    mais(e, *[]); rosca = [(9.2 if k % 2 else 8.5, -78 - k * 0.6) for k in range(17)]
    mais(e, solido([(circ(r, I, 48), h) for r, h in reversed(rosca)], "x"))
    menos(e, kx(3.4, -90, 3.4, -20, I, 32), kx(3.4, 110, 4.4, 131, I, 32)); pronta(e, "eixo_entrada")
    pronta(arruela(12.2, 17, 14.1, 15.1, I), "arruela_e1")
    bucha("bucha_e6", I, 12.15, 14.4, 15.2, 30.95)
    g, ra, rf = roda(6, "entrada", 15.2, 31); menos(g, cx(14.55, 10, 40, I)); pronta(g, "e6")
    garras("garras_e6", I, 17.7, 24.4, 31.0, 36.0, 15.0, 36.0)
    dentada("arr_e6", I, 31.1, 32.15, 16.7); trava("trava_e6", I, 32.3, 33.5)
    # Dupla deslizante: 4ª, canal do garfo e 3ª num corpo só
    g4, _, _ = roda(4, "entrada", 42, 53.2); g3, _, _ = roda(3, "entrada", 59.25, 72)
    mais(g4, cx(20.9, 50.6, 54, I)); mais(g3, cx(20.6, 59.13, 62.6, I)); mais(g4, cx(16, 50.1, 63.2, I)); mais(g4, g3)                 # abas baixas fazem o canal; o cubo aparece no vão
    menos(g4, desloca(px(estrias(0.14, 1.0), 30, 80), I)); pronta(g4, "e34")
    garras("garras_e4", I, 17.7, 24.0, 42.0, 37.0); garras("garras_e3", I, 16.9, 20.9, 72.0, 77.0)
    # 5ª: anel com cinco janelas cegas do lado da 3ª
    g, _, _ = roda(5, "entrada", 84, 98); mais(g, cx(26.4, 78, 85, I)); menos(g, cx(12.15, 70, 110, I), cx(15.6, 70, 82.5, I), *[desloca(j, I) for j in janelas(16.1, 21.8, 21, 76, 85.5)])
    pronta(g, "e5"); dentada("arr_e5", I, 81.4, 82.4, 15.3); trava("trava_e5", I, 80.2, 81.3)
    g, _, _ = roda(2, "entrada", 98.4, 114); menos(g, desloca(px(estrias(0.1, 0.8), 90, 120), I)); pronta(g, "e2")
    pronta(arruela(9.65, 16, 114.2, 115.2, I), "arruela_e2")
    encolhe(); exportar(f"{SAIDA}/cambio-entrada.glb", RELATORIO.format("entrada"), ["larguras e folgas"])


# ---------- Eixo de saída ----------
def saida():
    e = eixo(O, [(9.7, -14, 13.4), (12, 117.7, 134), (10.6, 133.4, 137.2), (12, 136.6, 161)], (13.2, 118.4), [(46.65, 47.75), (70.25, 71.35), (104.35, 105.25), (118.25, 119.25)], 0.8)
    for k in range(6):                                                    # estrias do pinhão, abertas na ponta, como na p. 214
        f = lambda w: [(9.6, -2.3 * w), (14, -2.8 * w), (14, 2.8 * w), (9.6, 2.3 * w)]; c = solido([(f(0.12), 133.8), (f(1), 138.2), (f(1), 167)], "x"); c.data.transform(Matrix.Rotation(G(60 * k + 30), 4, "X")); menos(e, c)
    menos(e, menos(cx(14, 153.5, 155.2, O), cx(10.4, 149, 158, O)), kx(4.5, 113, 4.5, 168, O, 32)); pronta(e, "eixo_saida")
    pronta(arruela(9.9, 17, -1.3, -0.15, O), "arruela_s1")
    bucha("bucha_s1", O, 9.85, 13.3, 0, 13)
    g, _, _ = roda(1, "saida", 0, 13); menos(g, menos(cx(39, -3, 3.5, O), cx(15.7, -4, 5, O)), cx(13.45, -5, 20, O), *janelas(15.9, 28.2, 21, -4, 20)); pronta(g, "s1")
    # 6ª deslizante: dentes, canal, anel
    g, _, _ = roda(6, "saida", 19, 31); mais(g, cx(17, 30, 37, O), px(circ(25, (0, 0), 96), 36.13, 41)); menos(g, px(estrias(0.14, 1.0), 10, 50), menos(cx(25.9, 15, 22.2, O, 96), cx(16.6, 10, 30, O))); pronta(g, "s6")
    garras("garras_s6d", O, 17.6, 25.8, 22.2, 14.0); garras("garras_s6e", O, 17.5, 24.6, 41.0, 46.0)
    trava("trava_s4", O, 46.7, 47.7); dentada("arr_s4", O, 47.8, 48.85)
    g, _, rf = roda(4, "saida", 42.5, 53.9); menos(g, cx(rf - 2.6, 38, 47, O)); mais(g, cx(16.1, 48.95, 57.6, O)); menos(g, cx(12.15, 30, 70, O), cx(15.7, 40, 48.95, O), *janelas(16.6, 26.2, 21, 40, 60)); pronta(g, "s4")
    dentada("arr_s3", O, 57.75, 58.9)
    g, _, rf = roda(3, "saida", 59.6, 75); menos(g, cx(rf - 2.6, 71, 80, O)); mais(g, cx(16.1, 59.1, 62, O)); menos(g, cx(12.15, 50, 80, O), cx(15.7, 69, 80, O), *janelas(16.6, 26.2, 21, 63.5, 80)); pronta(g, "s3")
    dentada("arr_s3b", O, 69.1, 70.15); trava("trava_s3", O, 70.3, 71.3)
    # 5ª deslizante: anel, canal, dentes
    g, _, _ = roda(5, "saida", 87.13, 99); mais(g, cx(17, 81, 88, O), px(circ(25, (0, 0), 96), 77, 82)); menos(g, px(estrias(0.14, 1.0), 60, 120), menos(cx(25.9, 95.8, 103, O, 96), cx(16.6, 90, 110, O))); pronta(g, "s5")
    garras("garras_s5d", O, 17.5, 24.6, 77.0, 72.0); garras("garras_s5e", O, 17.6, 25.8, 95.8, 104.0)
    trava("trava_s2", O, 104.4, 105.2, 13.4); bucha("bucha_s2", O, 12.15, 14.4, 105.3, 117)
    g, _, _ = roda(2, "saida", 105.3, 117); menos(g, menos(cx(35.5, 110.8, 130, O), cx(15.75, 100, 140, O)), cx(14.55, 100, 130, O), *janelas(15.9, 28.2, 21, 100, 130)); pronta(g, "s2")
    pronta(arruela(12.15, 18, 117.1, 118.1, O), "arruela_s2"); trava("trava_s2b", O, 118.3, 119.2, 15)
    # Colar com anel de borracha, pinhão de 14 dentes, placa e dois parafusos. O pinhão é o da corrente 520, no tamanho dele: `r_` desfaz a redução da exportação. Os parafusos ficam a uns 20 mm do centro na foto da p. 89
    pronta(arruela(12.1, 15.5, 121.5, 132.5, O), "colar", 0.5); r_ = 1 / E; pf_ = lambda a: (19.0 * r_ * math.cos(G(a)), 19.0 * r_ * math.sin(G(a)))
    pronta(malha(*toro(0, 0, 135.3, 11.9, 1.2)), "anel_o")
    pr = roda_corrente(14, 15.875 * r_, 140, 145.5, 5.15 * r_, r_); mais(pr, cx(23.2 * r_, 138.6, 146.2, O)); f = px([(r * math.cos(G(a)), r * math.sin(G(a))) for k in range(6) for r, a in ((12.15, 60 * k - 20), (12.15, 60 * k - 10), (12.15, 60 * k), (12.15, 60 * k + 10), (12.15, 60 * k + 20), (10.0, 60 * k + 23), (9.95, 60 * k + 30), (10.0, 60 * k + 37))], 133, 163)
    menos(pr, f); menos(pr, *[cx(2.6 * r_, 133, 153, pf_(a), 24) for a in (30, 210)]); pronta(pr, "pinhao", 0.3)
    p = px(casco([(0, 0, 15.5), (*pf_(30), 5.2 * r_), (*pf_(210), 5.2 * r_)]), 146.3, 148.3)
    menos(p, cx(12.3, 143, 153, O), *[cx(3.2 * r_, 143, 153, pf_(a), 24) for a in (30, 210)]); pronta(p, "placa_pinhao", 0.2)
    pf = [mais(px(circ(5.2 * r_, pf_(a), 6), 149.2, 152.4), cx(5.6 * r_, 148.4, 149.4, pf_(a), 32), cx(2.45 * r_, 139.5, 149, pf_(a), 24)) for a in (30, 210)]
    pronta(juntar(*pf), "parafusos_pinhao")
    encolhe(); exportar(f"{SAIDA}/cambio-saida.glb", RELATORIO.format("saida"), ["larguras e folgas"])


def toro(y, z, x, R, r, n=56, k=12):
    vs = [(x + r * math.sin(2 * math.pi * j / k), y + (R + r * math.cos(2 * math.pi * j / k)) * math.cos(2 * math.pi * i / n), z + (R + r * math.cos(2 * math.pi * j / k)) * math.sin(2 * math.pi * i / n)) for i in range(n) for j in range(k)]
    return vs, [[i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j] for i in range(n) for j in range(k)]


def roda_corrente(z, passo, a, b, rr, r_=1.0):
    """Roda da corrente de `z` dentes e passo `passo`. `r_`: aumento que a exportação desfaz. `rr`: raio do vale; o rolete da 520 (passo de 5/8 pol, fatos corrente.passo) tem 10,16 mm de diâmetro (ISO 606)."""
    rp = passo / (2 * math.sin(math.pi / z)); P = []
    for i in range(z):
        c = 2 * math.pi * i / z                                           # vão do rolo em c, dente em c + passo/2
        for k in range(9):
            t = G(125) * (k / 4 - 1); P.append((rp * math.cos(c) - rr * math.cos(c + t), rp * math.sin(c) - rr * math.sin(c + t)))
        d = c + math.pi / z; P += [((rp + 4.0 * r_) * math.cos(d - 0.035), (rp + 4.0 * r_) * math.sin(d - 0.035)), ((rp + 4.0 * r_) * math.cos(d + 0.035), (rp + 4.0 * r_) * math.sin(d + 0.035))]
    lim = lambda q: [((min(math.hypot(*p), q) / math.hypot(*p)) * p[0], (min(math.hypot(*p), q) / math.hypot(*p)) * p[1]) for p in P]
    return solido([(lim(rp + 1.5 * r_), a), (P, a + 1.4), (P, b - 1.4), (lim(rp + 1.5 * r_), b)], "x")


# ---------- Tambor, garfos e estrela ----------
CURSO = 5.0
POS = {1: 0.0, "N": 30.0, 2: 60.0, 3: 120.0, 4: 180.0, 5: 240.0, 6: 300.0}
# Para onde cada garfo leva a engrenagem dele em cada marcha: +1 = para a esquerda da moto (+X)
ALVO = {"s6": {1: -1, 4: 1}, "e34": {5: 1, 6: -1}, "s5": {2: 1, 3: -1}}
suave = lambda t: t * t * (3 - 2 * t)


def curso(peca, fi):
    """Deslocamento (mm) que o sulco impõe com o tambor em `fi` graus. Sai da marcha antes do meio do caminho e só entra na outra depois."""
    fi %= 360; nos = [(p, ALVO[peca].get(k, 0)) for k, p in POS.items()] + [(330.0, 0), (360.0, ALVO[peca].get(1, 0))]
    for (a, va), (b, vb) in zip(nos, nos[1:]):
        if a <= fi <= b:
            m = b - a
            if m > 45:                                                    # 60 graus: solta de 8 a 29, prende de 31 a 52
                d = fi - a; return CURSO * (va * (1 - suave(max(0, min(1, (d - 8) / 21)))) + vb * suave(max(0, min(1, (d - 31) / 21))))
            d = fi - a; return CURSO * (va + (vb - va) * suave(max(0, min(1, (d - 6) / 18)))) if va == 0 else CURSO * (va + (vb - va) * suave(max(0, min(1, (d - 6) / 18))))
    return 0.0


CANAL = {"s6": 33.565, "e34": 56.565, "s5": 84.565}                       # meio do canal do garfo em cada peça que desliza
VARAO = {"s6": VA_S, "e34": VA_E, "s5": VA_S}
CENTRO = {"s6": O, "e34": I, "s5": O}
angulo = lambda c, p: math.atan2(p[1] - c[1], p[0] - c[0])


def sulco(peca, n=220, larg=4.65, r0=R_TAMBOR - 4.2, r1=R_TAMBOR + 3):
    """Ferramenta em anel que corta o sulco: as duas bordas são a envoltória de uma fresa redonda que anda pelo caminho do pino,
    com as quinas de cima bem quebradas, contada no fundo do sulco, onde o pino (reto) ocupa mais ângulo que no alto."""
    psi, w, m = angulo(D, VARAO[peca]), larg / 2, 1440; g0 = G(0.43); c = [CANAL[peca] + curso(peca, math.degrees(psi - g0) - 360 * i / m) for i in range(m)]; ds = (R_TAMBOR - 4.2) * 2 * math.pi / m; k = int(w / ds); vs = []
    for i in range(n):
        j = i * m // n; h = [(c[(j + q) % m], math.sqrt(max(0, w * w - (q * ds) ** 2))) for q in range(-k, k + 1)]; lo, hi = min(x - y for x, y in h), max(x + y for x, y in h); a = g0 + 2 * math.pi * i / n
        vs += [(x, D[0] + r * math.cos(a), D[1] + r * math.sin(a)) for x, r in ((lo, r0), (hi, r0), (hi, R_TAMBOR - 2.4), (hi + 4.6, r1), (lo - 4.6, r1), (lo, R_TAMBOR - 2.4))]
    return malha(vs, [[i * 6 + j, i * 6 + (j + 1) % 6, ((i + 1) % n) * 6 + (j + 1) % 6, ((i + 1) % n) * 6 + j] for i in range(n) for j in range(6)])


def ro_rolete(b):
    """Distância do centro do rolete ao centro do tambor, no ângulo `b` da estrela (graus, 0 = 1ª): ele rola por cima de seis pontas iguais, quase triangulares.
    O ponto morto fica numa covinha rasa no alto da ponta entre a 1ª e a 2ª (suposta)."""
    b %= 360; t = (b % 60) - 30; q = abs(G(t)); ro = C_PONTA * math.cos(q) + math.sqrt(max(0, (R_ROL + R_PONTA) ** 2 - (C_PONTA * math.sin(q)) ** 2))
    if math.atan2(ro * math.sin(q), ro * math.cos(q) - C_PONTA) > T_LADO: ro = (C_LADO + R_ROL) / math.cos(T_LADO - q)      # saiu da ponta redonda: rola pelo lado reto
    return ro - (0.5 * math.cos(G(t * 90 / 9)) ** 2 if b < 60 and abs(t) < 9 else 0)


def estrela_contorno(n=360):
    """Forma da estrela: tudo o que o rolete nunca varre (came exato do trinco)."""
    rep = math.degrees(math.atan2(RODIR[1], RODIR[0])); C = [(ro_rolete(b / 2), G(rep - b / 2)) for b in range(720)]; out = []
    for i in range(n):
        a = 2 * math.pi * i / n; m = 1e9
        for ro, c in C:
            d = (a - c + math.pi) % (2 * math.pi) - math.pi
            if abs(d) < 0.5:
                q = R_ROL ** 2 - (ro * math.sin(d)) ** 2
                if q > 0: m = min(m, ro * math.cos(d) - math.sqrt(q))
        out.append((D[0] + (m - 0.04) * math.cos(a), D[1] + (m - 0.04) * math.sin(a)))
    return out


def garfo(peca, nome, rfundo, rfora, corta, esp=4.965):
    """Garfo como nas fotos das p. 215 e 216: cubo comprido, haste que nasce larga no cubo e afina, C aberto de braços finos, e uma sapata mais grossa
    em cada ponta (só ela tem a espessura do manual e encosta no canal). A base do pino é em D: um lado reto, o outro redondo.
    `corta`: raio, a partir do centro da engrenagem, em que a haste ainda precisa caber no canal."""
    c, v, xm = CENTRO[peca], VARAO[peca], CANAL[peca]; L = dist(c, v); a = angulo(c, v); h = esp / 2; fino = 1.7; fim = 90; M = 36
    # referencial local: origem no centro da engrenagem, +p para o eixo do garfo
    def ponto(t):
        q = G(fim * t); u = math.sqrt(t * t + 0.0324) - 0.18 * (1 - abs(t)) - 0.01603 * abs(t)      # |t| com o bico do meio arredondado: com raio pequeno, a faixa se cruzava ali
        w = 3.3 - 1.1 * math.sin(math.pi * min(1, u * 1.15)) + (0.0 if abs(t) < 0.8 else 2.6 * (abs(t) - 0.8)); lim = (rfora - rfundo - 0.45) / 2; w -= max(0, w - lim) * suave(min(1, abs(t) / 0.3))
        rm = rfundo + 0.25 + w + 3.2 * (1 - u) ** 2; return (rm * math.cos(q), rm * math.sin(q), w)
    C = [ponto(k / M) for k in range(-M, M + 1)]; raiz = C[M][0]
    ob = cx(10.0, xm - 13.5, xm + 13.5, (L, 0), 96)
    haste = lambda p, w: casco([(L, 0, 7.43), (p, 0, w)], 47)
    mais(ob, px(contorno_faixa(C), xm - fino, xm + fino))
    mais(ob, solido([(haste(L - 6, 6.0), xm - 4.2), (haste(corta + 0.6, 5.0), xm - h + 0.1), (haste(raiz + 1.5, 4.2), xm - fino + 0.3), (haste(raiz + 1.5, 4.2), xm + fino - 0.3), (haste(corta + 0.6, 5.0), xm + h - 0.1), (haste(L - 6, 6.0), xm + 4.2)], "x"))
    for sg in (1, -1): mais(ob, px(contorno_faixa([(y, z, w + 0.11) for y, z, w in (ponto(sg * (0.757 + 0.243 * k / 11)) for k in range(12))], 13), xm - h, xm + h))
    cabeca = angulo(v, D) - a; d = Vector((0, math.cos(cabeca), math.sin(cabeca))); ex = Vector((1, 0, 0)); tg = d.cross(ex)
    D_ = [(4.6, -5.0), (4.6, 5.0)] + [(5.0 * math.cos(q), 5.0 * math.sin(q)) for q in (math.pi / 2 + math.pi * k / 24 for k in range(25))]      # (ao longo de X, em volta do cubo)
    base = px(D_, 3, 11.2); base.data.transform(Matrix(((d.x, ex.x, tg.x, xm), (d.y, ex.y, tg.y, L), (d.z, ex.z, tg.z, 0), (0, 0, 0, 1)))); mais(ob, base)
    menos(ob, cx(rfundo + 0.45, xm - 10, xm + 10, (0, 0), 128), cx(6.01, xm - 30, xm + 30, (L, 0), 72))
    q = lambda r: (xm, L + r * d.y, r * d.z); mais(ob, ligar(q(6.8), q(R_VARAO - R_TAMBOR + 3.7), 2.235, 40))
    ob.data.transform(Matrix.Rotation(a, 4, "X")); desloca(ob, c); return pronta(ob, nome, 0.25)


def mola(c, a, b, r, fio, voltas, n=18):
    return tubo([(a + fio + (b - a - 2 * fio) * i / (voltas * n), c[0] + r * math.cos(2 * math.pi * i / n), c[1] + r * math.sin(2 * math.pi * i / n)) for i in range(int(voltas * n) + 1)], fio, 8)


def seletor():
    # Proporções da p. 216 medidas em pixels: comprimento total 2,34 diâmetros; ponta comprida de 0,36 por 0,58 diâmetro, ponta curta de 0,13 por 0,78
    B = R_TAMBOR; t = cx(B, 15.6, 96, D, 120)
    bolsos = [px(setor(B - 5.5, B + 5, q, 18, 10, 1.6), 65.4, 75.8) for q in (55.7, 145.7, 325.7)] + [px(setor(B - r, B + 5, q, w, 12, 1.4), a, bb) for q, w, a, bb, r in ((20.8, 24, 14, 20.5, 3.0), (140.7, 30, 14, 19.0, 3.0), (260.7, 20, 14, 22.0, 3.0), (75.8, 26, 93.4, 98, 4.0), (195.8, 30, 94.0, 98, 4.0), (310.7, 20, 93.0, 98, 4.0))]
    for q in bolsos: desloca(q, D)
    menos(t, *bolsos)
    menos(t, *[menos(cx(B + 4, a, b, D, 96), cx(r, a - 1, b + 1, D, 96)) for a, b, r in ((22.6, 24.4, B - 2.0), (44.0, 46.6, B - 2.2))])
    menos(t, *[sulco(p) for p in CANAL])
    furos = [ligar((70.6, D[0] + 7.5 * math.cos(a), D[1] + 7.5 * math.sin(a)), (70.6, D[0] + 30 * math.cos(a), D[1] + 30 * math.sin(a)), 5.3, 36) for a in (0.2, 1.77, 3.34, 4.7)]
    menos(t, *furos); mais(t, cx(16.8, 12.9, 16, D, 72), cx(12.4, 95.5, 111, D, 64)); menos(t, cx(7, 60, 140, D, 40), cx(2.6, -30, 70, D, 32)); pronta(t, "tambor")
    # O topo do tambor desce em degraus até a estrela (foto da p. 90 impressa da FI ABS). Nas duas pontas, quem chega até ele é a parede, e não uma luva
    pronta(juntar(menos(cx(12.6, 6.4, 12.8, D, 72), cx(2.6, -30, 20, D, 32), cx(1.6, 0, 9, (D[0] + 8.2, D[1] + 2), 24))), "luva_tambor")
    garfo("s6", "garfo_6", 17 * E, 25.2 * E, 37.6 * E); garfo("s5", "garfo_5", 17 * E, 25.2 * E, 41.2 * E); garfo("e34", "garfo_34", 16 * E, 21.3 * E, 35.4 * E)
    for nome, v, a, b in (("varao_saida", VA_S, -2, 116), ("varao_entrada", VA_E, -8, 122)):
        w = solido([(circ(5.2, v, 56), a), (circ(5.9875, v, 56), a + 0.8), (circ(5.9875, v, 56), b - 0.8), (circ(5.2, v, 56), b)], "x"); menos(w, cx(3.4, a - 1, a + 14, v, 32), cx(3.4, b - 14, b + 1, v, 32)); pronta(w, nome)
    pronta(mola(VA_S, -7.7, 6, 2.7, 0.42, 9), "mola_varao_1"); pronta(mola(VA_S, 108, 121.7, 2.7, 0.42, 9), "mola_varao_2")
    e = px(estrela_contorno(), -24, -17); mais(e, cx(12.6, -25.2, -23.8, D, 72), cx(11.8, -17.2, -14.7, D, 48)); menos(e, cx(6.2, -30, -20.5, D, 40), cx(3.1, -30, -5, D, 32))
    rep = angulo(D, T); mais(e, *[solido([(circ(1.7, (D[0] + 10.5 * math.cos(q), D[1] + 10.5 * math.sin(q)), 28), -31), (circ(2.1, (D[0] + 10.5 * math.cos(q), D[1] + 10.5 * math.sin(q)), 28), -30.4), (circ(2.1, (D[0] + 10.5 * math.cos(q), D[1] + 10.5 * math.sin(q)), 28), -23.5)], "x") for q in (rep + G(30 + 60 * k) for k in range(6))]); entra(pronta(e, "estrela", 0.0))
    b = mais(cx(5.6, -24.4, -20.6, D, 40), cx(2.45, -21, -2, D, 28)); menos(b, px(circ(2.6, D, 6), -26, -22)); entra(pronta(b, "parafuso_estrela", 0.25))
    exportar(f"{SAIDA}/cambio-seletor.glb", RELATORIO.format("seletor"), ["desenho dos sulcos", "lugar do tambor e dos eixos dos garfos", "ponto morto num vale raso entre a 1ª e a 2ª"])


# ---------- Trinco, eixo da troca, garra e pedal. Garra: referencial local com o eixo da troca na origem e +p virado para o tambor ----------
def para_fora(ob):
    ob.data.transform(Matrix.Translation((FORA, 0, 0))); return ob


def tr(ob):
    ob.data.transform(Matrix.Rotation(angulo(T, D), 4, "X")); return desloca(ob, T)


def contorno_faixa(P, n=14):
    """Contorno liso de uma faixa de largura variável: lados deslocados do caminho [(y, z, raio)] e pontas redondas."""
    m = len(P); T_ = [math.atan2(P[min(i + 1, m - 1)][1] - P[max(i - 1, 0)][1], P[min(i + 1, m - 1)][0] - P[max(i - 1, 0)][0]) for i in range(m)]
    pt = lambda c, a: (c[0] + c[2] * math.cos(a), c[1] + c[2] * math.sin(a)); meia = math.pi / 2
    return [pt(P[i], T_[i] - meia) for i in range(m)] + [pt(P[-1], T_[-1] - meia + math.pi * k / n) for k in range(1, n)] + [pt(P[i], T_[i] + meia) for i in reversed(range(m))] + [pt(P[0], T_[0] + meia + math.pi * k / n) for k in range(1, n)]


def troca():
    q0 = (D[0] + RO0 * RODIR[0], D[1] + RO0 * RODIR[1]); ev = angulo(q0, PT); fora = (-math.sin(ev), math.cos(ev)); Lb = dist(q0, PT)
    if (q0[0] + fora[0] - D[0]) ** 2 + (q0[1] + fora[1] - D[1]) ** 2 < (q0[0] - D[0]) ** 2 + (q0[1] - D[1]) ** 2: fora = (-fora[0], -fora[1])
    # Braço quase reto e largo, por fora da estrela: olhal do rolete, cintura leve, e largo no pino, como na p. 211
    larga = lambda t: 5.0 + 0.9 * t / 0.55 - 0.9 * math.sin(math.pi * min(1, t / 0.55)) if t < 0.55 else 5.9 + 2.9 * suave((t - 0.55) / 0.45)
    P = [(q0[0] + (PT[0] - q0[0]) * t + fora[0] * 1.9 * math.sin(math.pi * t), q0[1] + (PT[1] - q0[1]) * t + fora[1] * 1.9 * math.sin(math.pi * t), larga(t)) for t in (k / 14 for k in range(15))]
    b = px(contorno_faixa(P), -27.7, -24.95)
    mais(b, cx(6.6, -25.4, -16.8, PT, 48)); menos(b, cx(4.15, -40, 0, PT, 40), cx(1.75, -40, 0, q0, 28)); mais(b, cx(1.3, -28.2, -26, (P[8][0] + fora[0] * (P[8][2] - 0.6), P[8][1] + fora[1] * (P[8][2] - 0.6)), 24)); entra(pronta(b, "braco_trinco", 0.45))
    r = mais(cx(R_ROL, -24.6, -21.4, q0, 56), cx(1.65, -28.0, -22, q0, 28), cx(2.7, -28.2, -27.8, q0, 32)); entra(pronta(r, "rolete", 0.25))
    p = mais(cx(4.0, -28.4, -8, PT, 40), cx(7.6, -29.2, -27.85, PT, 48), px(circ(6.2, PT, 48), -30.6, -29)); menos(p, px(circ(2.9, PT, 6), -33, -29.2)); entra(pronta(p, "pino_trinco", 0.3))
    k = 28; nv = 4; ga = (P[8][0] + fora[0] * (P[8][2] - 1), P[8][1] + fora[1] * (P[8][2] - 1)); f0 = angulo(PT, ga)
    voltas = [(-23.6 + 6.2 * i / (nv * k), PT[0] + 8.4 * math.cos(2 * math.pi * i / k + f0), PT[1] + 8.4 * math.sin(2 * math.pi * i / k + f0)) for i in range(nv * k + 1)]
    entra(pronta(tubo([(-24.1, *ga), (-23.8, ga[0] * 0.8 + PT[0] * 0.2, ga[1] * 0.8 + PT[1] * 0.2)] + voltas + [(-17.4, PT[0] + 8.4 * math.cos(f0) - 8 * math.sin(f0), PT[1] + 8.4 * math.sin(f0) + 8 * math.cos(f0))], 0.65, 10), "mola_trinco"))
    # Eixo com a chapa principal soldada: duas pontas viradas (batentes), aba da mola de retorno e janela da mola da garra
    e = solido([(circ(5.6, (0, 0), 56), DENTRO - 44), (circ(6.5, (0, 0), 56), DENTRO - 43), (circ(6.5, (0, 0), 56), 167 + FORA)], "x"); ser = [(r * math.cos(2 * math.pi * i / 80), r * math.sin(2 * math.pi * i / 80)) for i in range(80) for r in ((6.45 if i % 4 < 2 else 5.8),)]
    menos(e, menos(cx(9, 152 + FORA, 180 + FORA, O), px(ser, 150 + FORA, 181 + FORA)), menos(cx(9, 161 + FORA, 163.4 + FORA, O), cx(5.2, 160 + FORA, 164.4 + FORA, O))); pronta(tr(e), "eixo_troca")
    # Chapa pela foto da p. 9-24 (P135), medida em (p, q) com os 69,6 mm do eixo de troca ao tambor como régua: um chifre alto e virado atrás, bico curto na frente,
    # cava em volta da estrela, janela comprida da mola da unha e, embaixo, a aba com o rasgo do pino de retorno
    L = ALONGA; y = lambda p, q, r: (p, TRAS * q, r); faixa = lambda *C: [px(casco([c0, c1], 36), -36, -33) for c0, c1 in zip(C, C[1:])]
    ch = mais(px(casco([y(0, 0, 9.5), y(18, 7.5, 7), y(43, 13.5, 7.5), y(46, -8.5, 7), y(30, -14, 7), y(4, -4, 9)], 48), -36, -33), px(casco([y(5, -8, 7), y(15.5, -21.3, 11.5), y(31, -13, 7)], 48), -36, -33),
              *faixa(y(43, 14.5, 7.5), y(50, 21.8, 4.4), y(56.2, 24.6, 3.0), y(60.5, 23.6, 2.2)), *faixa(y(45, -9.5, 7), y(49.5, -16.0, 3.4), y(52.5, -21.5, 2.4)))
    mais(ch, px(casco([y(60.3, 23.8, 1.7), y(56.5, 26.0, 1.7)], 28), -34, -26), px([giraT(u, v) for u, v in ((-21, -3), (-17, -3), (-17, 3), (-21, 3))], -34, -17.5)); menos(ch, cx(19.4, -40, -30, (L_T, 0), 96))
    fundido(ch, 0.35, 8, 5000); menos(ch, px(casco([(p, q, 1.2) for p in (12.6, 30.6) for q in (-4.4, 4.4)], 40), -40, -30), px(casco([(37.2, 0, 4.9), (42, 0, 4.9)], 40), -40, -30), cx(6.6, -40, -30, O))
    for k in range(-3, 3): menos(ch, px(casco([(*giraT(-27.5 * math.cos(G(5 * k + j)), -27.5 * math.sin(G(5 * k + j))), 4.0) for j in (0, 5)], 32), -40, -30))
    entra(pronta(tr(ch), "chapa_troca"))
    # Garra que desliza na chapa: rasgo no eixo, dois dentes que pegam os pinos da estrela, e o pino onde a mola encosta
    g = px(casco([(0, 0, 11), (20 + L, 0, 10.6)], 48), -31.6, -28.4)
    dente = lambda s: [((rr + L) * math.cos(G(an * APERTA)), (rr + L) * math.sin(G(an * APERTA))) for rr, an in ((22, s * 2), (30.6, s * 6), (30.6, s * 12.15), (36.4, s * 12.15), (36.6, s * 14.5), (33, s * 19), (24, s * 21))][::s]
    mais(g, px(dente(1), -31.6, -28.4), px(dente(-1), -31.6, -28.4)); menos(g, px(casco([(-0.4, 0, 6.7), (4.4, 0, 6.7)], 48), -40, -20)); mais(g, cx(4.2, -38.4, -31, (41.6, 0), 40), px([(27.6, -3.4), (30, -3.4), (30, 3.4), (27.6, 3.4)], -39.2, -31)); menos(g, *[]); entra(pronta(tr(g), "garra", 0.25))
    # Mola de retorno: corpo parado e duas pernas que a aba empurra, uma de cada vez
    W = 16; entra(pronta(tr(tubo([(-26.4 + 7.6 * i / (3 * W), *giraT(10 * math.cos(2 * math.pi * i / W + 2.75), 10 * math.sin(2 * math.pi * i / W + 2.75))) for i in range(3 * W + 1)], 0.9, 10)), "mola_retorno"))
    for nome, s, x in (("perna_1", 1, -24.4), ("perna_2", -1, -20.6)):
        entra(pronta(tr(tubo([(x, *giraT(-12.4, s * 4.3)), (x, *giraT(-33, s * 4.3))], 0.9, 10)), nome))
    pr = mais(cx(3.2, -35, -9, giraT(-27.5, 0), 40), cx(4.7, -17.4, -14.2, giraT(-27.5, 0), 40)); entra(pronta(tr(pr), "pino_retorno", 0.3))
    # Braço de fora, tirante e pedal (as três peças formam um paralelogramo)
    lig = lambda a, bb, r: ligar(a, bb, r, 28)
    y0, z0 = T; b2 = mais(cx(10, 153, 160, T, 48), px(casco([(y0, z0, 7.5), (y0 - 34, z0, 5.5)], 48), 153.6, 159.4), cx(3, 158, 171, (y0 - 34, z0), 28)); menos(b2, px([(y0 - 0, z0 - 0.8), (y0 + 14, z0 - 0.8), (y0 + 14, z0 + 0.8), (y0, z0 + 0.8)], 150, 164), cx(6.62, 150, 164, T, 48))
    para_fora(b2); pronta(b2, "braco_externo", 0.5)
    Q = PED; h = mais(lig((167.5, y0 - 34, z0 - 5), (167.5, Q[0] - 34, Q[1] + 5), 2.7), *[mais(cx(6.4, 163.8, 170.6, c, 40)) for c in ((y0 - 34, z0), (Q[0] - 34, Q[1]))]); menos(h, *[cx(3.15, 160, 175, c, 28) for c in ((y0 - 34, z0), (Q[0] - 34, Q[1]))]); para_fora(h); pronta(h, "tirante", 0.4)
    ALV = 172.5
    # Alavanca de pé: braço chato que afina e sobe de leve para a frente, com a ponteira de borracha atravessada, onde o pé encosta
    C = [(0, 0, 10.0), (3, 26, 6.6), (9, 58, 5.4), (15, 92, 5.0), (12, 128, 7.4)]; C = [(Q[0] + y, Q[1] + z, rr) for y, z, rr in C]; pe = C[-1][:2]
    p = mais(cx(10.5, 163, 183, Q, 48), px(casco([(Q[0], Q[1], 9), (Q[0] - 34, Q[1], 5)], 40), ALV, 178.5), cx(3, 161.5, 175, (Q[0] - 34, Q[1]), 28), *[px(casco([c0, c1], 40), ALV + 0.5, 179.5) for c0, c1 in zip(C, C[1:])], cx(5, 174, 224, pe, 32))
    fundido(p, 0.9, 4, 5000); menos(p, cx(6.1, 150, 200, Q, 40)); para_fora(p); pronta(p, "pedal")
    bo = mais(cx(8.4, 182, 222.6, pe, 40), cx(11.4, 219.6, 223.4, pe, 40), cx(10.6, 181.6, 184.4, pe, 40), *[cx(9.8, 186.2 + 3.7 * k, 188.4 + 3.7 * k, pe, 40) for k in range(9)]); menos(bo, cx(5.4, 170, 230, pe, 40)); para_fora(bo); pronta(bo, "borracha_pedal", 0.3)
    pronta(mais(cx(6, 181.3, 204, Q, 40), px(circ(9, Q, 6), 203.4, 208)), "pino_pedal", 0.3)
    # Paredes da carcaça e rolamentos, em forma simples
    fora = casco([(*O, 60 * E), (*I, 48 * E), (*D, 32), (*T, 22), (*PT, 14), (T[0] - 24, T[1] - 11, 8)], 72)
    furos = lambda a, bb, l: [cx(r, a, bb, c, 56) for c, r in l]
    # A troca mora num rebaixo da parede (P135): boca aberta do lado da embreagem, beirada em volta e fundo rente ao tambor, com folga para as rodas dos dois eixos
    boca = lambda f: casco([(*D, 24 + f), (*PT, 12 + f), (*T, 17 + f), *[(*mmT(*giraT(-33, v)), 7 + f) for v in (16, -16)], *[(*mmT(p * math.cos(v) - TRAS * q * math.sin(v), p * math.sin(v) + TRAS * q * math.cos(v)), r + f) for p, q, r in ((60.3, 24, 4), (43, 14.5, 9), (51, -15, 4), (31, -14, 8), (21, -26.5, 8.5), (9, -24, 9)) for v in (G(-15), 0.0, G(15))]], 72)
    d = menos(px(fora, -14, -8.2), px(boca(0), -20, 0)); mais(d, menos(px(boca(3), -14, 9.8), px(boca(0), -20, 7.0))); menos(d, *furos(-20, 20, [(O, 19.2 * E), (I, 22.2 * E), (D, 19.6), (T, 6.8), (PT, 4.1), (mmT(*giraT(-27.5, 0)), 3.3), (VA_S, 8.2), (VA_E, 8.2)]), cx(39.5, -8.1, 20, O, 72), cx(24, -8.1, 20, I, 72))
    pronta(d, "parede_direita")
    es = mais(px(fora, 122.2, 128), cx(16.5, 101, 124, D, 64)); menos(es, *furos(100, 121, [(D, 12.7)]), *furos(110, 140, [(O, 22.2 * E), (I, 19.2 * E), (T, 6.8)])); pronta(es, "parede_esquerda")
    rol = [menos(cx(b0, x0, x1, c, 56), cx(a0, x0 - 1, x1 + 1, c, 56)) for c, a0, b0, x0, x1 in ((O, 9.8 * E, 19.1 * E, -14, -5), (I, 13.65 * E, 22.1 * E, -14, -5), (D, 12.75, 19.5, 6.4, 9.8), (O, 15.6 * E, 22.1 * E, 120, 128), (I, 9.6 * E, 19.1 * E, 119, 128))]; pronta(juntar(*rol), "rolamentos")
    exportar(f"{SAIDA}/cambio-troca.glb", RELATORIO.format("troca"), ["lugar do eixo da troca e do trinco", "comprimento do pedal, do braço e do tirante", "carcaça em forma simples"])


PED = (T[0], T[1] - 92.0)                                                  # pino do pedal, atrás do eixo da troca
mmT = lambda p, q: (T[0] + p * math.cos(angulo(T, D)) - q * math.sin(angulo(T, D)), T[1] + p * math.sin(angulo(T, D)) + q * math.cos(angulo(T, D)))      # do referencial da unha para o do câmbio
_q = -(PT[0] - T[0]) * math.sin(angulo(T, D)) + (PT[1] - T[1]) * math.cos(angulo(T, D)); TRAS = -1.0 if _q > 0 else 1.0     # lado de trás da moto, na unha: o contrário do pino do trinco
_g = math.radians(180 - 48) * TRAS                                         # P135: o pino de retorno fica à frente e abaixo do eixo de troca (foto da p. 9-24), e não atrás dele
giraT = lambda p, q: (p * math.cos(_g) - q * math.sin(_g), p * math.sin(_g) + q * math.cos(_g))

if __name__ == "__main__":
    QUAIS = [a for a in sys.argv[sys.argv.index("--") + 2:] if a != "depurar"]
    print("LUGARES", {k: tuple(round(q, 3) for q in v) for k, v in dict(I=I, D=D, VA_S=VA_S, VA_E=VA_E, T=T, PT=PT, PED=PED).items()})
    for f in (entrada, saida, seletor, troca):
        if not QUAIS or f.__name__ in QUAIS:
            limpar(); f()
