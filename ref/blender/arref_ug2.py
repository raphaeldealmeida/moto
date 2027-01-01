"""Arrefecimento da NS200 UG2 em peças fechadas: radiador e ventoinha, termostato, bomba d'água e mangueiras (P42).

Uso: blender -b --python ref/blender/arref_ug2.py -- <radiador|termostato|bomba|mangueiras> <saida.glb> <relatorio.json>

Fonte da forma: foto do radiador JL601200 (Fasmotos, vista de frente), desenhos JL601200 e JP601235 (99rpm), pranchas 2, 12 e 14 da UG2,
pranchas 3, 13 e 15 do BS IV, manual de serviço p. 4-4, 4-9, 4-10 e 4-15, e nota de treinamento da Pulsar 200 NS, p. 67.
Contagens nas fotos: 21 fileiras claras no núcleo (perfil de brilho da foto, passo de 24 px em 485 px); 6 pás no rotor da bomba (p. 4-10, a cada
60 graus); 5 pás na ventoinha (quatro visíveis no desenho JP601235, a uns 70 graus uma da outra).
O caracol da bomba abre no sentido anti-horário para quem olha pelo lado direito, e as pás são curvadas para trás nesse giro: é o giro do balanceador.
Nada foi extrudado de contorno traçado de foto: são cilindros, cascos e seções com as proporções lidas nas fotos. Escala: largura do núcleo, 260 mm
(fato arrefecimento.radiador_largura, suposto).
Referenciais (mm). Radiador: X normal ao núcleo para a frente, Y esquerda da moto, Z para cima no plano do núcleo, origem no centro do núcleo.
Termostato: Z para fora do motor, X para a frente e para baixo, origem no plano entre cabeçote e tampa. Bomba: Z para fora (direita da moto), X para a
frente, Y para cima, origem no eixo do rotor, no plano da junta. Mangueiras: referencial da moto (x frente, y esquerda, z cima, do contato traseiro).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solidos import *  # noqa: E402,F403

QUAL, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
# Saída de baixo do radiador: desce reta uns 17 mm, dobra 38 graus para o meio e acaba 32 mm abaixo do miolo (29 e 35 nas fotos 1 e 5 do JL601234, com o miolo de 266 mm como régua; P135)
R_ = lambda p: Vector(p)
SAI_A, SAI_B, SAI_C, SAI_D = (-3, -149, -81.4), (-3, -149, -97), (-4, -146.5, -104), (-6, -129.5, -126)
limpar()
_pronta = pronta
pronta = lambda ob, nome, bisel=0.0: _pronta(ob, nome, bisel, segmentos=2)
furo = lambda ob, r, h0, h1, c=(0, 0), eixo="z", n=36: menos(ob, cil(r, h0, h1, c, eixo, n))
sen, cos, PI = math.sin, math.cos, math.pi


def torno(perfil, n=64):
    """Revolução em volta de Z de um perfil fechado [(raio, altura), ...] que não toca o eixo."""
    m = len(perfil); vs = [(r * cos(2 * PI * i / n), r * sen(2 * PI * i / n), h) for i in range(n) for r, h in perfil]
    return malha(vs, [[i * m + k, i * m + (k + 1) % m, ((i + 1) % n) * m + (k + 1) % m, ((i + 1) % n) * m + k] for i in range(n) for k in range(m)])


def curva(P, passos=6, retas=""):
    """Catmull-Rom pelos pontos; o primeiro ("i") e o último ("f") trecho podem ser retos, para encaixar em outra peça."""
    P = [Vector(p) for p in P]; A, Z = P[0], P[-1]
    if "i" in retas:
        P = P[1:]
    if "f" in retas:
        P = P[:-1]
    if retas:
        ini = [A.lerp(P[0], k / 4) for k in range(4)] if "i" in retas else []; fim = [P[-1].lerp(Z, k / 4) for k in range(1, 5)] if "f" in retas else []
        d0 = (P[0] - A).normalized() * (P[1] - P[0]).length if ini else P[1] - P[0]; d1 = (Z - P[-1]).normalized() * (P[-1] - P[-2]).length if fim else P[-1] - P[-2]
        return ini + _catmull([P[1] - 2 * d0] + P + [P[-2] + 2 * d1], passos) + fim
    return _catmull([2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]], passos)


def _catmull(Q, passos):
    out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for k in range(passos):
            t = k / passos; out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [Q[-2]]


def cano(P, ro, ri, n=24):
    """Tubo oco ao longo dos pontos. `ro` pode ser função da fração do comprimento."""
    P = [Vector(p) for p in P]; vs = []; up = None; N = len(P)
    for i, p in enumerate(P):
        d = (P[min(i + 1, N - 1)] - P[max(i - 1, 0)]).normalized(); e = (up - d * up.dot(d)).normalized() if up else d.orthogonal().normalized(); up = e; f = d.cross(e)
        for r in (ro(i / (N - 1)) if callable(ro) else ro, ri):
            vs += [p + (e * cos(2 * PI * k / n) + f * sen(2 * PI * k / n)) * r for k in range(n)]
    fs = []; I = lambda i, q, k: (2 * i + q) * n + k % n
    for k in range(n):
        for i in range(N - 1):
            fs += [[I(i, 0, k), I(i, 0, k + 1), I(i + 1, 0, k + 1), I(i + 1, 0, k)], [I(i, 1, k), I(i + 1, 1, k), I(i + 1, 1, k + 1), I(i, 1, k + 1)]]
        fs += [[I(0, 0, k), I(0, 1, k), I(0, 1, k + 1), I(0, 0, k + 1)], [I(N - 1, 0, k), I(N - 1, 0, k + 1), I(N - 1, 1, k + 1), I(N - 1, 1, k)]]
    return malha(vs, fs)


def poe(ob, p, d):
    ob.data.transform(Matrix.Translation(Vector(p)) @ Vector(d).to_track_quat("Z", "Y").to_matrix().to_4x4()); return ob


def bracadeira(r, p, d, giro=0.0):
    """Abraçadeira de mola: cinta de 8 mm com duas orelhas de apertar."""
    c = menos(cil(r + 1.4, -4, 4), cil(r + 0.12, -9, 9))
    for s in (-1, 1):
        o = caixa(r + 0.8, r + 9, -1, 1, -2.6, 2.6); o.data.transform(Matrix.Rotation(s * 0.24, 4, "Z")); mais(c, o)
    c.data.transform(Matrix.Rotation(giro, 4, "Z")); return poe(c, p, d)


def junta(obs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); return bpy.context.view_layer.objects.active


def parafuso(p, d, haste, cabeca=5.0, r=2.9):
    """Sextavado com flange; `p` no assento, `d` para fora da peça."""
    return poe(mais(cil(r, -haste, 1), cil(cabeca + 1.6, 0, 1.6, n=40), cil(cabeca, 1.2, 6, n=6)), p, d)


if QUAL == "radiador":
    LY, HZ, N, ET = 130, 99, 20, 2.4                               # meia largura e meia altura do núcleo, tubos, espessura do tubo
    passo = (2 * HZ - N * ET) / (N + 1) + ET; vao = passo - ET; zt = [-HZ + vao + ET / 2 + k * passo for k in range(N)]
    PX = 0.4094; px = lambda x, y: ((x - 492) * PX, (492 - y) * PX)       # posição na foto JL601200 (px) → (Y, Z) em mm

    chato = lambda hx, hz, y0, y1, z: solido([(casco([(z, -hx + hz, hz), (z, hx - hz, hz)], 12), y0), (casco([(z, -hx + hz, hz), (z, hx - hz, hz)], 12), y1)], "y")   # contorno (z, x)
    tb = [menos(chato(9.5, ET / 2, -LY - 3, LY + 3, z), chato(9.1, ET / 2 - 0.35, -LY - 9, LY + 9, z)) for z in zt]
    for o in tb:
        o.data.validate()
    pronta(junta(tb), "tubos")
    pronta(junta([chato(9.0, ET / 2 - 0.42, -LY - 2.9, LY + 2.9, z) for z in zt]), "agua_tubos")
    # Aletas: fita sanfonada de 0,25 mm entre um tubo e outro.
    fitas = []
    for k in range(N + 1):
        z0 = -HZ + k * passo + 0.06; z1 = z0 + vao - 0.12; n = 100; w = 2 * (LY - 1) / n; e = 0.12
        cima = [(-LY + 1 + i * w, (z1 if i % 2 else z0 + 2 * e)) for i in range(n + 1)]; baixo = [(y, z - 2 * e) for y, z in cima]
        fitas.append(prisma(cima + baixo[::-1], -9, 9, "x"))
    pronta(junta(fitas), "aletas")
    # Chapas dos dois lados do núcleo, onde os tubos entram, e as travessas de cima e de baixo com as orelhas.
    for s, nome in ((1, "e"), (-1, "d")):
        ch = caixa(-13, 13, min(s * (LY + 0.1), s * (LY + 3.6)), max(s * (LY + 0.1), s * (LY + 3.6)), -HZ - 1, HZ + 1)
        for z in zt:
            menos(ch, chato(9.6, ET / 2 + 0.12, -LY - 9, LY + 9, z))
        pronta(ch, f"chapa_{nome}")
        # Tanque: caixa fundida, mais estreita em cima e embaixo do lado de fora.
        Y0, Y1 = LY + 3.7, LY + 37
        t0, t1 = (-100, 93) if s > 0 else (-85, 88)               # o da direita acaba uns 10 mm acima do fundo do miolo (foto 5 do JL601234, com o miolo como régua; P135)
        cont = [(Y0, t0), (Y1 - 9, t0), (Y1, t0 + 16), (Y1, t1 - 12), (Y1 - 7, t1), (Y0, t1)]
        t = prisma([(s * y, z) for y, z in cont], -16, 16, "x"); mais(t, caixa(-17.5, 17.5, min(s * Y0, s * (Y0 + 5)), max(s * Y0, s * (Y0 + 5)), t0 + 1, t1 - 1))
        if s < 0:                                                 # gargalo inclinado para fora, com o bico do ladrão para trás
            G, D = Vector((0, -156, 86)), Vector((0, -0.2, 0.98)).normalized()
            mais(t, poe(cil(13, -6, 14), G, D), poe(cil(18.5, 12, 25.2), G, D), poe(cone(13, 7, 18.5, 12.5), G, D))
            mais(t, caixa(-15.5, 5, -186, -165, 41, 63), caixa(-18, -14.8, -178, -154, -106, -62), ligar(G + D * 17, G + D * 17 + Vector((-44, 0, 0)), 3.4))
        else:
            mais(t, cil(6.5, 90, 97, (0, 155)), cil(4.6, 96, 101.5, (0, 155), n=6))
            mais(t, prisma([(154, -98), (170, -98), (173, -116), (168.5, -135), (165, -131), (160, -114)], -3, 0, "x"), prisma([(168, -98), (171, -98), (174, -116), (170, -134), (167, -134), (171, -116)], -3, 9, "x"))       # pé de chapa dobrada
        fundido(t, 1.0, 5, 4500)
        oco = prisma([(s * (Y0 - 1), t0 + 3.5), (s * (Y1 - 11), t0 + 3.5), (s * (Y1 - 3.2), t0 + 18), (s * (Y1 - 3.2), t1 - 14), (s * (Y1 - 9), t1 - 3.5), (s * (Y0 - 1), t1 - 3.5)], -12.5, 12.5, "x")
        agua = prisma([(s * (Y0 + 0.1), t0 + 3.7), (s * (Y1 - 11), t0 + 3.7), (s * (Y1 - 3.4), t0 + 18), (s * (Y1 - 3.4), t1 - 14), (s * (Y1 - 9), t1 - 3.7), (s * (Y0 + 0.1), t1 - 3.7)], -12.3, 12.3, "x")
        menos(t, oco)
        # Bicos: a entrada sai por trás, no alto da esquerda; a saída sai por baixo, na direita (nota de treinamento, p. 67), e vira para o meio da moto,
        # como nas fotos 1 e 5 do JL601234 (ChapaMotoParts). Até a P99 ela virava para trás, sem foto.
        if s > 0:
            P = curva([(-13, 150, 74), (-28, 150, 74), (-39, 145, 71), (-46, 134, 62), (-56, 116, 42)], retas="f"); menos(t, cil(8, -30, -8, (150, 74), "x")); pronta(cano(P, 9.9, 8), "bico_entrada")
            menos(t, cil(10.0, -30, -12.6, (150, 74), "x"))
            furo(t, 2.4, -9, 4, (166.5, -110), "x")
        else:
            menos(t, poe(cil(10.6, -12, 13.8), G, D), poe(cil(15.5, 13, 30), G, D), ligar(G + D * 17 + Vector((-10, 0, 0)), G + D * 17 + Vector((-60, 0, 0)), 1.9))
            P = curva([SAI_A, SAI_B, SAI_C, SAI_D], retas="if"); menos(t, cil(10.2, -95, -81.4, (-3, -149))); pronta(cano(P, 9.9, 8), "bico_saida")
            def serrilha(r, h, n=44):                             # borda recartilhada: contorno ondulado
                return [((r + 0.7 * math.copysign(1, sen(n * a))) * cos(a), (r + 0.7 * math.copysign(1, sen(n * a))) * sen(a)) for a in (2 * PI * (k + 0.5) / (4 * n) for k in range(4 * n))], h
            tp = solido([serrilha(25.6, 21.9), serrilha(25.6, 26.9), serrilha(23.6, 28.8)]); menos(tp, cil(24, 10, 26.4)); mais(tp, cil(10, 2, 27.4), cil(14.8, 14.2, 16.4)); poe(tp, G, D); pronta(tp, "tampa_pressao")
            menos(t, caixa(-13.5, 3, -190, -169, 44, 60), cil(3, -20, 10, (-175, 52), "x"))
        pronta(t, f"tanque_{nome}"); pronta(agua, f"agua_tanque_{nome}")
        # Cinta lateral dobrada, do lado esquerdo da moto.
        if s > 0:
            c = tubo([(2, Y1 + 0.6, 22), (2, Y1 + 13, 23), (2, Y1 + 20, 8), (2, Y1 + 13, -10), (2, Y1 + 0.6, -12)], 1.9, 12); c.data.transform(Matrix.Scale(4, 4, (1, 0, 0))); pronta(c, "cinta_e")
    chapas = lambda grupos, base: [prisma(casco([(*px(x, y), r) for x, y, r in g]), 3, 5.4, "x") for g in grupos] + [caixa(-12, 12, -LY - 3, LY + 3, *base)]
    sup = chapas([[(262, 183, 10.5), (325, 180, 14), (262, 238, 8), (339, 238, 8)], [(668, 183, 10.5), (606, 180, 14), (668, 238, 8), (592, 238, 8)], [(200, 240, 4), (790, 240, 4)]], (HZ + 1.2, HZ + 3.6))
    inf = chapas([[(247, 785, 13), (205, 748, 5), (300, 748, 5)], [(500, 785, 9), (475, 750, 4), (525, 750, 4)], [(730, 783, 13), (678, 748, 5), (775, 748, 5)], [(200, 744, 4), (790, 744, 4)]], (-HZ - 3.6, -HZ - 1.2))
    for y, s in ((-54.8, 1), (32.9, -1)):                          # canto arredondado entre a orelha e a travessa
        sup.append(menos(caixa(3, 5.4, min(y - s, y + 13 * s), max(y - s, y + 13 * s), 102, 118), cil(13, 0, 9, (y + 13 * s, 118.4), "x")))
    for q, nome, fs in ((sup, "travessa_cima", [(262, 183), (325, 178), (606, 178), (668, 183)]), (inf, "travessa_baixo", [(247, 783), (500, 783), (730, 780)])):
        t = mais(q[0], *q[1:]); s = 1 if q is sup else -1; menos(t, caixa(-20, 20, -200, 200, min(s * 40, s * (HZ + 1.15)), max(s * 40, s * (HZ + 1.15))))      # nada na frente das aletas
        for x, y in fs:
            furo(t, 4.2, 0, 9, px(x, y), "x")
        pronta(t, nome, 0.3)

    # Ventoinha, atrás do núcleo e para o lado direito, como na prancha 15.
    YV, RV, RM = -28, 84, 88; cv = (YV, 0)
    m = torno([(RM, -48), (RM, -20), (RM + 4, -16.5), (RM + 6.5, -16.5), (RM + 3.6, -21), (RM + 3.6, -48)], 96); m.data.transform(Matrix((((0, 0, 1, 0)), ((1, 0, 0, YV)), ((0, 1, 0, 0)), (0, 0, 0, 1))))
    B = lambda g, r, x: (x, YV + r * sen(math.radians(g)), r * cos(math.radians(g)))
    for g0, g1, w in ((28, 22, 4), (-4, -7, 4), (-31, -24, 4), (-43, -38, 4), (179, 176, 4), (-163, -167, 4), (99, 97, 1.6), (-99, -97, 1.6)):      # braços: três pares largos e dois finos
        a, b = Vector(B(g0, RM + 1.5, 0)), Vector(B(g1, 32.6, 0)); u = (b - a).normalized(); v = Vector((0, -u.z, u.y)) * w; mais(m, prisma([(q.y, q.z) for q in (a + v, b + v, b - v, a - v)], -47.2, -41.4, "x"))
    mais(m, menos(cil(36, -49.5, -43.5, cv, "x"), cil(31.2, -60, -30, cv, "x")))
    for g in (36, -38, -172):                                       # três orelhas de fixação na borda
        q = B(g, RM + 11, 0); mais(m, prisma(casco([(q[1], q[2], 6.5), (*B(g, RM + 2, 0)[1:], 9)]), -24, -18, "x"))
        menos(m, cil(3, -30, -10, (q[1], q[2]), "x"))
    menos(m, cil(RM, -39.5, -10, cv, "x", 96)); pronta(m, "moldura")
    p = cil(26, -39, -21, cv, "x"); mais(p, solido([(circ(26, cv), -21.5), (circ(24, cv), -18.6), (circ(16, cv), -17.4)], "x"))
    for b in range(5):
        vs = []; S = 9; C = 12
        for i in range(S):
            r = 22 + (RV - 22) * i / (S - 1); f = (r - 22) / (RV - 22); corda = 25 + 62 * f; ang = math.radians(38 - 24 * f); esp = 1.5
            cont = [(-0.5 + k / C, esp * (0.25 + math.sin(PI * k / C))) for k in range(C + 1)]; cont = [(u, e / 2) for u, e in cont] + [(u, -e / 2) for u, e in cont[::-1]]
            for u, e in cont:
                x = -29.5 + u * corda * sen(ang) + e * cos(ang) - 7 * (0.25 - u * u) * f; t = u * corda * cos(ang) - e * sen(ang); a = 2 * PI * b / 5 + 0.28 * f + t / r
                vs.append((max(-39, min(-18.5, x)), YV + r * sen(a), r * cos(a)))
        n = 2 * (C + 1); fs = [list(range(n)), list(range((S - 1) * n, S * n))] + [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for i in range(S - 1) for k in range(n)]
        mais(p, malha(vs, fs))
    menos(p, cil(4.1, -45, -24, cv, "x")); pronta(p, "pas")
    mt = cil(31, -66, -43, cv, "x"); mais(mt, solido([(circ(31, cv), -66), (circ(27, cv), -69)], "x"), cil(9, -72, -60, cv, "x"), cil(4, -44, -25, cv, "x"))
    for k in range(6):
        a = PI * k / 3 + 0.3; mais(mt, ligar((-69, YV + 8 * sen(a), 8 * cos(a)), (-69, YV + 25 * sen(a), 25 * cos(a)), 1.6, 10))
    for g in (60, -60, 180):                                       # as três orelhas do motor, que dão o contorno recortado
        q, c0 = B(g, 38, 0), B(g, 18, 0); mais(mt, prisma(casco([(q[1], q[2], 7), (c0[1], c0[2], 14)]), -63, -49.7, "x")); mais(mt, cil(3.6, -66, -62, (q[1], q[2]), "x", 6))
    q = tubo(curva([(-57, YV + 20, 14), (-55, YV + 25, 34), (-54.5, YV + 22, 56), (-53, YV + 17, 78)]), 2.6, 12); mais(mt, q); pronta(mt, "motor_ventoinha")

    # Reservatório de expansão, à direita: o corpo principal, de cantos chanfrados, e atrás dele (para dentro da moto) o corpo estreito do gargalo.
    # Os dois só se encontram no meio: em cima fica o vão e embaixo o degrau.
    def corpo(e):
        s = lambda z, x0, x1, y0, y1, k: ([(x0 + e + k, y0 + e), (x1 - e - k, y0 + e), (x1 - e, y0 + e + k), (x1 - e, y1 - e - k), (x1 - e - k, y1 - e), (x0 + e + k, y1 - e), (x0 + e, y1 - e - k), (x0 + e, y0 + e + k)], z)
        a = solido([s(-80 + e, -102, -82, -216, -192, 3), s(-66, -110, -74, -224, -185, 8), s(6, -116, -70, -230, -181, 11), s(34, -116, -70, -230, -181, 11), s(52 - e, -106, -80, -220, -191, 6)])
        b = solido([s(-24 + e, -100, -84, -186, -170, 3), s(-6, -103, -81, -184, -154, 4), s(14, -103, -81, -170, -148, 4), s(50, -103, -81, -170, -148, 4), s(58 - e, -101, -83, -168, -150, 5)])
        return mais(a, b, caixa(-99 + e, -85 - e, -190, -160, -14 + e, 10 - e))
    r0 = corpo(0); fundido(r0, 0.8, 3, 5500); GY = -159
    for z0, z1, s in ((50, 60, 1), (-86, -76, -1)):                # orelhas dos parafusos (peça 32)
        mais(r0, prisma(casco([(-222, z1 - 4 if s > 0 else z0 + 4, 7), (-208, 44 if s > 0 else -70, 8)]), -79, -74, "x"))
    menos(r0, corpo(2.4))
    mais(r0, menos(cil(9.5, 57, 77, (-92, GY)), cil(7.2, 40, 90, (-92, GY)))); menos(r0, cil(7.2, 50, 60, (-92, GY)))
    for z0, z1, h in ((-90, -78.5, -76), (50.8, 66, 49)):          # bico de baixo (mangueira do radiador) e de cima (respiro)
        c = (-92, -204); mais(r0, menos(cil(3.4, z0, z1, c, n=24), cil(1.9, -99, 99, c, n=24))); menos(r0, cil(1.9, min(h, z0) - 1, max(h, z1) + 1, c, n=24))
    for i, z in enumerate((56, -82)):
        furo(r0, 3.1, -90, -60, (-222, z), "x"); pronta(parafuso((-79.2, -222, z), (-1, 0, 0), 11), f"parafuso_reservatorio_{i + 1}", 0.3)
    pronta(r0, "reservatorio")
    tr = cil(12.4, 70, 85, (-92, GY))
    for k in range(18):
        a = 2 * PI * k / 18; mais(tr, cil(1.4, 71, 84, (-92 + 12.4 * cos(a), GY + 12.4 * sen(a)), n=10))
    furo(tr, 9.8, 60, 77.2, (-92, GY), n=48); pronta(tr, "tampa_reservatorio", 0.4)
    pronta(cano(curva([(-92, -204, 55), (-92, -204, 70), (-92, -208, 76), (-92, -217, 78), (-92, -240, 78)], retas="if"), 5.2, 3.6, 14), "mangueira_respiro")
    T = G + D * 17
    P = curva([T + Vector((-29, 0, 0)), T + Vector((-44, 0, 0)), (-55, -166, 102), (-59, -184, 98), (-59, -200, 88), (-59, -206, 70), (-59, -206, -78), (-62, -206, -92), (-75, -205, -104), (-88, -204, -103), (-92, -204, -96), (-92, -204, -81.5)], retas="if")
    pronta(cano(P, 5.2, 3.6, 14), "mangueira_ladrao")
    exportar(SAIDA, REL, ["espessura do núcleo, escala geral, interior dos tanques e dos tubos", "reservatório: forma lida na prancha 15, sem medida", "passo das aletas (na foto são mais finas)"])

elif QUAL == "termostato":
    # Quadro do termostato: flange, arco de cima que segura o pino, gaiola de baixo que apoia a mola.
    c = torno([(11.6, -1), (17, -1), (17, 1), (13.6, 1), (12.8, 2.4), (11.6, 2.4)])
    for s in (-1, 1):                                             # arco largo, como a capa da foto
        a = tubo(curva([(0, s * 13, 0.6), (0, s * 12, 4), (0, s * 8.6, 7.6), (0, s * 2, 9.4)]), 1.3, 16); a.data.transform(Matrix.Scale(3.6, 4, (1, 0, 0))); mais(c, a)
        mais(c, prisma([(-4.2, s * 13.9), (4.2, s * 13.9), (4.2, s * 15.2), (-4.2, s * 15.2)], -24.6, -0.4))
    mais(c, cil(5.4, 7.6, 11), solido([(circ(5.4), 10.6), (circ(3.4), 12)]))
    mais(c, cil(1.55, -14, 9, n=24)); g = menos(cil(15.4, -25, -23.4), cil(9.2, -30, -20)); mais(c, g); pronta(c, "corpo_termostato")
    pronta(torno([(17.15, -2.4), (19.2, -2.4), (19.2, 2.4), (17.15, 2.4)]), "vedacao_termostato")
    # O que anda: prato, cápsula de cera, haste da ponta e o segundo prato, o da derivação.
    v = solido([(circ(13.4), -3.0), (circ(13.4), -1.9), (circ(11.2), -1.05)]); mais(v, cil(8.4, -26.2, -2.6), solido([(circ(8.4), -26), (circ(4), -28)]), cil(2.2, -38, -27)); mais(v, solido([(circ(12), -37.4), (circ(12), -36.3), (circ(4.4), -35.2)]), cil(3.2, -39.6, -37))
    menos(v, cil(1.75, -21, 2, n=24)); pronta(v, "valvula")
    q = [(3.9 * cos(2 * PI * k / 18), 3.9 * sen(2 * PI * k / 18), -28.9 - 5.6 * k / (18 * 4)) for k in range(18 * 4 + 1)]; pronta(tubo(q, 0.6, 10), "mola_ponta")
    # Tampa: bico reto no mesmo eixo, base com duas orelhas.
    t = prisma(casco([(0, 0, 22.5), (0, 29, 7), (0, -29, 7)]), 0, 5); mais(t, cil(22.5, 0, 6.6), solido([(circ(19.6), 6), (circ(19), 9.6)]), solido([(circ(15.5), 9), (circ(14.6), 13.2)]), cil(9.9, 12, 37)); fundido(t, 0.7, 6, 4500)
    mais(t, torno([(9, 32.4), (9.95, 32.4), (10, 33.4), (9.95, 34.4), (9, 34.4)])); menos(t, caixa(-60, 60, -60, 60, -9, 0.05)); menos(t, cil(19.35, -5, 2.5), solido([(circ(16.2), 2), (circ(15.8), 6.6), (circ(12.4), 9.6), (circ(8), 12.8)]), cil(8, 11.5, 60))
    for s in (-1, 1):
        furo(t, 3.2, -5, 20, (0, s * 29)); furo(t, 7.4, 5.2, 30, (0, s * 29))
    pronta(t, "tampa_termostato")
    for s, n in ((1, "e"), (-1, "d")):
        pronta(parafuso((0, s * 29, 5.3), (0, 0, 1), 18), f"parafuso_tampa_{n}", 0.3)
    # Trecho do cabeçote em volta do termostato: câmara, entrada vinda do motor e saída da derivação. Forma suposta.
    b = prisma(casco([(-26, -31, 6), (26, -31, 6), (-26, 31, 6), (26, 31, 6)]), -64, 0); fundido(b, 1.4, 4, 4000); menos(b, caixa(-60, 60, -60, 60, -0.05, 9), caixa(31.95, 60, -60, 60, -90, 9))
    menos(b, cil(18, -43.6, 4, n=64), cil(19.35, -2.5, 4, n=64), cil(7.4, -52, -40), cil(7.4, -1, 45, (0, -52), "x"), cil(8, -45, -10, (0, -18), "x"))
    for s in (-1, 1):
        furo(b, 3.1, -16, 5, (0, s * 29))
    pronta(b, "trecho_cabecote")
    d = cil(12.5, 32.05, 36, (0, -52), "x"); mais(d, cil(8.1, 35, 64, (0, -52), "x"), solido([(circ(8.1, (0, -52)), 58), (circ(8.2, (0, -52)), 60), (circ(8.1, (0, -52)), 61.5)], "x")); menos(d, cil(6.5, 20, 80, (0, -52), "x")); pronta(d, "bico_derivacao")
    exportar(SAIDA, REL, ["medidas do termostato, da câmara e da derivação dentro do cabeçote; curso de 6 mm do manual", "o prato da ponta fecha a derivação com a válvula toda aberta"])

elif QUAL == "bomba":
    g = math.radians
    def contorno(e):
        """Caracol e canal que sobe para o cilindro, com `e` mm de sobra."""
        P = [((23.4 + 9 * (a - 130) / 230 + e) * cos(g(a)), (23.4 + 9 * (a - 130) / 230 + e) * sen(g(a))) for a in range(130, 361, 5)]
        P += [(32 + e, 14), (31 + e, 40), (27 + e, 60), (24 + e * 0.7, 62 + e), (13 - e * 0.7, 62 + e), (10 - e, 60), (9 - e, 40)]
        return P + ([(8.4, 24)] + [(22.6 * cos(g(a)), 22.6 * sen(g(a))) for a in range(72, 130, 6)] if e == 0 else [(9 - e, 27.5)] + [((22.6 + e) * cos(g(a)), (22.6 + e) * sen(g(a))) for a in range(100, 130, 6)])
    LUG = [(-28, -19), (31, -29), (0, 32), (37, 31), (12, 72)]      # os cinco parafusos, triangulados nas fotos do giro (P112), contados do eixo da bomba
    def flange(h0, h1):
        f = prisma(contorno(6), h0, h1)
        for x, y in LUG:
            mais(f, prisma(casco([(x, y, 7.2), (x * 0.72, y * 0.82, 6)]), h0, h1))
        return f
    b = flange(-15, 0); fundido(b, 0.8, 3, 4500); menos(b, caixa(-90, 90, -90, 110, -0.05, 9)); menos(b, prisma(contorno(0), -10.6, 5), cil(6.2, -30, 0))
    for x, y in LUG:
        furo(b, 3.1, -13, 5, (x, y))
    pronta(b, "carcaca_bomba")
    # Rotor: disco com seis pás curvadas para trás do giro (anti-horário para quem olha a bomba).
    r = cil(21, -9.6, -7.2); mais(r, solido([(circ(9.2), -7.4), (circ(8), -3.4), (circ(8), -2.2)]))
    furo(r, 3.1, -20, 5); pronta(r, "rotor"); r = []
    for k in range(6):                                             # quase retas, grossas, do cubo até perto da borda
        a0 = g(60 * k + 30); A, Z = Vector((9.9 * cos(a0), 9.9 * sen(a0))), Vector((20.4 * cos(a0 - g(58)), 20.4 * sen(a0 - g(58)))); u = (Z - A).normalized(); v = Vector((-u.y, u.x))
        L = [(A.lerp(Z, i / 10) + v * 1.5 * math.sin(PI * i / 10), 0.75 + 0.55 * math.sin(PI * min(1, 0.12 + i / 11))) for i in range(11)]
        r.append(prisma([tuple(q + v * w) for q, w in L] + [tuple(q - v * w) for q, w in L[::-1]], -7.15, -0.6))
    pronta(junta(r), "pas_rotor")
    pronta(cil(3.0, -40, -2.4), "eixo_bomba", 0.3)
    n = cil(7, -2.1, 3.4, n=6); mais(n, cil(7.7, -2.1, -0.9), solido([(circ(5.4), 3.2), (circ(4.8), 5), (circ(2.6), 6.6)]))
    menos(n, cil(3.05, -9, 1.5, n=24)); pronta(n, "porca")
    # Tampa: chapa com a mesma borda, o cotovelo que leva o líquido ao centro e a boca com duas orelhas virada para a frente.
    t = flange(0, 5.5); ZD = 36      # a boca fica 36 mm para fora da junta, pelo tubo nas fotos do giro (P112)
    mais(t, prisma(contorno(3.2), 4, 9), solido([(circ(24), 5), (circ(22), 12), (circ(16.5), 15), (circ(15.6), ZD + 14), (circ(13.6), ZD + 16)]), cil(15, 0, 41, (0, ZD), "x"))
    for y in (-9, 0, 9):                                           # três nervuras na boca
        mais(t, caixa(13, 37, y - 1.4, y + 1.4, ZD, ZD + 16.6))
    mais(t, cil(6.2, -41, -8, (14, 0), "y"))
    for x, y in LUG:
        mais(t, cil(6.2, 0, 10, (x, y)))
    mais(t, solido([(casco([(0, ZD, 16.5), (15, ZD + 11, 6), (-15, ZD - 11, 6)]), 39), (casco([(0, ZD, 16.5), (15, ZD + 11, 6), (-15, ZD - 11, 6)]), 45)], "x"))
    fundido(t, 0.8, 4, 6500); menos(t, caixa(-90, 90, -90, 110, -9, 0.05), caixa(43.95, 90, -90, 90, -20, 60))
    menos(t, cil(8.6, -1, 70, (0, ZD), "x"), esfera(9.1, (0, 0, ZD)), cil(8.3, -5, ZD), cil(10.8, 34, 70, (0, ZD), "x"), cil(3.1, -60, -24, (14, 0), "y"))
    for x, y in LUG:
        furo(t, 3.2, -5, 30, (x, y)); furo(t, 7.4, 10, 30, (x, y))
    for y, z in ((15, ZD + 11), (-15, ZD - 11)):
        furo(t, 3.1, 30, 70, (y, z), "x")
    pronta(t, "tampa_bomba"); pronta(parafuso((0, -41.6, 14), (0, -1, 0), 13), "parafuso_dreno", 0.3)
    for i, (x, y) in enumerate(LUG):
        pronta(parafuso((x, y, 10.1), (0, 0, 1), 20), f"parafuso_bomba_{i + 1}", 0.3)
    exportar(SAIDA, REL, ["diâmetro do rotor (42 mm) e profundidades; o contorno do caracol e as pás seguem a foto da p. 4-10", "interior da tampa: cotovelo da boca ao centro"])

else:
    # Pontas, no referencial da moto. As mesmas contas de lab/src/pecas/arref-viva.ts (QUADROS).
    # Radiador: x, z (mm) e inclinação dos fatos arrefecimento.radiador_x, _z e _inclinacao; o topo pende para a frente (P99).
    RX, RZ, RI = 1022, 567.5, -0.594
    R = lambda x, y, z: Vector((RX + cos(RI) * x - sen(RI) * z, y, RZ + sen(RI) * x + cos(RI) * z))
    YT = -44                                                      # o termostato fica à direita da saída do escape (P106)
    # P116: o termostato anda com o cabeçote; a bomba, o tubo em T e a ponta de baixo das mangueiras, com o virabrequim (os pontos foram escritos com ele em 762,6 e 377, e a bomba em 830 e 370, P112).
    import lugar_motor
    TO, GT = lugar_motor.no_motor(205.5, 79.8), lugar_motor.PHI + math.radians(14.98)
    T = lambda x, y, z: Vector((TO[0] + cos(GT) * x + sen(GT) * z, YT + y, TO[1] - sen(GT) * x + cos(GT) * z))
    DZ = lugar_motor.K[1] - 377; W = lambda x, y, z: Vector((x + lugar_motor.K[0] - 762.6, y, z + DZ))
    def mang(nome, P, ro, ri, g0, g1):
        C = curva(P, retas="if"); pronta(cano(C, ro, ri), nome)
        for k, (j, gi) in enumerate(((2, g0), (len(C) - 3, g1))):
            pronta(bracadeira(ro, C[j], C[j + 1] - C[j - 1], gi), f"abracadeira_{nome}_{k + 1}")
    mang("mangueira_quente", [T(0, 0, 18), T(0, 0, 42), T(-2, 3, 52), T(-7, 13, 58), T(-12, 27, 59.5), T(-15, 50, 60), T(-15, 95, 62), T(-6, 128, 68), R(-60.5, 108, 33.1), R(-49.5, 127.7, 55)], 12.4, 10.05, 1.2, 2.4)
    # P135: a boca do tubo em T fica onde a abraçadeira aparece nas fotos do giro (926,4; 81,6; 419,9), 9 mm acima dela
    u = Vector((0.33, -0.08, 0.94)).normalized(); P0 = W(929.4, -82.3, 428.4); BI, BF = R(*SAI_C), R(*SAI_D); w = (BF - BI).normalized()
    mang("mangueira_fria", [BF - w * 9, BF + w * 5, P0 + u * 5, P0 - u * 15], 12.4, 10.05, 0.4, 2.2)
    # Tubo em T: sobe como nas fotos do giro e na prancha 14, da base com duas orelhas até a mangueira que desce do radiador; o ramo da derivação sai para a frente.
    P = curva([P0, P0 - u * 14, W(910, -86.5, 381), W(900.5, -87.5, 373), W(887, -89, 370), W(868.4, -89, 370)], retas="if")
    RA, RB = W(911.3, -86.3, 383.2), W(943, -75.7, 371.3); X0 = 874.2 + lugar_motor.K[0] - 762.6; OR = ((-100, 385 + DZ), (-78, 355 + DZ))      # as duas orelhas da base
    t = tubo(P, 9.9, 32); mais(t, ligar(RA, RB, 8.1, 32), ligar(RA, RA + (RB - RA) * 0.42, 10.4, 32))
    mais(t, prisma([(y, z) for y, z in casco([(-89, 370 + DZ, 15.5), (*OR[0], 6), (*OR[1], 6)])], X0, X0 + 5.4, "x"))
    menos(t, tubo([P[0] + (P[0] - P[1])] + P + [P[-1] + (P[-1] - P[-2])], 7.9, 32), ligar(RA, RB + (RB - RA) * 0.2, 6.5, 32))
    for y, z in OR:
        furo(t, 3.1, X0 - 9, X0 + 12, (y, z), "x"); furo(t, 7.2, X0 + 5.45, X0 + 14, (y, z), "x")
    pronta(t, "tubo_t")
    for i, (y, z) in enumerate(OR):
        pronta(parafuso((X0 + 5.6, y, z), (1, 0, 0), 14), f"parafuso_t_{i + 1}", 0.3)
    # Derivação em "C": sai do cabeçote para a frente, desce e volta para trás até o ramo do T.
    mang("mangueira_derivacao", [T(40, 0, -52), T(66, 0, -52), Vector((929, -49, 471)), Vector((938, -52, 449)), Vector((951, -56, 424)), Vector((963, -61, 401)), Vector((968, -67, 383)), W(959, -71, 374.5), RB + (RB - RA) * 0.06, RB - (RB - RA) * 0.42], 10.8, 8.25, 0.6, 1.0)
    exportar(SAIDA, REL, ["percurso das mangueiras entre as pontas; diâmetros pelas abraçadeiras da prancha 14 da UG2 (23 e 19 mm)"])
