"""P89 · Unidade do ABS da NS200 UG2 (JR131984, prancha 37): bloco, caixa eletrônica com a tampa e o conector, as quatro ligações, a guia das mangueiras
(JF131975) e o suporte (JF113852) com coxins, luvas e parafusos.

Uso: blender -b --python ref/blender/abs_unidade_ug2.py -- <saida.glb> <relatorio.json>
Fontes: ChapaMotoParts 00531606 e 00515363 (unidade) e 00531679 (suporte); prancha 37 da UG2; nota de treinamento da FI USD, p. 126 e 127 ("ABS hose routine SOP").
Como se mediu: 39 pontos marcados em seis fotos deram juntos a forma e a câmera de cada foto (erro médio de 1 a 3 pixels). Escala: a cabeça do parafuso banjo, de 14 mm
entre faces (chave da nota de treinamento); dá 85 mm de bloco, e o desenho da nota, medido do mesmo jeito, dá 88 mm. Erro possível de uns 6 %. Não é medida.
O suporte saiu de oito pontos em quatro fotos, com a escala da distância entre os dois furos que o prendem ao bloco; o resto caiu nos lugares previstos.
O reforço em gancho do suporte saiu do perfil que as fotos 1, 3 e 4 dão juntas no plano x = 9,5 mm; o relevo da tampa, de duas fotos de lados opostos (P89, segunda rodada).
A guia das mangueiras só aparece nos desenhos: a altura dela é suposta. O miolo (válvulas, bomba, motor) não aparece em foto nenhuma e não é desenhado.
Referencial (mm): o da moto, X para a frente, Y para a esquerda, Z para cima; origem no meio da unidade. As fotos medem por (l, w, h): l desde a ponta do conector,
w desde a face das ligações, h desde a junta com a caixa, positivo para o lado dos canais.
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403

firme = pronta
pronta = lambda ob, nome, bisel=0.0, angulo=50: firme(ob, nome, bisel, angulo, 2)          # dois segmentos por quina bastam nesse tamanho

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
X = lambda h: 1.2 - h
Y = lambda l: 31.5 - l
Z = lambda w: 19.4 - w
L, W, HB, HC, HF = 84.8, 54.8, 33.6, 37.5, 31.7                            # bloco: comprimento, largura, altura na borda, no ressalto e no fundo dos canais
PORTAS = [(9.7, 23.8), (27.8, 9.3), (58.2, 9.3), (74.8, 23.8)]            # (l, h); 1 vem da manete, 2 vai à pinça dianteira, 3 vai à traseira, 4 vem do pedal
ARRUELA, OLHAL, CABECA = 1.3, 7.9, 5.0                                     # alturas; a soma bate com a da foto
NZ = Z(0)


def furo(eixo, r, a, b, c, n=40):
    """Cilindro no eixo x, y ou z, entre a e b, com centro c dado na ordem (x, y), (y, z) ou (z, x)."""
    return cil(r, min(a, b), max(a, b), c, eixo, n)


def arredondado(x0, x1, y0, y1, r, n=10):
    p = []
    for cx, cy, a in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)):
        p += [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return p


def camada(l0, l1, w0, w1, r, h):
    """Contorno arredondado no plano da junta (y, z), na altura h."""
    return arredondado(Y(l1), Y(l0), Z(w1), Z(w0), r), X(h)


casca = lambda *c: solido(sorted(c, key=lambda q: q[1]), "x")

# ---------- bloco de alumínio ----------
perfil = [(0, 0), (HB, 0), (HB, 7.0), (HF, 8.6), (HF, 18.3), (HC, 21.9), (HC, 39.6), (HF, 39.6), (HF, 48.0), (HB, 49.6), (HB, W), (0, W)]
bloco = prisma([(Z(w), X(h)) for h, w in perfil], Y(L), Y(0), "y")
ESQ, DIR = Y(0), Y(L)
c = lambda w, h: (Z(w), X(h))                                             # centro nas pontas: (z, x)
for ponta, s, w, h in ((DIR, 1, 30.1, 27.1), (ESQ, -1, 32.1, 27.6)):        # tampa redonda em escareado, uma em cada ponta
    menos(bloco, solido([(circ(7.0, c(w, h), 48), ponta - s * .5), (circ(7.0, c(w, h), 48), ponta), (circ(5.3, c(w, h), 48), ponta + s * 1.5), (circ(5.3, c(w, h), 48), ponta + s * 4)][::s], "y"))
tampoes = []
for ponta, s, w, h in ((DIR, 1, 30.1, 27.1), (ESQ, -1, 32.1, 27.6)):
    t = furo("y", 5.25, ponta + s * 1.7, ponta + s * 3.9, c(w, h)); menos(t, furo("y", 3.6, ponta + s * 1, ponta + s * 2.3, c(w, h))); tampoes.append(t)
for ponta, s, lugares in ((DIR, 1, ((16.4, 7.6), (15.9, 25.1))), (ESQ, -1, ((16.0, 7.0), (16.1, 25.4)))):        # bolinhas cravadas
    for w, h in lugares:
        menos(bloco, furo("y", 2.9, ponta - s, ponta + s * .5, c(w, h), 32), furo("y", 1.9, ponta - s, ponta + s * 1.9, c(w, h), 32))
        tampoes.append(furo("y", 1.85, ponta + s * .9, ponta + s * 1.85, c(w, h), 32))
menos(bloco, furo("y", 7.2, DIR - 1, DIR + .35, c(25.3, 14.5)), cone(3.3, DIR - .6, 2.4, DIR + 1.6, c(25.3, 14.5), "y", 40), furo("y", 2.55, DIR + 1, DIR + 13, c(25.3, 14.5)))      # M6 que segura a unidade
FUNDO = Z(W); b = lambda l, h: (X(h), Y(l))
for l in (19.1, 64.6):                                                    # as duas tampas grandes, na face de baixo
    menos(bloco, furo("z", 9.3, FUNDO - 1, FUNDO + .7, b(l, 22.6), 64), furo("z", 8.0, FUNDO, FUNDO + 1.5, b(l, 22.6), 64), furo("z", 7.0, FUNDO, FUNDO + 4.4, b(l, 22.6), 64))
    t = furo("z", 6.95, FUNDO + .5, FUNDO + 4.3, b(l, 22.6), 64); menos(t, cone(6.3, FUNDO - .1, 5.9, FUNDO + 3.2, b(l, 22.6), n=64))          # copo: borda fina, canal em volta e fundo saliente
    mais(t, solido([(circ(4.5, b(l, 22.6), 64), FUNDO + 1.5), (circ(5.0, b(l, 22.6), 64), FUNDO + 1.9), (circ(5.0, b(l, 22.6), 64), FUNDO + 3.6)], "z")); tampoes.append(t)
for l, h in ((14.8, 8.5), (5.7, 26.1), (69.9, 7.9), (79.0, 25.7)):
    menos(bloco, furo("z", 3.1, FUNDO - 1, FUNDO + 15, b(l, h)))
menos(bloco, furo("z", 4.6, FUNDO - 1, FUNDO + .35, b(5.3, 14.3)), cone(3.2, FUNDO - .5, 2.5, FUNDO + 1.4, b(5.3, 14.3)), furo("z", 2.55, FUNDO + 1, FUNDO + 13, b(5.3, 14.3)))      # o outro M6
g = lambda l, w: (Y(l), Z(w)); CANAL = X(HF)
menos(bloco, solido([(circ(.4, g(23.1, 12.9), 40), CANAL + 8), (circ(3.1, g(23.1, 12.9), 40), CANAL + 5.5), (circ(3.1, g(23.1, 12.9), 40), CANAL + .8), (circ(3.9, g(23.1, 12.9), 40), CANAL - 1)][::-1], "x"))
menos(bloco, furo("x", 1.9, CANAL - 1, CANAL + 6, g(53.7, 44.6)))
for l, h in PORTAS:
    menos(bloco, furo("z", 8.4, NZ - .3, NZ + 1, b(l, h)), furo("z", 5.05, NZ - 16, NZ + 1, b(l, h)))
pronta(bloco, "bloco", .25)
t = tampoes[0]
for o in tampoes[1:]:
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); t.select_set(True); bpy.context.view_layer.objects.active = t; bpy.ops.object.join()
pronta(t, "tampoes", .15)

# ---------- caixa eletrônica (preta) e tampa ----------
caixa_e = casca(camada(.6, L - .4, .6, W - .8, 6, 0), camada(.6, L - .4, .6, W - .8, 6, -4.2))
mais(caixa_e, casca(camada(2.5, L - 2.2, 2.6, W - 2.8, 6, -3.5), camada(2.0, L - 1.6, 2.0, W - 2.2, 6, -12)))
mais(caixa_e, casca(camada(-21.3, L - 1.6, 1.6, W - 1.6, 7, -9.0), camada(-21.6, L - 1.2, 1.2, W - 1.2, 7.4, -17.5)))          # por cima do bloco e em balanço sobre o conector
mais(caixa_e, casca(camada(-22.2, L - .4, .4, W - .4, 8, -16.6), camada(-22.7, L + .2, -.2, W + .2, 8.4, -17.8), camada(-22.7, L + .2, -.2, W + .2, 8.4, -20.6)))      # aba larga
for l in (19.9, 41.5, 62.6):                                               # nervuras em pé, dos dois lados compridos
    for w0, w1 in ((.9, 6), (W - 6, W - 1.1)):
        mais(caixa_e, caixa(X(-4.0), X(-16.9), Y(l + 2), Y(l - 2), Z(w1), Z(w0)))
mais(caixa_e, caixa(X(-6.3), X(-7.3), Y(41), Y(20), Z(W - 1.3), Z(W - 6)))     # moldura da etiqueta, entre duas nervuras
CON = dict(l0=-21.3, l1=-3.3, w0=6.8, w1=47.8)                              # conector: boca comprida ao longo da largura do bloco, aberta para trás
boca = lambda f, h, r=6.6: camada(CON["l0"] + f, CON["l1"] - f, CON["w0"] + f, CON["w1"] - f, r - f, h)
mais(caixa_e, casca(boca(-.3, -10.0, 6.9), boca(0, -6), boca(0, 4.0)), casca(boca(-.9, -10, 7.5), boca(-.9, -8.2, 7.5)))
menos(caixa_e, casca(boca(1.6, -7.5), boca(1.5, 5)))
lm, wm = (CON["l0"] + CON["l1"]) / 2, (CON["w0"] + CON["w1"]) / 2
mais(caixa_e, caixa(X(1.6), X(-1.6), Y(CON["l0"] + .4), Y(CON["l0"] - 1.5), Z(wm + 2.6), Z(wm - 2.6)))          # dente da trava, na parede de fora
for w0, w1 in ((CON["w0"] - 1.2, CON["w0"] + .4), (CON["w1"] - .4, CON["w1"] + 1.2)):        # uma nervura em cada ponta
    mais(caixa_e, caixa(X(3.9), X(-9.6), Y(lm + .9), Y(lm - .9), Z(w1), Z(w0)))
mais(caixa_e, caixa(X(2.6), X(-7.8), Y(CON["l1"] - 1.4), Y(CON["l1"] - 2.6), Z(wm + 6.5), Z(wm - 6.5)), *[caixa(X(.6), X(-7.8), Y(CON["l1"] - 1.4), Y(CON["l1"] - 3.2), Z(wm + s * 13 + .6), Z(wm + s * 13 - .6)) for s in (1, -1)])        # guias de encaixe
pronta(caixa_e, "caixa", .3)
pinos = None
for i in range(8):
    for l in (lm - 2.4, lm + 2.4):
        w = wm + (i - 3.5) * 3.4; p = caixa(X(-.6), X(-7.4), Y(l + .35), Y(l - .35), Z(w + .75), Z(w - .75)); pinos = mais(pinos, p) if pinos else p
pronta(pinos, "pinos", .12)
T0, T1 = -20.75, -35.9                                                      # a tampa vai da aba ao topo
tampa = casca(camada(-22.3, L - .2, .2, W - .2, 7.8, T0), camada(-22.1, L - .4, .4, W - .4, 7.6, T0 - 1.2), camada(-21.0, L - 1.5, 1.5, W - 1.5, 6.6, T0 - 1.5), camada(-20.6, L - 1.9, 1.9, W - 1.9, 6.3, -30.3), camada(-14.6, L - 7.9, 8.0, W - 8.0, 2.2, T1))
yz = lambda l, w: (Y(l), Z(w))
# Relevo do topo: quatro painéis e uma faixa central, separados por canais rasos (retroprojetado de duas fotos, de lados opostos; o desenho é igual girado de meia volta)
canto = [(1.4, 16.5), (-12.6, 6.6), (-16.5, 10.6), (-6.8, 22.2), (1.4, 22.2)]; reto = [(1.3, 16.5), (1.3, 22.2), (60.1, 22.2), (60.1, 16.5)]; passa = [(27.3, 4), (27.3, 16.6), (33.7, 16.6), (33.7, 4)]
for q in (canto, [(61.4 - l, w) for l, w in canto], reto, passa):
    for volta in (q, [(l, 52.6 - w) for l, w in q]):
        pts = [yz(*x) for x in volta]; area = sum(a[0] * b_[1] - b_[0] * a[1] for a, b_ in zip(pts, pts[1:] + pts[:1])); menos(tampa, prisma(pts if area > 0 else pts[::-1], X(T1) - .4, X(T1) + 1, "x"))
menos(tampa, cone(.5, X(T1) - .7, 1.7, X(T1) + .01, yz(30.7, 26.6), "x", 32))
vao_da_aba = lambda h=-12: casca(camada(-22.95, L + .45, -.45, W + .45, 8.6, h), camada(-22.95, L + .45, -.45, W + .45, 8.6, -20.95))      # a aba larga da caixa, com folga
for w in (23.8, 26.4, 29.0):                                                # três dentes no meio de cada lado curto: descem do chanfro até a aba
    for fora, s in ((-22.3, 1), (L - .2, -1)):
        q = [(T0 + 2.2, -.9), (T0 - .9, -.9), (T0 - 1.6, 0), (-30.6, .3), (-35.0, 5.3), (-34.2, 7.2), (-30.0, 3.2), (T0 - .3, 3.0), (T0 - .3, .2), (T0 + 2.2, .2)]
        pts = [(X(h), Y(fora + s * d)) for h, d in q]; dente = prisma(pts, Z(w + .7), Z(w - .7))
        menos(dente, vao_da_aba()); mais(tampa, dente)          # o dente contorna a aba larga, sem entrar nela
for l in (-4.4, 68.3):                                                      # presilhas: alça estreita que desce da tampa e abraça o dente da caixa
    for s, w in ((-1, .2), (1, W - .2)):
        zz = lambda a, b_: sorted((Z(w + s * a), Z(w + s * b_)))
        al = caixa(X(-14.4), X(-21.6), Y(l + 2.0), Y(l - 2.0), *zz(-.6, .9)); menos(al, caixa(X(-15.2), X(-17.2), Y(l + 1.1), Y(l - 1.1), *zz(-3, 3)))
        menos(al, vao_da_aba(-16.4)); menos(al, copia(caixa_e)); mais(tampa, al)
pronta(tampa, "tampa", .3)

# ---------- as quatro ligações ----------
E0 = NZ - .3                                                                # assento rebaixado
def juntar(obs, nome, bisel=0.0):
    t = obs[0]
    if len(obs) > 1:
        bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = t; bpy.ops.object.join()
    return pronta(t, nome, bisel)


anelz = lambda re, ri, a, b_, p: menos(cil(re, a, b_, p, n=40), cil(ri, a - 1, b_ + 1, p, n=40))
for i, (l, h) in enumerate(PORTAS, 1):
    p, z = b(l, h), E0
    pronta(anelz(8.0, 5.1, z, z + ARRUELA, p), f"arruela_{i}a", .2); z += ARRUELA
    f = z + .03; perfil_o = [(8.33, E0 + .35), (8.38, f), (8.62, z + 1.6), (8.6, z + 4.2), (8.2, z + 6.3), (7.5, z + OLHAL - .25), (7.2, z + OLHAL - .03), (5.25, z + OLHAL - .03), (5.25, f), (8.1, f), (8.1, E0 + .35)]
    k_ = len(perfil_o); ol = malha([(x_, y_, h_) for r, h_ in perfil_o for x_, y_ in circ(r, p, 40)], [[a * 40 + n_, a * 40 + (n_ + 1) % 40, (a + 1) % k_ * 40 + (n_ + 1) % 40, (a + 1) % k_ * 40 + n_] for a in range(k_) for n_ in range(40)])          # borracha abaulada, que afina para a cabeça e esconde a arruela de baixo, como nas fotos
    pronta(ol, f"olhal_{i}", .15)          # a capa de borracha desce e esconde a arruela de baixo, como nas fotos
    z += OLHAL
    pronta(anelz(7.55, 5.1, z, z + ARRUELA, p), f"arruela_{i}b", .3); z += ARRUELA
    giro = [25, 8, 40, 0][i - 1]; hexa = [(p[0] + 14 / math.sqrt(3) * math.cos(math.radians(giro + 60 * k)), p[1] + 14 / math.sqrt(3) * math.sin(math.radians(giro + 60 * k))) for k in range(6)]
    cab = mais(comum(prisma(hexa, z + .5, z + CABECA), solido([(circ(7.2, p, 48), z), (circ(9, p, 48), z + 1.5), (circ(9, p, 48), z + CABECA - 1.2), (circ(6.9, p, 48), z + CABECA)])), cil(6.8, z, z + 1, p, n=48))
    mais(cab, cil(4.95, NZ - 13, z + .5, p, n=40)); menos(cab, cil(2.6, NZ - 14, NZ + 6.5, p, n=32), furo("x", 1.5, p[0] - 7, p[0] + 7, (p[1], E0 + ARRUELA + OLHAL / 2), 24))      # oco, com o furo de lado por onde o fluido passa
    pronta(cab, f"banjo_{i}", .2)

# ---------- guia das mangueiras (só nos desenhos da prancha 37 e da nota de treinamento) ----------
G0, G1 = NZ + .3, NZ + 4.2
P = lambda *q: [(X(h), Y(l)) for l, h in q]
guia = prisma(P((1, 15), (16.5, -.6), (78, -.6), (80, 1.4), (80, 12), (84.6, 16), (84.6, 35.4), (70, 35.4), (70, 33), (22, 33), (20, 35.4), (.2, 35.4), (.2, 16)), G0, G1)
for l, h in PORTAS:
    mais(guia, cil(10.6, G0, G1 + 1.2, b(l, h), n=40))
for bolso in (((22.5, 20.2), (28.5, 19.8), (41, 30.6), (26.5, 30.6)), ((40, 9.2), (46.2, 9.2), (51.5, 18), (47.5, 22.5)), ((36, 1.2), (51, 1.2), (47.5, 5), (39, 5)), ((66, 1.2), (77.5, 1.2), (77.5, 7.2), (69.8, 7.2)), ((49, 25.5), (54, 21.5), (62, 21.5), (62, 30.6), (53, 30.6))):
    menos(guia, prisma(P(*bolso)[::-1], G0 - 1, G1 + 2))
for l0, l1 in ((.3, 20), (70.2, 84.5)):                                      # saia que desce na borda de trás do bloco
    mais(guia, caixa(X(35.4), X(33.95), Y(l1), Y(l0), NZ - 5.5, G1))
orelha = menos(mais(caixa(X(-.2), X(-7.5), Y(20.5), Y(9.5), G0 + 1.0, G0 + 3.2), cil(5.5, G0 + 1.0, G0 + 3.2, (X(-7.5), Y(15))), caixa(X(-9), X(-16.2), Y(20.5), Y(18), G0 + 1.0, G0 + 3.2), caixa(X(-9), X(-16.2), Y(12), Y(9.5), G0 + 1.0, G0 + 3.2), caixa(X(-14.5), X(-19), Y(26), Y(5), G0 + 1.0, G0 + 3.2)), cil(3.1, G0 - 1, G1, (X(-7.5), Y(15))))
mais(guia, orelha)
for l, h in PORTAS:
    menos(guia, cil(8.8, G0 - 1, G1 + 3, b(l, h), n=40))
ZT = E0 + ARRUELA + OLHAL / 2                                               # meio dos olhais: de onde os tubos saem. Os caminhos são os mesmos de lab/src/pecas/abs-unidade.ts
for q in ([(-22.6, 21.8, ZT), (-34, 10, ZT), (-44, -4, 27)], [(-8.1, 3.7, ZT), (-26, -12, ZT), (-44, -29, 22.5)], [(-8.1, -26.7, ZT), (-5, -46, ZT), (-12, -66, ZT)], [(-22.6, -43.3, ZT), (-28.5, -60, ZT - .5), (-43, -76, 21)]):
    for a, b_ in zip(q, q[1:]):
        menos(guia, ligar(a, b_, 5.1)); menos(guia, esfera(5.1, b_)) if b_ is not q[-1] else None
pronta(guia, "guia", .25)

# ---------- suporte de chapa, coxins, luvas e parafusos ----------
CH, TOPO = 2.5, -39.4                                                       # espessura (suposta) e altura da chapa de cima
INC = math.radians(36)                                                     # a aba da frente sobe 36 graus em relação à chapa
NA_ABA = lambda s, y, e=0: (47.0 + s * math.cos(INC) - e * math.sin(INC), y, TOPO + s * math.sin(INC) + e * math.cos(INC))
M6A, M6B = (X(14.3), Y(5.3)), (X(14.5), Z(25.3))                            # o de baixo (x, y) e o da ponta (x, z)
n_aba = lambda x: (x - 47.0) / math.cos(INC)
N1, N2, N3 = (n_aba(17.2), 65.4), (n_aba(79.4), 29.4), (n_aba(80.5), -27.7)
def no_plano(c_, e0, e1):
    """Prisma de contorno (s, y) no plano inclinado, entre as alturas e0 e e1."""
    n = len(c_); return malha([NA_ABA(a_, y_, e) for e in (e0, e1) for a_, y_ in c_], [list(range(n)), list(range(n, 2 * n))] + [[k, (k + 1) % n, n + (k + 1) % n, n + k] for k in range(n)])


def degrau(t):
    t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)


def altura(x, y):
    """Face de cima da estampa: a chapa, a aba inclinada e, do lado esquerdo, o degrau que desce da chapa até o braço da terceira porca. Dobras com raio, como na foto."""
    d = (47.0 - x) * math.tan(INC); k = 2.2; sobe = k * math.log1p(math.exp(d / k)) if d < 60 else d
    return TOPO - d + sobe * degrau((42.8 + 9 * degrau((9.5 - x) / 2.5) - y) / 6.0)          # para trás do braço a chapa segue plana até a beira


PASSO = 1.0; xs = [-28 + PASSO * i for i in range(int(122 / PASSO) + 1)]; ys = [-50 + PASSO * i for i in range(int(130 / PASSO) + 1)]; nx, ny = len(xs), len(ys)
def normal(x, y, e=.25):
    return Vector((-(altura(x + e, y) - altura(x - e, y)) / (2 * e), -(altura(x, y + e) - altura(x, y - e)) / (2 * e), 1)).normalized()


cima = [Vector((x, y, altura(x, y))) for x in xs for y in ys]; baixo = [v - normal(v.x, v.y) * CH for v in cima]; q_ = nx * ny; i_ = lambda i, j: i * ny + j
faces = []
for i in range(nx - 1):
    for j in range(ny - 1):
        a_, b_, c_, d_ = i_(i, j), i_(i + 1, j), i_(i + 1, j + 1), i_(i, j + 1)
        faces += [[a_, b_, c_], [a_, c_, d_], [q_ + c_, q_ + b_, q_ + a_], [q_ + d_, q_ + c_, q_ + a_]]
beira = [i_(i, 0) for i in range(nx)] + [i_(nx - 1, j) for j in range(1, ny)] + [i_(i, ny - 1) for i in range(nx - 2, -1, -1)] + [i_(0, j) for j in range(ny - 2, 0, -1)]
faces += [[a_, q_ + a_, q_ + b_, b_] for a_, b_ in zip(beira, beira[1:] + beira[:1])]
estampa = malha([tuple(v) for v in cima + baixo], faces)
fundido(estampa, .5, 14, 60000)                                            # alisa antes de recortar o contorno: a dobra ganha raio e a beira não afina
ym, R_ = (N2[1] + N3[1]) / 2, 110                                          # borda da frente, côncava entre as duas porcas
cava = lambda: no_plano([(N3[0] + 8.5 + R_ - 2.6 + R_ * math.cos(2 * math.pi * k / 200), ym + R_ * math.sin(2 * math.pi * k / 200)) for k in range(200)], -60, 60)
reta = lambda c_: prisma([(47 + a_ * math.cos(INC), y_) for a_, y_ in casco(c_, 48)], -80, 40)          # raios medidos no plano da aba
plano_ = prisma(casco([(-16.5, 29.5, 6.5), (-12.6, -34.9, 10.4), (47, 39.4, .1), (47, -45.5, .1), (9, 35.4, .1)], 40), -81, 41)
mais(plano_, reta([(*N2, 8.5), (*N3, 8.5), (-1, -45.4, .1), (-1, 39.3, .1)]), reta([(*N1, 9), (*N2, 8.5), (-1, 34, .1), (-45.6, 34.5, .6)]))
chapa = comum(estampa, plano_)
YT = DIR - 4.4; RD = 4.6                                                   # plano da orelha da ponta; raio de dentro da dobra do braço
arco = lambda r_, a0, a1, n=12: [(YT + RD + r_ * math.cos(math.radians(a0 + (a1 - a0) * k / n)), TOPO + RD + r_ * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]
braco = prisma([(-42.0, TOPO), (-42.0, TOPO - CH)] + arco(RD + CH, 270, 180) + [(YT - CH, -30), (YT, -30)] + arco(RD, 180, 270), -9, 12.3, "x")          # sai da chapa e vira para cima
ORELHA = [(12.3, -33), (12.1, -24), (11.2, -19.5), (8.9, -14.9), (3.9, -9.8)] + [(M6B[0] + 10.3 * math.cos(math.radians(g_)), M6B[1] + 10.3 * math.sin(math.radians(g_))) for g_ in range(40, 241, 8)] + [(-14.6, -19.6), (-11.4, -23.2), (-9.5, -27.5), (-9, -33)]          # contorno da foto 2
orelha_s = prisma([(z, x) for x, z in ORELHA], YT - CH, YT, "y")
# reforço em pé por baixo da chapa, da parede até passar da orelha, onde sobe em gancho: o perfil (y, z) coincide nas fotos 1, 3 e 4
GANCHO = [(33, TOPO - 1), (33, TOPO - 10), (-50, TOPO - 9.6), (-56, TOPO - 8.4), (-61, TOPO - 6.0), (-65, TOPO - 2.2), (-67.2, TOPO + 3.4), (-67.6, TOPO + 9), (-67.4, TOPO + 17.4), (-66.6, TOPO + 18.2), (-59.6, TOPO + 18.4), (-59.6, TOPO + 4), (-58.0, TOPO - 1)]
gancho = prisma(GANCHO, 8, 10.5, "x")
filete = [prisma([(-6, -43), (-6, -50), (-9.3, -50)][::1] + [(-9.2 - 6 * (1 - math.cos(math.radians(a_))), -50.4 + 6 * math.sin(math.radians(a_))) for a_ in (20, 45, 70, 90)] + [(-15.2, -42)], TOPO - CH, TOPO)]
partes = [braco, orelha_s, gancho, *filete]
for s, y in (N1, N2, N3):                                                  # porcas soldadas, de dois lados retos
    partes += [ligar(NA_ABA(s, y, -CH - 3.2), NA_ABA(s, y, -.5), 6.6, 40), no_plano([(s + a_, y + b_) for a_, b_ in arredondado(-6.1, 6.1, -8.3, 8.3, 4.6)], -.5, 1.8)]
bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in (*partes, chapa)]; bpy.context.view_layer.objects.active = chapa; bpy.ops.object.join()
fundido(chapa, .36, 14, 22000)                                                # estampada: as dobras saem com raio
menos(chapa, prisma([(24 + .1 + u, -11.1 + v) for u, v in arredondado(-7.2, 7.2, -8.8, 8.8, 6.6)], TOPO - 9, TOPO + 4))          # furo oblongo
menos(chapa, cil(6.3, TOPO - 9, TOPO + 4, M6A), furo("y", 6.3, YT - 9, YT + 9, (M6B[1], M6B[0])))
for s, y in (N1, N2, N3):
    menos(chapa, ligar(NA_ABA(s, y, -CH - 9), NA_ABA(s, y, 9), 2.75, 32))
menos(chapa, cava())
pronta(chapa, "suporte")
pronta(comum(prisma([(-23.4, -16.4), (-23.4, -46), (5.6, -46), (5.6, -41.2), (3.7, -14.7)], TOPO + .05, TOPO + 1.6), prisma(casco([(-16.5, 29.5, 6), (-12.6, -34.9, 9.9), (30, 0, 1), (30, -44.8, .1)], 40), TOPO - 1, TOPO + 3)), "almofada", .15)          # lâmina fina colada na chapa; espessura suposta


def coxim(eixo, f0, s, c_):
    """Borracha com gola dos dois lados da chapa; f0: face da chapa que olha para o bloco; s: sentido em que fica o bloco."""
    k = [(9.6, f0 + s * .08), (9.6, f0 + s * 3.0), (8.8, f0 + s * 3.7)]; q = [(9.6, f0 - s * (CH + 3.0)), (9.6, f0 - s * (CH + .08))]
    o = solido([(circ(r, c_, 40), h) for r, h in k][::s], eixo); mais(o, solido([(circ(r, c_, 40), h) for r, h in q][::s], eixo), cil(6.2, *sorted((f0 - s * (CH + .5), f0 + s * .5)), c_, eixo, 40))
    return menos(o, cil(4.55, f0 - 12, f0 + 12, c_, eixo, 48))


def luva(eixo, f0, face, s, c_):
    o = (cil(4.45, *sorted((f0 - s * (CH + 4.3), face - s * .02)), c_, eixo, 48))
    return menos(o, cil(3.15, f0 - 15, f0 + 15, c_, eixo, 40))


def parafuso(a, d, compr, r=3.0):
    """M6 com flange: a = encosto da cabeça, d = para onde a ponta vai."""
    d = Vector(d).normalized(); a = Vector(a); o = solido([(circ(6.4, n=48), -1.4), (circ(6.4, n=48), -.5), (circ(6.1, n=48), 0)])
    mais(o, prisma([(8 / math.sqrt(3) * math.cos(math.pi * k / 3), 8 / math.sqrt(3) * math.sin(math.pi * k / 3)) for k in range(6)], -6, -1)); mais(o, cone(r, -.5, r, compr - .8, n=36), cone(r, compr - .9, r - .7, compr, n=36))
    o.data.transform(Matrix.Translation(a) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()); return o


cz, cy = (M6A[0], M6A[1]), (M6B[1], M6B[0])
juntar([coxim("z", TOPO, 1, cz), coxim("y", YT, 1, cy)], "coxins", .25)
pronta(luva("z", TOPO, FUNDO + .35, 1, cz), "luva_1", .2); pronta(luva("y", YT, DIR + .35, 1, cy), "luva_2", .2)
pronta(parafuso((cz[0], cz[1], TOPO - CH - 4.35), (0, 0, 1), 18, 2.45), "parafuso_unidade_1", .15); pronta(parafuso((M6B[0], YT - CH - 4.35, M6B[1]), (0, 1, 0), 18, 2.45), "parafuso_unidade_2", .15)
n_ = Vector(NA_ABA(0, 0, 1)) - Vector(NA_ABA(0, 0, 0))
juntar([parafuso(Vector(NA_ABA(s, y, -CH - (4.45 if k == 0 else 3.25))), n_, 11, 2.5) for k, (s, y) in enumerate((N1, N2, N3))], "parafusos_suporte", .15)
a = [Vector(NA_ABA(N1[0], N1[1], -CH - q)) for q in (4.42, 3.25)]
pronta(menos(ligar(a[0], a[1], 7.5, 48), ligar(a[0] - n_ * 3, a[1] + n_ * 3, 3.2, 40)), "arruela_lisa", .15)

exportar(SAIDA, REL, [
    "escala: cabeça do parafuso banjo com 14 mm entre faces (nota de treinamento, freio dianteiro); erro possível de uns 6 %",
    "guia das mangueiras: só nos desenhos; altura, espessura e bolsos supostos", "espessura da chapa do suporte (2,5 mm) e da almofada (1,6 mm), e comprimento dos parafusos", "profundidade dos furos e dos tampões",
    "olhais e canais da guia: altura lida nas pontas cortadas das fotos", "miolo não desenhado"])
