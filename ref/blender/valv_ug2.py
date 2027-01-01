"""P49: comando de válvulas (comando único, SOHC, quatro válvulas), a partir das fotos.

Uso: blender -b --python ref/blender/valv_ug2.py -- <pasta de saída> [comando|valvulas|avulsas|motor|depurar]
Referencial único (mm): origem no eixo do comando, a meio caminho dos dois ressaltos; X para a frente, Y para cima (ao longo do
cilindro, que na moto fica inclinado), Z para o lado direito, onde está a corrente. Tudo sai montado, com o pistão no alto no
começo da admissão (0 grau). Quem move é a página (lab/src/pecas/valv-viva.ts), com as mesmas contas repetidas lá.

Fontes: manual de serviço da versão a carburador: p. 5-2 (explodida), 5-6 (medidas), 5-13 (tensor, com as fotos do JC101034 e a patente US4959041A), 5-15 e 5-16 (comando),
5-17 (roda, marcas e corrente), 5-18 (roda pequena e guias), 5-19 (balancins), 5-24 (válvula e mola), 2-22 (T e riscos); pranchas 3 e
4 da UG2, também em 99rpm-camshaft, 99rpm-timing-chain e 99rpm-engine-valve.
Contados em foto: 34 dentes na roda do comando (um a um na prancha da UG2; a foto da p. 5-17 dá 10,8 graus por pino, isto é, 33 a 34;
a metade, 17, vai no virabrequim, que gira o dobro); 8 furos nela; 2 balancins, cada um com 1 rolete e 2 parafusos de regulagem; o
rolete da admissão fica do lado do rolamento pequeno (p. 5-19); na corrente, chapas com dentes para dentro (corrente silenciosa).
Do manual: altura dos ressaltos 30,34 e 30,29; furo do balancim 10; sede 23,5; hastes; mola livre 38,9; pino do pistão 17; 72 × 49.
Da prancha 4 da UG2: rolamentos 15×35×11 e 12×28×8. O ressalto tem de passar pelo furo de 35: isso limita o quanto ele se levanta.
Supostos: levantamento da válvula (6,5), braços do balancim, raio do rolete, inclinação das válvulas, passo da corrente e o resto.
O ressalto NÃO é desenhado: é a curva que o rolete deixa ao dar a volta, para a válvula abrir como pedido (função `perfil`).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Matrix, Vector
import bpy
from solidos import (PECAS, abertas, anel, aplicar, caixa, circ, comum, cone, copia, exportar, fundido, ligar, limpar, mais, malha, menos, prisma, pronta, solido, volume)
from solidos import casco as _casco
from facetas import alisa

casco = lambda cs, n=36: _casco(cs, n)
cil = lambda r, h0, h1, c=(0, 0), eixo="z", n=48: cone(r, h0, r, h1, c, eixo, n)
_pronta = pronta


def pronta(ob, nome, bisel=0.0):
    if volume(ob) < 0:                                             # avesso para fora: vira
        ob.data.flip_normals()
    if bisel == 0 and abertas(ob) == 0:
        ob.name = ob.data.name = nome; PECAS.append(ob); return ob
    return _pronta(ob, nome, bisel, segmentos=1)


SAIDA = sys.argv[sys.argv.index("--") + 1]
RELATORIO = os.path.expanduser("~/tmp/va-{}.json")
V = lambda *p: Vector(p)

FUROS = ((7.25, 27.2), (-7.25, 25.9))                              # furos da placa de trava, lidos na prancha 3 da UG2

# ---------- Contas (as mesmas de valv-viva.ts) ----------
ALFA, XS, YS, LV = math.radians(17), 17, -68.15, 88                # inclinação, centro da sede e comprimento da válvula
RR, LR, AX, AY, RS = 8, 17, 17.5, 21.5, 3                          # rolete, braço do rolete, eixo do balancim, bola do parafuso
LEV, RAMPA, PATAMAR = 6.5, 24, 0.35                                # levantamento; graus para gastar a folga; forma da curva
PASSO, Z1, Z2, D, ELOS, RG, GY, ZC = 6.35, 34, 17, 223.0, 96, 300, -105, 54
R1, R2 = PASSO / (2 * math.sin(math.pi / Z1)), PASSO / (2 * math.sin(math.pi / Z2))
YG = YS - (36.5 - XS) * math.tan(ALFA)                             # face de baixo do cabeçote
MANIVELA, BIELA, COROA = 24.5, 95, YG - 0.7                        # o alto do pistão no ponto mais alto


def subida(u):
    """De 0 (|u| = 1) a 1 (u = 0): acelera, depois freia; sem tranco de velocidade."""
    u, a, b = abs(u), 2 / (1 - PATAMAR), 2 / PATAMAR
    return 0 if u >= 1 else 0.5 * a * (1 - u) ** 2 if u > PATAMAR else 1 - 0.5 * b * u * u


class Lado:
    """Um lado do comando: -1 admissão (atrás), 1 escape (na frente)."""

    def __init__(s, sx, ini, fim, altura, folga):
        s.s, s.i, s.f, s.g = sx, ini, fim, folga
        s.A, s.u = (sx * AX, AY), (sx * math.sin(ALFA), math.cos(ALFA)); s.v = (s.u[1], -s.u[0])
        s.P = (sx * XS, YS); s.T = s.no(LV); s.S0 = s.no(LV + RS + folga)
        lo, hi = 11, 15
        for _ in range(50):                                        # círculo base que dá a altura do manual
            m = (lo + hi) / 2; s._base(m); lo, hi = (m, hi) if s.altura() < altura else (lo, m)

    def no(s, k, w=0):
        """Ponto a k mm da sede, subindo pela haste, e w mm de lado."""
        return (s.P[0] + s.u[0] * k + s.v[0] * w, s.P[1] + s.u[1] * k + s.v[1] * w)

    def _base(s, rb):
        s.rb = rb; d, r = math.hypot(*s.A), rb + RR; x = (r * r - LR * LR + d * d) / (2 * d); y = math.sqrt(r * r - x * x); e = (s.A[0] / d, s.A[1] / d)
        s.C0 = max([(e[0] * x - e[1] * y * k, e[1] * x + e[0] * y * k) for k in (1, -1)], key=lambda q: -q[0] * s.s)

    def h(s, f):
        """Quanto a ponta do parafuso desceu (mm) no ângulo f do virabrequim: primeiro gasta a folga, depois abre a válvula."""
        m = (s.f - s.i) / 2; q = abs((f - (s.i + s.f) / 2 + 360) % 720 - 360)
        if q <= m:
            return s.g + LEV * subida(q / m)
        t = (m + RAMPA - q) / RAMPA; return s.g * t * t * (3 - 2 * t) if t > 0 else 0

    def giro(s, h):
        w = (s.S0[0] - s.A[0], s.S0[1] - s.A[1]); wu = w[0] * s.u[0] + w[1] * s.u[1]; cr = w[0] * s.u[1] - w[1] * s.u[0]
        fi, q = math.atan2(cr, wu), math.acos((wu - h) / math.hypot(wu, cr))
        return min((fi + q, fi - q), key=lambda t: abs((t + math.pi) % (2 * math.pi) - math.pi))

    def rolete(s, f):
        a = s.giro(s.h(f)); x, y = s.C0[0] - s.A[0], s.C0[1] - s.A[1]; return s.A[0] + x * math.cos(a) - y * math.sin(a), s.A[1] + x * math.sin(a) + y * math.cos(a)

    def no_comando(s, f):
        x, y = s.rolete(f); a = math.radians(f / 2); return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)

    def perfil(s, n):
        o = []
        for i in range(n):
            f = 720 * i / n; a, b, c = s.no_comando(f - 0.5), s.no_comando(f), s.no_comando(f + 0.5); tx, ty = c[0] - a[0], c[1] - a[1]; k = math.hypot(tx, ty)
            o.append(min([(b[0] + e * ty / k * RR, b[1] - e * tx / k * RR) for e in (1, -1)], key=lambda q: math.hypot(*q)))
        return o

    def altura(s):
        P = s.perfil(240); return max(max(x * math.cos(t) + y * math.sin(t) for x, y in P) - min(x * math.cos(t) + y * math.sin(t) for x, y in P) for t in [math.pi * k / 90 for k in range(90)])


ADM, ESC = Lado(-1, 0, 210, 30.34, 0.05), Lado(1, -215, 0, 30.29, 0.08)
print("LADOS", ADM.rb, ESC.rb, ADM.C0, ESC.C0)


def caminho(gx):
    """Laço da corrente: reta da frente, roda pequena, reta, guia do tensor, reta e roda grande. Devolve os trechos."""
    e1, e2 = PASSO * Z1 / (2 * math.pi), PASSO * Z2 / (2 * math.pi); ga = math.asin((R1 - R2) / D); n = (math.cos(ga), -math.sin(ga))
    def tang(cy, r):
        dx, dy = gx, GY - cy; b = math.atan2(dy, dx); q = math.acos((r + RG) / math.hypot(dx, dy)); return b + q, b - q
    for a in tang(0, R1):
        for b in tang(-D, R2):
            T1, T2 = (R1 * math.cos(a), R1 * math.sin(a)), (R2 * math.cos(b), -D + R2 * math.sin(b)); G1, G2 = (gx - RG * math.cos(a), GY - RG * math.sin(a)), (gx - RG * math.cos(b), GY - RG * math.sin(b))
            if G1[1] > G2[1] and T1[1] > G1[1] and T2[1] < G2[1]:
                a, b = a % (2 * math.pi), b % (2 * math.pi); F1, F2 = (R1 * n[0], R1 * n[1]), (R2 * n[0], -D + R2 * n[1])
                L = [math.dist(F1, F2), e2 * ((-ga - b) % (2 * math.pi)), math.dist(T2, G2), 2 * RG * math.asin(math.dist(G1, G2) / 2 / RG), math.dist(G1, T1), e1 * ((a + ga) % (2 * math.pi))]
                return L, ga, F1, F2


lo, hi = -324, -316.5
for _ in range(60):
    GX = (lo + hi) / 2; lo, hi = (GX, hi) if sum(caminho(GX)[0]) < ELOS * PASSO else (lo, GX)
TRECHOS, GA, F1, F2 = caminho(GX)
print("CORRENTE", GX, TRECHOS)
# Dente da roda no meio do elo (o elo o abraça) e chapa dentada: referencial do elo, x ao longo, y para fora, origem entre os pinos.
DENTE = [(-1.75, -4.6), (-1.42, -3.9), (-0.82, -1.95), (-0.6, -1.5), (-0.25, -1.3), (0.25, -1.3), (0.6, -1.5), (0.82, -1.95), (1.42, -3.9), (1.75, -4.6)]
M = PASSO / 2
MEIA = [(M + 2.15 * math.cos(math.radians(90 - 15 * k)), 2.15 * math.sin(math.radians(90 - 15 * k))) for k in range(9)] + [(M + 1.15, -1.9), (M + 0.4, -3.6), (M - 0.8, -3.6), (M - 1.75, -1.35), (M - 2.3, -0.75)]
DENTADA = (MEIA + [(-x, y) for x, y in MEIA[::-1]])[::-1]


# ---------- Ajudas de forma ----------
def quadro(o, z, x):
    z, x = Vector(z).normalized(), Vector(x).normalized(); y = z.cross(x)
    return Matrix(((x[0], y[0], z[0], o[0]), (x[1], y[1], z[1], o[1]), (x[2], y[2], z[2], o[2]), (0, 0, 0, 1)))


def em(M_, ob):
    ob.data.transform(M_); return ob


def torno(perfil, n=48):
    """Volta completa de um perfil [(raio, altura), ...] no Z local; se começa e acaba no eixo, sai maciço."""
    eixo = perfil[0][0] == 0; P = perfil[1:-1] if eixo else perfil; m = len(P)
    vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), h) for i in range(n) for r, h in P]
    fs = [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m - 1 if eixo else m)]
    return malha(vs, fs + ([[i * m for i in range(n)][::-1], [i * m + m - 1 for i in range(n)]] if eixo else []))


def ret(w, h, r, c=(0, 0)):
    return casco([(c[0] + s * (w / 2 - r), c[1] + t * (h / 2 - r), r) for s in (1, -1) for t in (1, -1)], 32)


def suave(pts, n=8):
    P = [pts[0], *pts, pts[-1]]; out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for i in range(n):
            t = i / n; out.append(tuple(0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)))
    return out + [tuple(pts[-1])]


def suave_fechado(pts, n=6):
    """Curva fechada que passa pelos pontos (Catmull-Rom)."""
    k = len(pts); cr = lambda a, b, c, d, t: 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
    return [tuple(cr(*[pts[(i + q) % k][e] for q in (-1, 0, 1, 2)], t / n) for e in (0, 1)) for i in range(k) for t in range(n)]


def braco(pts, n=28, passos=7, canto=3):
    """Barra de seção oval que muda no caminho: [(x, y, z, meia altura, meia largura), ...]; a altura fica no plano XY."""
    C = suave(pts, passos); vs = []
    for i, c in enumerate(C):
        a, b = C[max(i - 1, 0)], C[min(i + 1, len(C) - 1)]; d = Vector([b[k] - a[k] for k in range(3)]).normalized(); z = Vector((0, 0, 1)); y = z.cross(d).normalized(); w = d.cross(y)
        for k in range(n):
            q = 2 * math.pi * k / n; ca_, sa = math.cos(q), math.sin(q); m = (abs(ca_) ** canto + abs(sa) ** canto) ** (-1 / canto); vs.append(tuple(Vector(c[:3]) + y * c[3] * ca_ * m + w * c[4] * sa * m))
    fs = [list(range(n)), list(range(len(vs) - n, len(vs)))]
    for i in range(len(C) - 1):
        fs += [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for k in range(n)]
    return malha(vs, fs)


def exportar(saida, relatorio, suposicoes):
    """Como o de solidos.py, com sombreado liso até 32 graus entre faces (lá o modificador não pega, e o ressalto saía facetado)."""
    rel = {}; bpy.ops.object.select_all(action="DESELECT")
    for ob in PECAS:
        ob.data.transform(Matrix.Scale(0.001, 4)); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        ob.data.materials.clear(); ob.data.shade_smooth(); ob.data.set_sharp_from_angle(angle=math.radians(32))
        rel[ob.name] = {"triangulos": sum(len(p.vertices) - 2 for p in ob.data.polygons), "dimensoes_mm": [round(d * 1000, 1) for d in ob.dimensions]}
    bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True, use_selection=True, export_yup=False)
    alisa(saida)                                                   # como em solidos.py (P93): só regrava as normais se passar do limite
    json.dump({"pecas": rel, "suposicoes": suposicoes}, open(relatorio, "w"), indent=1, ensure_ascii=False)
    print("OK", {k: v["triangulos"] for k, v in rel.items()})


hexa = lambda af, h0, h1: prisma(circ(af / math.sqrt(3), (0, 0), 6), h0, h1)
def tira(a, *bs):
    """Subtrai um por um; se a conta exata falhar (faces quase coincidentes), tenta de novo com um giro mínimo do cortador."""
    for b in bs:
        for k in range(6):
            c, d = copia(a), copia(b); d.data.transform(Matrix.Rotation(0.0007 * k, 4, (0.3, 0.8, 0.5)))
            try:
                menos(c, d)
            except AssertionError:
                bpy.data.objects.remove(c); continue
            if abertas(c) == 0:
                break
            bpy.data.objects.remove(c)
        else:
            raise AssertionError("não deu para subtrair")
        velha = a.data; a.data = c.data.copy(); bpy.data.objects.remove(c); bpy.data.objects.remove(b)
    return a


def leve(ob, n):
    """Alivia a malha pronta para `n` triângulos, se ela continuar fechada."""
    t = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if t > n:
        c = copia(ob); aplicar(c, "DECIMATE", ratio=n / t)
        if abertas(c) == 0:
            ob.data = c.data.copy()
        else:
            print("LEVE falhou", t, n)
        bpy.data.objects.remove(c)
    return ob


frisos = lambda ob, r, hs, p=0.5, l=0.5, n=48: menos(ob, *[torno([(r - p, h - l), (r + 2, h - l), (r + 2, h + l), (r - p, h + l)], n) for h in hs])


def rolamento(ri, re, z0, z1, rb, n):
    """Rolamento de esferas: anel de dentro, anel de fora, gaiola e esferas (uma peça só; número de esferas pela foto)."""
    zm, rm = (z0 + z1) / 2, (ri + re) / 2; c = 0.6
    d = torno([(ri, z0 + c), (ri + c, z0), (rm - rb * 0.62, z0), (rm - rb * 0.62, zm - rb * 0.55), (rm - rb * 0.93, zm), (rm - rb * 0.62, zm + rb * 0.55), (rm - rb * 0.62, z1), (ri + c, z1), (ri, z1 - c)])
    f = torno([(re - c, z0), (re, z0 + c), (re, z1 - c), (re - c, z1), (rm + rb * 0.62, z1), (rm + rb * 0.62, zm + rb * 0.55), (rm + rb * 0.93, zm), (rm + rb * 0.62, zm - rb * 0.55), (rm + rb * 0.62, z0)])
    g = torno([(rm - rb * 0.4, zm - rb * 0.75), (rm + rb * 0.4, zm - rb * 0.75), (rm + rb * 0.4, zm + rb * 0.75), (rm - rb * 0.4, zm + rb * 0.75)])
    es = [torno([(0, -rb)] + [(rb * math.sin(math.pi * k / 10), -rb * math.cos(math.pi * k / 10)) for k in range(1, 10)] + [(0, rb)], 12) for _ in range(n)]
    for i, e in enumerate(es):
        em(Matrix.Translation((rm * math.cos(2 * math.pi * i / n), rm * math.sin(2 * math.pi * i / n), zm)), e)
    return mais(d, f, g, *es)


# Tensor (P77). Fotos do JC101034 (JC101034-tensor-ml-*.webp), com a escala do furo de 6,6 mm do parafuso M6: 0,0957 mm por ponto na foto de trás.
FT, TY = 20.1, -106                                                  # meia distância entre os parafusos e altura no cilindro
XT = -92.7                                                           # face do flange: a peça nova vem recolhida pela chave, com a ponta a 47 mm dela (foto), e ainda anda o curso até a guia
BOCA, DOMO = 9.6, 8.8                                              # raios de dentro das garras e de fora do domo da placa, pela foto 3 com a câmera dela (P109): o sulco fica entre os dois
PASSO_T, FIO_T, FOLGA_T, CURSO_T = 2.5, (2.7, 3.5), 0.14, 6           # rosca de mão direita: passo, raios do fundo e da crista, folga; curso desenhado (supostos)


def rosca(z0, z1, folga=0.0, n=48, por=20):
    """Cilindro com rosca de mão direita no Z: a mesma conta faz o macho (folga 0) e o cortador da fêmea."""
    a, b = FIO_T; k = round((z1 - z0) / PASSO_T * por)
    def raio(u):
        u = abs((u % 1) - 0.5) * 2                                   # 0 no meio da crista, 1 no meio do fundo
        return a + folga + (b - a) * min(1, max(0, (0.66 + folga / 2 - u) / 0.32))
    return solido([([(raio(z / PASSO_T - i / n) * math.cos(2 * math.pi * i / n), raio(z / PASSO_T - i / n) * math.sin(2 * math.pi * i / n)) for i in range(n)], z) for z in [z0 + (z1 - z0) * j / k for j in range(k + 1)]])


def chato(r, f, n=64):
    """Círculo com dois lados retos (os da haste e do furo da placa), a `f` mm do centro, a 45 graus da fenda, como nas fotos 1 e 3."""
    c = math.sqrt(0.5); return [(c * (max(-f, min(f, x)) + y), c * (y - max(-f, min(f, x)))) for x, y in circ(r, (0, 0), n)]


# P113: a estrela, a chave, o rasgo do parafuso e a ponta de dentro da fita (FITA.giro, em lab/src/pecas/tensor-vivo.ts) giram juntos, como na foto 2
GIRO_E, CANTO_G = -math.pi / 6, 0.7
_c, _r = (3.765, 1.35), 0.7                                            # arco tangente ao rasgo (0,65) e ao círculo do meio (3,3)
ABRE = [(2.9, 0.5), (3.765, 0.5)] + [(_c[0] + _r * math.cos(q), _c[1] + _r * math.sin(q)) for q in [-math.pi / 2 - (math.pi / 2 - math.atan2(1.35, 3.765)) * i / 8 for i in range(9)]] + [(2.9, 1.04)]


def _janela(g=CANTO_G, meia=4.1, fora=12.08):
    """Contorno (x, y) da janela entre duas garras, de 8,2 mm, que arredonda os quatro cantos delas com raio `g`, por dentro (BOCA) e por fora (`fora`)."""
    yc = meia + g; a, b = math.sqrt((BOCA + g) ** 2 - yc ** 2), math.sqrt((fora - g) ** 2 - yc ** 2); qa, qb = math.atan2(yc, a) - math.pi, math.atan2(yc, b)
    arco = lambda x, q0, q1: [(x + g * math.cos(q0 + (q1 - q0) * i / 7), yc + g * math.sin(q0 + (q1 - q0) * i / 7)) for i in range(8)]
    c = [(6, 3)] + arco(a, qa, -math.pi / 2) + arco(b, -math.pi / 2, qb) + [(13 * math.cos(qb), 13 * math.sin(qb)), (17, 6)]
    return [(x, -y) for x, y in c] + c[::-1]


JANELA = _janela()


def tensor(fim):
    """O tensor por dentro, no referencial dele: Z para a corrente, a partir da face do flange; Y é a linha dos parafusos. Haste recolhida."""
    los = lambda r, q, f=0.0: casco([(0, 0, r - f), (0, FT, q - f), (0, -FT, q - f)], 64)
    out = {}
    # Corpo: flange, luva fendida, assento do anel O, rosca do tampão e os seis rasgos que seguram a chave.
    # Boca (fotos 1, 3, 4 e 5): garras de 2,4 mm (P113), janelas de 8,2 mm. O miolo de trás das garras não aparece: suposto igual.
    # Flange (P109, fotos 1, 2 e 6): a borda de trás é um arco de 1,2 mm de raio, e o pé do anel plano sobe em curva côncava.
    RB = 1.2; arco = [math.pi / 2 * i / 6 for i in range(7)]; b = solido([(anel_l(RB + 0.4), -9.5)] + [(anel_l(RB * (1 - math.sin(q))), -9.5 + RB * (1 - math.cos(q))) for q in arco] + [(anel_l(0), 0)])
    mais(b, torno([(0, -1), (12.7, -1), (12.0, 18.6), (0, 18.6)], 144))
    menos(b, cil(BOCA, -3.6, 30, n=64))
    menos(b, caixa(8, 16, -1.7, 1.7, 0.15, 16))                       # a fenda comprida, por onde sai a ponta da mola
    # O rebaixo ao lado da fenda, onde a ponta da fita se apoia (P113, fotos 1 e 5): canto em curva junto da fenda e borda que desce até o flange. Fundura suposta.
    w = prisma([(1, 0.15), (8.4, 0.15), (7.7, 1.2), (4.6, 4.9)] + [(3.1 + 1.6 * math.cos(q), 4.0 + 1.6 * math.sin(q)) for q in [math.radians(40 + 50 * i / 6) for i in range(7)]] + [(1, 5.6)], 7, 16, "x"); menos(w, cil(11.85, -1, 8, n=144)); menos(b, w)
    for k in range(4):
        w = mais(prisma(JANELA, 16.95, 20), caixa(8, 16, -4.1, 4.1, 14.5, 17.2)); em(Matrix.Rotation(math.pi * k / 2, 4, "Z"), w); menos(b, w)          # os cantos das garras saem em curva (P113)
    aplicar(b, "WELD", merge_threshold=0.005)
    aplicar(b, "BEVEL", width=0.22, segments=1, limit_method="ANGLE", angle_limit=math.radians(50), use_clamp_overlap=True); assert abertas(b) == 0   # quinas da boca, antes de usinar o fundo; numa faixa só, porque duas mancham o sombreado das faces grandes
    menos(b, torno([(11.2, 16.45), (14, 16.45), (14, 17.45), (11.2, 17.45)], 144))   # canaleta aberta para fora: o anel fica rente e quase sem folga, para não parecer degrau (P109 e P113)
    # Fundo (foto 2): anel plano de 6,6 a 9,85 mm de raio; furo de 9,2 mm, onde acabam os setores claros (3,3 a 4,6); rasgos de 1,3. O rebaixo, onde assenta o anel O, e o funil têm a fundura suposta.
    pe = [(9.85 + 2.2 * (1 - math.cos(q)), -10.3 + 0.78 * math.sin(q)) for q in arco]
    mais(b, torno([(0, -10.5), (9.85, -10.5)] + pe + [(13.6, -9.503), (13.6, -8), (0, -8)], 64))
    menos(b, torno([(0, -20), (6.6, -20), (6.6, -9.5), (4.6, -7.6), (4.6, -6.5), (0, -6.5)], 64), cil(2.45, -8, 0), cil(3.3, -8, -4.9), *[cil(3.3, -20, 5, (0, k * FT), n=32) for k in (1, -1)])
    for k in range(3):
        for w in [caixa(-5.3, 5.3, -0.65, 0.65, -7, -4.6)] + [prisma([(sx * x, sy * y) for x, y in ABRE][::sx * sy], -7, -4.6) for sx in (1, -1) for sy in (1, -1)]:      # os rasgos se abrem em curva para o centro (foto 2, P113)
            em(Matrix.Rotation(math.pi * k / 3 + GIRO_E, 4, "Z"), w); menos(b, w)
    out["tensor"] = (b, 0.0)
    # Placa com quatro abas: o furo de lados retos não deixa a haste girar. O anel de arame a prende.
    # P109 (foto 3): entre o domo e as garras o sulco é aberto até dentro do corpo; em frente às abas ele tem fundo, a ponte, com fundura suposta. Os dois riscos da aba aparecem na foto.
    p = torno([(3, 14.65), (DOMO, 14.65), (DOMO, 16.1)] + [(7.0 + (DOMO - 7.0) * math.cos(q), 16.1 + 1.6 * math.sin(q)) for q in [math.pi / 2 * i / 8 for i in range(1, 9)]] + [(7.0 - 2.9 * math.sin(q), 16.3 + 1.4 * math.cos(q)) for q in [math.pi / 2 * i / 8 for i in range(1, 9)]] + [(3, 16.3)], 64)
    for k in range(4):
        w = menos(comum(prisma(ret(7.4, 1.55, 0.35, (0, 15.625)), 8, 14, "x"), cil(11.95, 10, 20, n=96)), cil(9.65, 15.1, 20, n=96)); mais(w, caixa(8, 10.4, -3.65, 3.65, 14.65, 15.1)); em(Matrix.Rotation(math.pi * k / 2, 4, "Z"), w); mais(p, w)
    menos(p, *[torno([(r0, 16.4 - f), (r1, 16.4 - f), (r1, 18), (r0, 18)], 64) for r0, r1, f in ((10.95, 11.22, 0.6), (10.3, 10.48, 0.4))], prisma(chato(5.5, 4.5), 10, 20)); aplicar(p, "WELD", merge_threshold=0.06); assert abertas(p) == 0; out["placa_tensor"] = (p, 0.0)   # sem lascas na beira do furo, que manchavam o domo
    a = torno([(11.25, 16.52), (12.0, 16.52), (12.0, 17.38), (11.25, 17.38)], 96); menos(a, prisma([(0, 0)] + [(20 * math.cos(math.radians(q)), 20 * math.sin(math.radians(q))) for q in (66.5, 68)], 10, 20)); out["anel_tensor"] = (a, 0.0)   # aberto do lado do gancho da mola (fotos 1, 4 e 5), junto da borda da janela: no meio da garra, a abertura parecia um degrau (P134)
    # Parafuso: ponta com rasgo (chave e fita da mola), encosto liso, onde a fita se enrola, e a rosca.
    f = rosca(5, 25); mais(f, cil(3.4, -3.5, 5.3), cil(2.3, -5.2, -3)); menos(f, em(Matrix.Rotation(GIRO_E, 4, "Z"), caixa(-5, 5, -0.55, 0.55, -8, 6.2))); out["parafuso_tensor"] = (f, 0.0)
    # Haste: rosca por dentro, dois lados retos por fora; a ponta redonda é outra peça, com o furinho do lado.
    z = fim - CURSO_T; h = prisma(chato(5.1, 4.35), 6.6, z - 4.05); menos(h, rosca(6.6 - PASSO_T, 6.6 - PASSO_T + 9 * PASSO_T - 1.4, FOLGA_T)); out["haste_tensor"] = (h, 0.0)
    # Ponta com 14,4 mm de diâmetro: as fotos 1 e 3, com a câmera de cada uma, dão 14,5.
    c = torno([(0, z - 4), (5.45, z - 4), (5.45, z - 9.2), (5.9, z - 9.6), (6.9, z - 9.6), (7.2, z - 9.2)] + [(7.2 * math.cos(q) ** 0.85, z - 5.6 + 5.6 * math.sin(q)) for q in [math.pi / 2 * i / 10 for i in range(10)]] + [(0, z)], 56)
    menos(c, cil(0.55, 5, 9, (0, z - 7.4), "x", 16)); out["ponta_tensor"] = (c, 0.0)
    # Chave do manual (p. 5-13): lâmina de 3,5 x 11 e cabeça de 8,5 x 7; a espessura é suposta.
    k = caixa(-1.75, 1.75, -0.45, 0.45, -5.5, 6); mais(k, caixa(-4.25, 4.25, -0.45, 0.45, -12, -5)); em(Matrix.Rotation(GIRO_E, 4, "Z"), k); out["chave_tensor"] = (k, 0.12)
    # Tampão com anel O, junta e os dois parafusos. O tampão não foi medido: a ponta tem 8,9 mm porque o furo da foto 2 tem 9,2 (P109).
    t = mais(cil(4.85, -11.4, -9.5), cil(4.45, -10, -6.9), cil(7.6, -12.5, -11.1), hexa(10, -17.5, -12)); out["tampa_tensor"] = (t, 0.3)
    r = [(5.72 + 0.72 * math.cos(math.pi * i / 6), -10.36 + 0.72 * math.sin(math.pi * i / 6)) for i in range(12)]; out["anelo_tensor"] = (torno(r, 48), 0.0)
    j = prisma(los(17.4, 6.1), 0.03, 0.45); menos(j, cil(13.8, -5, 5), *[cil(3.35, -5, 5, (0, s * FT), n=32) for s in (1, -1)]); out["junta_tensor"] = (j, 0.0)
    q = [mais(cil(2.95, -9.8, 10.5, (0, s * FT), n=28), em(Matrix.Translation((0, s * FT, 0)), hexa(8, -14.6, -10.6)), cil(5.4, -10.9, -9.55, (0, s * FT), n=28)) for s in (1, -1)]; out["parafusos_tensor"] = (mais(*q), 0.0)
    return out


def anel_l(f, n=144):
    """Losango do flange, recuado `f`: um ponto para cada direção da borda. Camadas recuadas casam em faces planas, e a borda em arco sai sem manchas."""
    out = []
    for i in range(n):
        c, s = math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n); y, r = max(((0, 17.8), (FT, 6.3), (-FT, 6.3)), key=lambda q: q[0] * s + q[1]); out.append(((r - f) * c, y + (r - f) * s))
    return out


# ---------- Comando, corrente, guias e tensor ----------
def comando():
    e = torno([(0, -29.8), (5.5, -29.8), (5.98, -29.3), (5.98, -21.8), (10.5, -21.8), (11.9, -20.8), (11.9, -19.4), (11.4, -19.2), (11.4, -18.8), (11.9, -18.6), (11.9, -13.05), (9.4, -13.05), (9.4, -2.95), (11.6, -2.95), (11.6, 2.95), (9.4, 2.95), (9.4, 13.05), (12.1, 13.05), (12.1, 24.6), (10.6, 25.95), (7.47, 25.95), (7.47, ZC + 1), (6.9, ZC + 1.6), (0, ZC + 1.6)], 44)
    menos(e, cil(3.4, 34, 80, n=32), cil(3.6, -40, -12, n=32), caixa(-1.6, 1.6, -9, -5.4, ZC - 6, 80)); pronta(e, "eixo_comando", 0.25)
    for nome, l, z in (("ressalto_adm", ADM, -8), ("ressalto_esc", ESC, 8)):
        r = prisma(l.perfil(144), z - 5, z + 5); menos(r, cil(9.5, z - 9, z + 9)); pronta(r, nome)
    pronta(rolamento(6.02, 14, -29.9, -21.95, 2.35, 9), "rolamento_menor"); pronta(rolamento(7.5, 17.5, 26.05, 37, 3.3, 9), "rolamento_maior")
    k = torno([(15.2, 37.4), (18.3, 37.4), (18.3, 38.7), (15.2, 38.7)]); menos(k, caixa(-3.2, 3.2, 10, 22, 30, 45)); mais(k, *[menos(cil(2.3, 37.4, 38.7, (s * 4.4, 14.9), n=24), cil(0.9, 30, 45, (s * 4.4, 14.6), n=16)) for s in (1, -1)]); pronta(k, "anel_trava", 0.15)
    pronta(torno([(7.6, 38.9), (11, 38.9), (11, ZC - 3.15), (7.6, ZC - 3.15)]), "espacador", 0.4)

    def roda(z, R, fase, cy, h0, h1):
        """Dentes no meio de cada elo; `fase` é o ângulo de um pino. Contorno único, fechado."""
        c = []
        for i in range(z):
            w = fase + math.pi / z + 2 * math.pi * i / z; rr = R * math.cos(math.pi / z)
            c += [((rr + y) * math.cos(w) + x * math.sin(w), cy + (rr + y) * math.sin(w) - x * math.cos(w)) for x, y in DENTE[::-1]]
        return prisma(c, h0, h1)
    r = roda(Z1, R1, -GA, 0, ZC - 3, ZC + 3); fu = lambda a, q: (q * math.cos(a), q * math.sin(a))
    menos(r, *[cil(4.1, 40, 80, fu(math.pi / 8 + k * math.pi / 4, 22.8), n=32) for k in range(8)], cil(7.55, 40, 80), cil(14.6, ZC + 1.9, 80), torno([(8.4, ZC + 1.2), (13.2, ZC + 1.2), (13.2, ZC + 4), (8.4, ZC + 4)]))
    mais(r, caixa(-1.45, 1.45, -8.4, -5.55, ZC - 2.8, ZC + 1.2))                     # ressalto que entra no rasgo do eixo
    mais(r, torno([(14.3, ZC + 2.5), (14.3, ZC + 3.7), (14.9, ZC + 4.2), (16.2, ZC + 4.2), (17.2, ZC + 3), (17.2, ZC + 2.5)], 64)); menos(r, *[cil(1.3, 40, 80, fu(q, 10.6), n=20) for q in (-math.pi / 2 - 0.05, -math.pi / 2 - 1.1)])   # cubo em relevo e dois furos pequenos (p. 5-17)
    # Marcas: com o pistão no alto, no fim da compressão (360 graus), o T fica em cima e os dois riscos na linha da face do cabeçote.
    t = [(-2.2, 2.2, -28.1, -26.9), (-0.6, 0.6, -28, -22.8)]; g = [(s * 24.2, s * 28.6, -0.6, 0.6) for s in (1, -1)]
    cx = lambda q, f, a, b: caixa(min(q[0], q[1]) - f, max(q[0], q[1]) + f, q[2] - f, q[3] + f, a, b)
    # O T é lido com a roda meia volta adiante: aqui ele nasce de cabeça para baixo.
    menos(r, *[cx(q, 0.06, ZC + 2.4, 80) for q in t + g]); pronta(r, "roda_comando", 0.18)
    m = mais(cx(t[0], 0, ZC + 2.5, ZC + 3.15), cx(t[1], 0, ZC + 2.5, ZC + 3.15)); mais(m, *[cx(q, 0, ZC + 2.5, ZC + 3.15) for q in g]); pronta(m, "marcas_roda")
    zf = ZC + 1.95; b = torno([(0, 38), (3.3, 38), (3.3, zf), (13.8, zf), (14, zf + 0.4), (14, zf + 1.6), (13, zf + 2.2), (0, zf + 2.2)]); mais(b, hexa(12, zf + 2, zf + 7)); pronta(b, "parafuso_comando", 0.4)
    f0 = -GA + (TRECHOS[0] % PASSO) * 2 * math.pi / (Z2 * PASSO)                                     # onde cai um pino na roda pequena
    r = roda(Z2, R2, f0, -D, ZC - 3, ZC + 3); mais(r, cil(10.6, ZC - 7, ZC + 6, (0, -D))); menos(r, cil(8.55, 30, 90, (0, -D))); pronta(r, "roda_virabrequim", 0.2)
    # Elos: par (chapas-guia lisas por fora e uma dentada no meio) e ímpar (duas dentadas). Origem entre os pinos.
    furo = lambda ob: menos(ob, *[cil(1.0, -9, 9, (s * M, 0), n=20) for s in (1, -1)])
    lisa = casco([(M, 0, 2.3), (-M, 0, 2.3), (M, -1.3, 2.1), (-M, -1.3, 2.1)], 24)
    par = [furo(prisma(DENTADA, -0.95, 0.95)), furo(prisma(lisa, 3.2, 4.2)), furo(prisma(lisa, -4.2, -3.2))]; par = mais(*par)
    mais(par, cil(0.98, -4.9, 4.9, (M, 0), n=20)); pronta(par, "elo_par")
    imp = mais(furo(prisma(DENTADA, 1.05, 3.05)), furo(prisma(DENTADA, -3.05, -1.05))); mais(imp, cil(0.98, -4.9, 4.9, (M, 0), n=20)); pronta(imp, "elo_impar")

    # Guia de trás (móvel): arco que encosta nas costas da corrente, com o pivô embaixo e a treliça da foto
    rf = RG - 2.45; ang = lambda y: math.asin((y - GY) / rf); pt = lambda q, r_: (GX + r_ * math.cos(q), GY + r_ * math.sin(q)); q0, q1 = ang(-196), ang(-58); n = 40
    esp = lambda t: 5.4 + 6.2 * math.sin(math.pi * min(1, max(0, 0.16 + 0.8 * t))) ** 0.8
    c = [pt(q0 + (q1 - q0) * i / n, rf) for i in range(n + 1)] + [pt(q1 - (q1 - q0) * i / n, rf - esp(1 - i / n)) for i in range(n + 1)]
    PV = pt(ang(-203), rf - 7.2); LG = 5.6
    g = mais(prisma(c, ZC - LG, ZC + LG), cil(6.6, ZC - LG, ZC + LG, PV)); mais(g, prisma(casco([(*PV, 4.8), (*pt(ang(-188), rf - 4.6), 4.4)]), ZC - LG, ZC + LG))
    mais(g, prisma(casco([(*pt(ang(TY), rf - 12.6), 3), (*pt(ang(TY - 9), rf - 10.6), 3), (*pt(ang(TY + 9), rf - 10.6), 3)]), ZC - LG, ZC + LG))           # batente do tensor, perto da ponta solta
    fundido(g, 0.5, 4, 9000)
    m_ = 24; qa, qb = q0 + (q1 - q0) * 0.1, q0 + (q1 - q0) * 0.52; can = [pt(qa + (qb - qa) * i / m_, rf - 3) for i in range(m_ + 1)] + [pt(qb - (qb - qa) * i / m_, rf - 7.4) for i in range(m_ + 1)]
    menos(g, prisma(can, ZC + 2, ZC + 9), prisma(can, ZC - 9, ZC - 2))                      # canal raso ao longo da guia, dos dois lados
    # P135: o olhal e a cabeça do parafuso são baixos do lado da embreagem, que passa rente a eles (espessuras supostas)
    menos(g, cil(10.5, ZC + 1.9, ZC + 9, PV, n=48)); menos(g, cil(3.6, 30, 80, PV, n=32)); leve(g, 7000); pronta(g, "guia_movel")
    print("PIVO", PV); p = torno([(0, 38), (3.45, 38), (3.45, ZC + 2), (6.6, ZC + 2), (6.6, ZC + 2.6), (6.0, ZC + 3.5), (0, ZC + 3.5)], 36); menos(p, hexa(4, ZC + 2.3, 90)); em(Matrix.Translation((*PV, 0)), p); pronta(p, "parafuso_pivo", 0.3)
    # Guia da frente (fixa): trilho reto com canaleta e dois ganchos
    d = Vector((F2[0] - F1[0], F2[1] - F1[1], 0)).normalized(); nx = Vector((-d.y, d.x, 0)); Q = quadro((F1[0], F1[1], ZC), (0, 0, 1), d); T = math.dist(F1, F2)   # local: x desce, y para a frente
    s = 1 if nx.x > 0 else -1; y0 = s * 2.45; yy = lambda k: y0 + s * k; L0, L1 = 42, T - 34
    g = prisma(casco([(L0 + 1.2, yy(2.2), 1.2), (L0 + 15, yy(8.2), 1.6), (L0 + 1.6, yy(1.6), 1.6), (L1 - 1.4, yy(1.4), 1.4), (L1 - 1.4, yy(4), 1.4), (L1 - 15, yy(8.2), 1.6)]), -5.6, 5.6)
    LT = L1 - L0; x1, x2 = L0 + 0.33 * LT, L0 + 0.8 * LT                                  # aba curta no alto e gancho embaixo, no lugar da foto da p. 5-18
    mais(g, prisma(casco([(x1 - 4, yy(6), 2), (x1 + 4, yy(6), 2), (x1 - 3, yy(12.5), 1.6), (x1 + 1, yy(12.5), 1.6)]), -5.6, 5.6))
    mais(g, prisma(casco([(x2, yy(6), 3), (x2 + 2, yy(13), 2)]), -5.6, 5.6), prisma(casco([(x2 + 2, yy(13), 2), (x2 + 9, yy(13.4), 1.8)]), -5.6, 5.6))
    fundido(g, 0.5, 3, 8000)
    for z0, z1 in ((2, 9), (-9, -2)):
        menos(g, prisma(casco([(L0 + 18, yy(5), 1.7), (L1 - 18, yy(5), 1.7)]), z0, z1))
    leve(g, 4500); pronta(em(Q, g), "guia_fixa")
    # Tensor: fica atrás, na metade da guia. A fita da mola é gerada na página (lab/src/pecas/tensor-vivo.ts), porque se desenrola.
    N = quadro((XT, TY, ZC), (1, 0, 0), (0, 0, 1)); fim = pt(ang(TY), rf - 12.6)[0] - 3 - XT - 0.06; print("TENSOR fim", fim)          # onde a guia tem o batente
    for nome, (ob, bisel) in tensor(fim).items():
        em(N, ob); pronta(ob, nome, bisel)
    exportar(f"{SAIDA}/valv-comando.glb", RELATORIO.format("comando"), ["levantamento 6,5 mm, braços 17 e 26 mm, rolete de 16 mm", "passo da corrente 6,35 mm e 96 elos", "guias nas proporções das fotos", "tensor pela foto do JC101034; rosca, parafuso e mola por dentro supostos"])


# ---------- Balancins, válvulas e molas (dos dois lados) ----------
def meia_volta(ob):
    return em(Matrix.Rotation(math.pi, 4, "Y"), ob)


def valvulas():
    for l, t in ((ADM, "adm"), (ESC, "esc")):
        s = l.s; zr = s * 8; A = l.A; C = l.C0; u3, v3 = (*l.u, 0), (*l.v, 0)
        Q = lambda z: quadro((*l.P, z), u3, v3)                                       # Z local sobe pela haste, a partir da sede
        # Balancim: tubo do eixo, dois braços em Y até os parafusos e o garfo do rolete
        b = mais(cil(7.6, -16.6, 16.6, A))
        W = lambda k, w=0: l.no(k, w)
        for z in (13.5, -13.5):
            m = W(LV + 7.5); k0 = (A[0] + s * 3, A[1] + 1.5)
            mais(b, braco([(A[0] - s * 1, A[1] + 1.6, z * 0.5, 4.6, 6.0), (k0[0] + s * 5, k0[1] + 2.6, z * 0.66, 3.7, 4.6), (A[0] + s * 15, A[1] + 3.9, z * 0.87, 2.8, 3.5), (m[0] - s * 3, m[1] + 0.2, z, 2.7, 3.2), (*m, z, 2.7, 3.0)], 32, 5, 9))
            mais(b, em(Q(z), cil(5.1, LV + 3.6, LV + 11)))
        for k in (1, -1):
            z0, z1 = sorted((zr + k * 4.45, zr + k * 7.2)); mais(b, prisma(casco([(*C, 6.1), ((A[0] + C[0]) / 2, A[1] + 1.8, 5.6)]), z0, z1), prisma(casco([((A[0] + C[0]) / 2, A[1] + 1.8, 5.6), (A[0], A[1], 6.6)]), z0, z1))
        fundido(b, 0.32, 5, 12000)
        # Usinagem: furo do eixo, vão do rolete, furo do pino, furos dos parafusos, furo de óleo
        menos(b, cil(5.003, -40, 40, A, n=64), cil(9.2, zr - 4.3, zr + 4.3, C, n=56), cil(2.95, zr - 20, zr + 20, C, n=32), *[em(Q(z), cil(2.56, LV - 5, LV + 30, n=32)) for z in (13.5, -13.5)], cil(1.4, A[1], A[1] + 20, (1, A[0]), "y", 16))
        menos(b, *[em(Q(z), cil(9, LV + 11, LV + 22, n=32)) for z in (13.5, -13.5)]); pronta(b, f"balancim_{t}")
        r = torno([(3.05, -3.95), (7.5, -3.95), (8, -3.45), (8, 3.45), (7.5, 3.95), (3.05, 3.95)], 96); em(Matrix.Translation((*C, zr)), r)
        menos(r, *[torno([(6.3, zr + k * 3.95 - 0.25), (6.6, zr + k * 3.95 - 0.25), (6.6, zr + k * 3.95 + 0.25), (6.3, zr + k * 3.95 + 0.25)]) for k in ()]); pronta(r, f"rolete_{t}")
        n_ = cil(2.93, zr - 7.4, zr + 7.4, C, n=36); menos(n_, *[cil(1.5, zr + k * 7.4 - 1.2, zr + k * 7.4 + 1.2, C, n=24) for k in (1, -1)]); pronta(n_, f"pino_rolete_{t}")
        ps, ks = [], []
        for z in (13.5, -13.5):
            k = LV + l.g; bola = [(RS * math.sin(q), RS - RS * math.cos(q)) for q in [math.pi * j / 20 for j in range(1, 7)]]
            p = torno([(0, 0)] + bola + [(2.5, 2.9), (2.5, 17.4), (2.1, 17.8), (0, 17.8)], 24); mais(p, em(Matrix.Rotation(0.4, 4, "Z"), prisma(ret(3.5, 3.5, 0.3), 17.2, 21)))
            frisos(p, 2.5, (16.6,), 0.25, 0.25, 24); em(Q(z) @ Matrix.Translation((0, 0, k)), p); ps.append(p)
            q = mais(em(Matrix.Rotation(0.2, 4, "Z"), hexa(8, 11.2, 14.9)), cil(4.6, 11.02, 11.6, n=24)); menos(q, cil(2.56, 5, 20, n=24)); em(Q(z) @ Matrix.Translation((0, 0, LV)), q); ks.append(q)
        pronta(mais(*ps), f"parafusos_{t}", 0.2); pronta(mais(*ks), f"porcas_{t}", 0.25)
        x = cil(4.988, -31.4, 37.9, A, n=56); menos(x, cil(2.1, 26, 60, A, n=24)); frisos(x, 0, ()); pronta(x, f"eixo_balancim_{t}", 0.4)
        a = mais(torno([(5.2, 17), (8, 17), (8, 17.9), (5.2, 17.9)]), torno([(5.2, 19.9), (8, 19.9), (8, 20.8), (5.2, 20.8)])); em(Matrix.Translation((*A, 0)), a)
        nw = 48; vs = [(A[0] + r_ * math.cos(2 * math.pi * i / nw), A[1] + r_ * math.sin(2 * math.pi * i / nw), 18.9 + 0.55 * math.sin(6 * math.pi * i / nw) + dz) for i in range(nw) for r_, dz in ((5.3, -0.25), (7.8, -0.25), (7.8, 0.25), (5.3, 0.25))]
        mais(a, malha(vs, [[i * 4 + j, ((i + 1) % nw) * 4 + j, ((i + 1) % nw) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4] for i in range(nw) for j in range(4)])); pronta(a, f"arruelas_{t}")
        # Válvula: cabeça com borda reta de 0,5 mm (manual), cone de 45 graus, pescoço em curva, haste e ranhura das travas
        rh = 2.241 if t == "adm" else 2.231
        pv = [(0, -1.55), (9.5, -1.55), (10, -1.25), (12.1, -1.25), (12.5, -1.0), (12.5, -0.75), (10.6, 1.15)] + [(rh + 8.3 * (1 - math.sin(q)) ** 1.0, 1.15 + 11.5 * (1 - math.cos(q))) for q in [math.pi / 2 * j / 9 for j in range(1, 9)]] + [(rh, 12.7), (rh, 79.6), (rh - 0.45, 80), (rh - 0.45, 81.6), (rh, 82), (rh, 87.6), (rh - 0.4, 88), (0, 88)]
        peca = lambda f: mais(*[em(Q(z), f()) for z in (13.5, -13.5)])
        pronta(peca(lambda: torno(pv, 40)), f"valvulas_{t}")
        pronta(peca(lambda: torno([(12.64, -1.6), (13.3, -1.6), (13.3, 5.6), (10.2, 5.6), (10.2, 1.7), (10.38, 1.44), (12.64, -0.82)], 40)), f"sedes_{t}")
        pronta(peca(lambda: torno([(2.3, 20), (4, 20), (5, 24), (5, 38.4), (3.9, 38.9), (3.9, 45.4), (2.3, 45.4)], 28)), f"guias_{t}")
        pronta(peca(lambda: torno([(2.32, 45.9), (4.0, 45.9), (4.0, 41.6), (5.0, 41.6), (5.0, 45.4), (4.4, 46.2), (4.4, 47.6), (3.2, 48.3), (2.32, 47.6)], 28)), f"retentores_{t}")
        pronta(peca(lambda: torno([(5.8, 39.1), (11.3, 39.1), (11.3, 40.1), (7.0, 40.1), (7.0, 41.4), (5.8, 41.4)], 36)), f"assentos_{t}")
        pronta(peca(lambda: torno([(3.35, 76.4), (6.4, 76.4), (6.9, 77.4), (7.0, 78), (10.6, 78), (10.9, 78.4), (10.9, 79.5), (10.3, 80.1), (7.6, 80.8), (6.4, 83.4), (4.45, 83.4)], 36)), f"pratos_{t}")
        def travas(lado):
            k = torno([(rh + 0.06, 77), (3.32, 77), (4.4, 83.6), (3.6, 84.2), (rh + 0.06, 84.2), (rh + 0.06, 82.1), (rh - 0.35, 81.5), (rh - 0.35, 80.1), (rh + 0.06, 79.5)], 28); return menos(k, caixa(*sorted((-0.4 * lado, 9 * lado)), -9, 9, 70, 90))
        pronta(peca(lambda: travas(1)), f"travas_{t}"); pronta(peca(lambda: travas(-1)), f"travasb_{t}")
    # Placa da UG2 (JL511115, prancha 3, item 7): arco que tapa as pontas dos dois eixos e contorna o rolamento do comando, com dois M6 deitados.
    # Contorno lido na prancha (mm a partir do meio dos furos), com a perspectiva desfeita pelos dois eixos (Ø10 e 35 mm entre eles).
    # Não é simétrico: na frente (+x) acaba em base larga; atrás, em bico. A mancha clara entre os furos pode ser relevo; não foi desenhada.
    arco = [(0, 8), (-3, 8.9), (-6, 8.5), (-10, 7.2), (-13.2, 5.6), (-15.9, 2.4), (-16.9, -1.5), (-16.2, -6.5), (-14.6, -11), (-12.8, -12.8), (-10.6, -12.6), (-8, -11.4), (-5, -8.4), (-2.5, -6.7), (1, -6),
            (5, -6.6), (9, -8.6), (13, -11), (16.4, -11.9), (17.4, -10.3), (17.1, -5.5), (15.9, -0.8), (13.2, 3.7), (9.6, 6.9), (6, 7.9)]
    c = prisma(suave_fechado([(x, 26.6 + y) for x, y in arco]), 39.05, 40.65)
    menos(c, *[cil(3.3, 30, 50, f, n=32) for f in FUROS]); pronta(c, "placa_trava", 0.3)
    ps = []
    for x, y in FUROS:                                             # cabeça redonda e abaulada, com o dobro da haste menos a folga, como na prancha; o encaixe da chave não aparece
        q = em(Matrix.Translation((x, y, 0)), torno([(0, 26.6), (2.5, 26.6), (2.9, 27.1), (2.9, 40.72), (5, 40.72), (5, 43.6), (4.4, 45), (2.8, 45.8), (0, 46)], 40)); ps.append(q)
    pronta(mais(*ps), "parafusos_placa", 0.0)
    exportar(f"{SAIDA}/valv-valvulas.glb", RELATORIO.format("valvulas"), ["válvula de 88 mm inclinada 17 graus", "braços do balancim", "prato, travas, guias e retentores nas proporções da foto da p. 5-24"])


def avulsas():
    """Peças que só a ficha mostra: a placa da carburada, com o M5, e a placa-guia JL531003, que não tem lugar confirmado no motor."""
    # Carburada: um T de cabeça para baixo, com a lingueta dobrada sobre a torre e um parafuso em pé (manual de serviço, p. 5-19)
    c = mais(prisma(casco([(-19.2, 22.2, 4.6), (19.2, 22.2, 4.6)]), 39.05, 40.6), caixa(-6.4, 6.4, 22, 35.9, 39.05, 40.6)); mais(c, caixa(-6.4, 6.4, 34.4, 35.9, 26, 40.6)); menos(c, cil(2.7, 20, 50, (31.9, 0), "y", 28)); pronta(c, "placa_carburada", 0.3)
    p = mais(cil(2.45, 23, 37, (31.9, 0), "y", 28), cil(4.8, 35.95, 36.9, (31.9, 0), "y", 32), solido([(circ(8 / math.sqrt(3), (31.9, 0), 6), 36.8), (circ(8 / math.sqrt(3), (31.9, 0), 6), 40.2)], "y")); pronta(p, "parafuso_carburada", 0.2)
    # Placa-guia (prancha 4 da UG2, item 3): tira de pontas planas, meio em arco e uma aba em cada ponta, em lados opostos. Comprimento 48 e chapa de 1 mm supostos.
    C, W, G, F = 48, 14, 1.0, 2.6; a, b = 0.29 * C, 0.85 * C; rr = ((b - a) ** 2 / 4 + F * F) / (2 * F)
    meio = [(a + (b - a) * k / 28, (rr * rr - ((b - a) * (k / 28 - 0.5)) ** 2) ** 0.5 - (rr - F)) for k in range(29)]
    linha = [(0, 0)] + meio + [(C, 0)]
    baixo = [(x, y - G) for x, y in linha]; g = prisma([(x - C / 2, y) for x, y in linha + baixo[::-1]], -W / 2, W / 2)
    for x, lado, w in ((0.2 * C, -1, 4.6), (0.905 * C, 1, 3.8)):
        x -= C / 2; q = prisma(casco([(x, lado * (W / 2 + 3.7 - w / 2), w / 2), (x - w / 2 + 0.4, lado * (W / 2 - 1), 0.4), (x + w / 2 - 0.4, lado * (W / 2 - 1), 0.4)]), -G, 0)
        q.data.transform(Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))); q.data.flip_normals(); mais(g, q)
    aplicar(g, "DECIMATE", decimate_type="DISSOLVE", angle_limit=0.005); aplicar(g, "TRIANGULATE"); pronta(g, "placa_guia", 0.0)
    exportar(f"{SAIDA}/valv-avulsas.glb", RELATORIO.format("avulsas"), ["escala, espessura e altura do arco da placa-guia", "sentido do arco da placa-guia"])


# ---------- Motor em forma simples: tampa, cabeçote, torres, cilindro, pistão, biela e virabrequim ----------
def caixote(x0, x1, z0, z1, r, y0, y1, bico=0):
    """Bloco de cantos redondos em pé; `bico` estreita a boca de cima."""
    c = lambda e: casco([(z, x, r) for z in (z0 + r + e, z1 - r - e) for x in (x0 + r + e, x1 - r - e)], 24)
    return solido([(c(0), y0), (c(bico), y1)], "y")


def motor():
    TUN = lambda y0, y1: caixote(-50, 56, 39, 66, 4, y0, y1)
    e = caixote(-66, 66, -44, 72, 9, YG, 0)
    for s in (1, -1):                                                              # bocas da admissão (atrás) e do escape (na frente)
        mais(e, cil(17.5, *sorted((s * 60, s * (80 if s < 0 else 74))), (-43, 0), "x")); mais(e, cil(21, *sorted((s * 60, s * 67)), (-43, 0), "x"))
    mais(e, *[cil(8, YG, YG + 60, (z, x), "y") for x in (57, -57) for z in (-34, 34)]); mais(e, cil(25, 66, 74.5, (0, 0)))
    fundido(e, 1.1, 4, 7500); tira(e, caixa(-90, 90, -0.6, 40, -90, 110)); mais(e, caixote(-66.2, 66.2, -44.2, 72.2, 9, -2.2, 0))
    fundo = -36                                                                      # chão do vão das molas
    vao = caixote(-59, 59, -37.5, 39.3, 5, fundo, 20)
    tira(vao, *[em(quadro((*l.P, z), (*l.u, 0), (*l.v, 0)), cil(12.4, 20, 38.9)) for l in (ADM, ESC) for z in (13.5, -13.5)])
    tira(e, vao, TUN(-200, 20), cil(19, 30, 50), cil(19.5, 60, 90))
    for x in (50, -50):                                                              # assentos dos prisioneiros nos cantos da frente, como na foto
        mais(e, cil(8.5, -30, -4, (60, x), "y")); tira(e, cil(4.4, -24, 0, (60, x), "y", 32))
    telhado = prisma([(-36.5, YG - 9), (36.5, YG - 9), (36.5, YG), (0, YG + 36.5 * math.tan(ALFA)), (-36.5, YG)], -40, 40)
    comum(telhado, cil(36.4, YG - 9, YG + 20, eixo="y", n=72)); tira(e, telhado)
    for l in (ADM, ESC):                                                             # dois ramos que viram um duto só, como nas motos de quatro válvulas
        ramos = []
        for z in (13.5, -13.5):
            p = [(*l.no(1), z), (*l.no(5), z), (*l.no(12), z), (*l.no(21, l.s * -2.2), z * 0.98), (l.s * 42, -45.2, z * 0.86), (l.s * 56, -43.2, z * 0.62), (l.s * 74, -43, z * 0.5), (l.s * 92, -43, z * 0.5)]
            ramos.append(braco([(*q, r, r) for q, r in zip(p, (9.9, 9.9, 9.9, 9.8, 9.6, 9.6, 9.6, 9.6))], 32))
        g = fundido(mais(*ramos), 0.8, 3, 3200)
        for z in (13.5, -13.5):
            tira(e, em(quadro((*l.P, z), (*l.u, 0), (*l.v, 0)), cil(13.36, -3, 5.65, n=64)), em(quadro((*l.P, z), (*l.u, 0), (*l.v, 0)), cil(5.03, 14, 60, n=40)))
        tira(e, g)
    leve(e, 16000); pronta(e, "cabecote")
    # Torres: seguram os rolamentos do comando e os eixos dos balancins
    for nome, z0, z1 in (("torre_esquerda", -32.5, -21.6), ("torre_direita", 23.2, 38.9)):
        perfil = [(-27, fundo + 0.1), (27, fundo + 0.1), (27.5, -8), (26.5, 22), (23, 29), (13, 34), (-13, 34), (-23, 29), (-26.5, 22), (-27.5, -8)]
        w = prisma(perfil, z0, z1); zp = z0 + 5.4 if z1 - z0 < 15 else z1 - 7
        mais(w, *[cil(5.2, 20, 37, (zp, x), "y") for x in (13.5, -13.5)]); fundido(w, 0.8, 4, 6500)
        tira(w, cil(14.03 if z0 < 0 else 17.53, z0 - 5 if z0 > 0 else z0 + 2.5, z1 + 5), *[cil(5.04, z0 - 5 if z0 > 0 else z0 + 1, z1 + 5, (x, AY)) for x in (AX, -AX)], *[cil(2.6, 24, 50, (zp, x), "y", 24) for x in (13.5, -13.5)])
        tira(w, *[em(quadro((*l.P, z), (*l.u, 0), (*l.v, 0)), cil(12.6, 30, 95)) for l in (ADM, ESC) for z in (13.5, -13.5)])
        if z0 > 0:
            tira(w, torno([(16, 37.25), (18.45, 37.25), (18.45, 38.85), (16, 38.85)]), *[cil(3.08, 25.5, 50, f, n=24) for f in FUROS])
        leve(w, 5000); pronta(w, nome)
    t = caixote(-66, 66, -44, 72, 9, 0.4, 14, 0); mais(t, caixote(-63.5, 63.5, -41.5, 69.5, 12, 13, 46, 4)); mais(t, *[cil(9, 40, 48, (z, x), "y") for x in (28, -28) for z in (-18, 24)]); fundido(t, 1.0, 5, 4200)
    o = caixote(-59.5, 59.5, -38, 66, 6, -5, 14); mais(o, caixote(-59.4, 59.4, -37.9, 65.9, 8, 13, 41.5, 3)); tira(t, o, *[cil(4, 30, 60, (z, x), "y", 32) for x in (28, -28) for z in (-18, 24)]); pronta(t, "tampa")
    # Cilindro com o túnel da corrente
    ty = TY; c = caixote(-54, 62, -46, 72, 10, -168, YG - 0.5); mais(c, *[caixote(-66, 70, -50, 75, 10, y, y + 7) for y in (-168, YG - 8.5)]); mais(c, prisma(casco([(ty, ZC, 17.6), (ty + FT, ZC, 7), (ty - FT, ZC, 7)]), XT + 0.9, -48, "x")); fundido(c, 1.1, 4, 4200)
    tira(c, cil(36.12, -200, 0, eixo="y", n=96), TUN(-200, 0), cil(13.4, -100, -45, (ty, ZC), "x"), *[cil(3.05, -100, -77, (ty + k, ZC), "x", 24) for k in (FT, -FT)]); pronta(c, "cilindro")
    # Pistão: três canaletas com anéis, saia e pino de 17 mm (manual)
    yp = COROA - 28.69; pt = torno([(0, 0)] + [(35.2, 0), (35.7, -0.5)] + [q for h in (-4.5, -8, -12) for q in ((35.7, h), (33, h), (33, h - (1.05 if h > -10 else 2.1)), (35.7, h - (1.05 if h > -10 else 2.1)))] + [(35.95, -15), (35.95, -42.5), (33.4, -42.5), (33.4, -17), (30, -8), (0, -6.5)], 64); em(quadro((0, COROA, 0), (0, 1, 0), (1, 0, 0)), pt)
    mais(pt, *[cil(13, *sorted((k * 10, k * 33.8)), (0, yp)) for k in (1, -1)]); tira(pt, cil(8.505, -50, 50, (0, yp)), *[caixa(-60, 60, yp - 16, yp - 4.5, *sorted((k * 26, k * 50))) for k in ()])
    tira(pt, *[prisma(casco([(-60, yp - 30, 14), (60, yp - 30, 14)]), *sorted((k * 20, k * 60))) for k in (1, -1)]); pronta(pt, "pistao", 0.0)
    an = mais(*[torno([(33.1, h - 0.03), (35.96, h - 0.03), (35.96, h - g), (33.1, h - g)], 64) for h, g in ((-4.5, 1.0), (-8, 1.0), (-12, 2.05))]); em(quadro((0, COROA, 0), (0, 1, 0), (1, 0, 0)), an); pronta(an, "aneis")
    pn = torno([(5, -30), (8.49, -30), (8.49, 30), (5, 30)]); em(Matrix.Translation((0, yp, 0)), pn); pronta(pn, "pino_pistao", 0.4)
    # Biela em I e virabrequim
    y2 = yp - BIELA; b = mais(cil(12.2, -8.5, 8.5, (0, yp)), cil(20, -8.5, 8.5, (0, y2)), solido([([(-7, -5), (7, -5), (7, 5), (-7, 5)], 0), ([(-7, -8), (7, -8), (7, 8), (-7, 8)], 1)], "z") if False else prisma([(-6.5, yp - 8), (6.5, yp - 8), (10.5, y2 + 15), (-10.5, y2 + 15)], -6.5, 6.5)); fundido(b, 0.7, 4, 7000)
    tira(b, cil(8.54, -20, 20, (0, yp)), cil(15.05, -20, 20, (0, y2)), *[prisma([(-3.8, yp - 15.5), (3.8, yp - 15.5), (6.6, y2 + 25), (-6.6, y2 + 25)], *sorted((k * 2.2, k * 12))) for k in (1, -1)]); leve(b, 3500); pronta(b, "biela", 0.0)
    w = mais(*[prisma(casco([(0, -D + MANIVELA, 17), (-9, -D - 8, 36), (9, -D - 8, 36)]), *sorted((k * 9.6, k * 26))) for k in (1, -1)]); fundido(w, 0.9, 4, 9000)
    mais(w, cil(15, -12, 12, (0, -D + MANIVELA)), cil(16, -52, -20, (0, -D)), cil(16, 20, 40, (0, -D)), cil(8.5, 39, 74, (0, -D))); leve(w, 4500); pronta(w, "virabrequim", 0.0)
    exportar(f"{SAIDA}/valv-motor.glb", RELATORIO.format("motor"), ["tampa, cabeçote, torres, cilindro, pistão, biela e virabrequim em forma simples", "biela de 95 mm (motor.biela, suposta)"])


QUAIS = [a for a in sys.argv[sys.argv.index("--") + 2:] if a != "depurar"]
for f in (comando, valvulas, avulsas, motor):
    if not QUAIS or f.__name__ in QUAIS:
        limpar(); f()
