"""P92 · Tampas laterais (carenagem sob o banco) da NS200 UG2: esquerda 52JL1940 (prancha 54, item 9) e direita 52JL2019 (item 10).

Uso: blender -b --python ref/blender/tampas_laterais_ug2.py -- <e|d> <saida.glb> <relatorio.json> [depurar] [so]   (depurar: grava a folha e procura cruzamentos; so: só a casca)
Fontes: ChapaMotoParts, cinco fotos de cada lado. Vinte e quatro pontos marcados nas cinco fotos da esquerda deram, juntos, a câmera de cada foto e o lugar
dos pontos (erro típico de 1 pixel). As linhas da peça (vincos, bordas, contorno da tela) foram achadas no espaço cruzando pares de fotos: são curvas em 3D, não
contorno de foto. A direita é o espelho da esquerda; as fotos 2 e 3 dela ajudaram a acertar curvas, então a silhueta delas não é conferência independente.
Escala: a tela, da ponta de trás à da frente, tem o comprimento lido nas fotos da moto inteira (casca_ug2_detalhe.py, `corpo`): 251,6 mm. Não é medida.
Referencial da peça (mm, lado esquerdo): origem no furo da orelha de cima; x para a frente, y para fora da moto, z para cima; no fim, giro para os eixos da moto.
Como nasce a casca: as curvas ficam fixas, a pele entre elas é a mais lisa possível (mínima flexão), e os vincos são as próprias curvas.
"""
import pathlib
import sys

import numpy as np
from mathutils import geometry
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403

LADO, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
PASSO, ESP = 4.2, 2.5                                              # malha da casca e espessura (suposta; de 2 a 3 mm)
R_ = lambda *v: np.array(v, float)

# ---------- curvas no espaço, lidas em pares de fotos ----------
MU = R_((-6, 55, -101), (-26.6, 59.5, -77.8), (-49.7, 63.6, -55.8), (-74.3, 66.9, -36.4), (-100.6, 68.3, -18.9), (-126.9, 68.3, -1.5), (-154.1, 67.4, 16.2), (-181.5, 67.3, 33.2), (-210.5, 67.2, 47))   # borda de cima da tela
ML = R_((-95.2, 63.9, -80.5), (-109.9, 65.5, -63.6), (-125.3, 66.5, -48.2), (-139.5, 67.1, -33), (-153.6, 67.8, -17), (-168.7, 67.4, -2.1), (-183.9, 66.6, 12.7), (-198.3, 66.3, 28.3), (-210.5, 67.2, 47))      # borda de baixo, do dente à ponta
CD = R_((-6, 55, -101), (-32, 54, -102.4), (-58.5, 57, -101.5), (-85, 59.5, -100), (-111.5, 58.5, -99))                        # borda da frente
CR = R_((78, 26.5, -128), (57.8, 35.4, -110.8), (39.6, 41.7, -91.8), (3.9, 52.1, -57), (-33.3, 58.3, -25.7), (-74.6, 61.3, -1.1), (-120, 62, 23.6), (-166.5, 60.3, 46.4), (-210.9, 56.5, 67.5), (-262.5, 50, 87))              # lombo
VA = R_((78, 26.5, -128), (67, 30, -114.6), (56, 32, -101.5), (34, 33, -76), (12, 32, -51), (-10, 30.5, -26))                  # vale entre o lombo e a chapa da frente
FA = R_((93, 27.7, -36.3), (127, 28.9, -65), (163, 25.6, -95.3), (202.9, 19.4, -130.4))                                # vinco da chapa, do canto do recorte à quina de baixo
# borda da face comprida: na metade de trás é o pé do lombo; na frente vira o friso fino que passa por fora da chapa e a contorna
KF = R_((-259, 41.5, 90), (-211.2, 32.3, 69.5), (-165.2, 30.8, 50.2), (-120.5, 28.6, 29.6), (-74, 27.6, 8.5), (-29.5, 27.2, -16.4), (-9.7, 27.1, -21.9), (19.3, 25.1, -25.3), (55.4, 24.3, -28.2), (91.7, 24.3, -32), (119.8, 2.2, -9.4))
K1 = R_((-10, 30.5, -26), (19, 28.5, -29.3), (55, 27.7, -32.2), (93, 27.7, -36.3), (115.6, 8.6, -15.6))                               # borda da chapa da frente
KP = R_((-19.5, 27.3, -22.3), (-2, 26.4, -25), (19.1, 25, -27.7), (55.2, 24.2, -30.6), (92.6, 24.2, -34.6), (117.5, 5.8, -12.7))       # pé do degrau da chapa, do canto da cava à quina da frente
VT = R_((-19.5, 27.3, -22.3), (9.6, 28.9, -53), (31.9, 29.2, -77.8), (54.6, 28.8, -102.8), (67, 28.3, -114.6))                           # fundo da cava em folha, entre o lombo e a chapa; fecha em ponta antes da borda
VB = R_((-27, 30.8, -22), (8.5, 33.5, -54), (31.1, 34, -78.5), (54.2, 33.2, -103.2), (67, 30, -114.6))                                       # onde a parede do lombo entra na cava
K2 = R_((-255.5, 39.5, 98.4), (-213.5, 33, 83.2), (-170, 30, 67.4), (-126, 25.7, 48.4), (-82.5, 21.4, 26.4), (-40, 17.6, 3.2), (-25, 15.8, -4), (-14, 14.3, -5), (13, 13.5, -5), (25, 14.3, -11), (50, 15, -15), (80, 15.6, -20), (109, -4.6, -2.6))
FE = R_((115.6, 8.6, -15.6), (155, 15.8, -67), (202.9, 19.4, -130.4))                                                                   # fim da faceta da frente
FC = R_((119.8, 2.2, -9.4), (162.6, 8.8, -66.6), (209.6, 12.3, -132.4))                                                             # fim do chanfro, começo da parede
FP = R_((115.2, -12.2, -6), (161.6, -3.6, -68.6), (211.4, 5, -135.2))                                                                     # pé da parede; dali sai o lábio, quase paralelo à peça
FL = R_((120.4, -11.3, .6), (144, -6.5, -31), (169, -1.6, -64.4), (193.7, 2, -98), (218.5, 6, -131))                               # lábio da frente
GH = R_((-210.5, 67.2, 47), (-235, 58.5, 68), (-262.5, 50, 87))
# barriga: de cada ponto M da face ao ponto da aba de baixo; a face desce em curva até a quina e dali cai a parede (o número regula a altura dela: x 0,45 do total)
BAR = [((211.4, 5, -135.2), (214, 4.2, -139), 1.0), ((209.6, 12.3, -132.4), (211.2, 5.8, -140.1), 1.0), ((202.9, 19.4, -130.4), (205, 6.6, -140.4), 1.2), ((180, 20.5, -127), (180, 8, -140.5), 1.6), ((140, 25.5, -127), (140, 9, -141.2), 1.48), ((78, 26.5, -128), (78, 8.5, -141.5), 1.95), ((36, 41, -115), (36, 9, -141.8), 1.285),
       ((-6, 55, -101), (-6, 10, -142.2), 1.0), ((-32, 54, -102.4), (-32, 11, -142.4), 1.05), ((-58.5, 57, -101.5), (-58, 12.5, -142.3), 1.0), ((-85, 59.5, -100), (-88, 14.5, -141.6), 1.0), ((-111.5, 58.5, -99), (-127.5, 18, -138), 1.0),
       ((-104, 61, -90), (-143, 21.5, -125), 1.0), ((-95.2, 63.9, -80.5), (-154, 21, -109), 1.0), ((-125.3, 66.5, -48.2), (-172.7, 21.6, -80), 1.0), ((-153.6, 67.8, -17), (-190.6, 24.5, -53), 1.0), ((-183.9, 66.6, 12.7), (-209.7, 28.3, -24), 1.0),
       ((-210.5, 67.2, 47), (-231.8, 34, 9), 1.0), ((-235, 58.5, 68), (-252.6, 45, 49.3), 1.0), ((-262.5, 50, 87), (-262.6, 50, 82), 1.0)]
FUROS_TELA = ((-.5, -99.9), (-97.2, -5.9), (-114.4, -77.5), (-164.2, -22.9), (-220.5, 54))                                     # cinco parafusos da moldura (x, z)
N1, N2, ORELHA = R_(*((161.5, 2, -114) if LADO == "e" else (165, -14.8, -116))), R_(-209.5, 31, 13.4), R_(-149, 18.5, -133)                      # pontas dos dois pinos de encaixe; na direita, a torre do da frente é uns 17 mm mais alta (fotos d4 e d5)
REDE = R_((.584, .1700, .675), (.490, .1700, .631), (.494, .1711, .649), (.334, .1590, .7035)) * 1000                          # a tela no referencial da moto (`corpo`)

unit = lambda v: v / (np.linalg.norm(v) + 1e-12)
xz = lambda p: np.asarray(p, float)[..., [0, 2]]


def curva(P, passo=PASSO, quinas=(), n=None):
    """Curva lisa pelos pontos (Hermite, tangentes por comprimento), reamostrada em passos iguais entre quinas; `quinas`: índices de canto vivo."""
    P = np.asarray(P, float); c = [0, *quinas, len(P) - 1]; out = []
    for a, b in zip(c, c[1:]):
        Q = P[a:b + 1]; h = np.linalg.norm(np.diff(Q, axis=0), axis=1); d = np.diff(Q, axis=0) / h[:, None]
        T = np.concatenate([[d[0]], (d[:-1] * h[1:, None] + d[1:] * h[:-1, None]) / (h[1:] + h[:-1])[:, None], [d[-1]]]) if len(Q) > 2 else np.array([d[0], d[0]])
        F = [Q[0]]
        for i in range(len(h)):
            for t in np.arange(1, 25) / 24:
                F.append((2 * t ** 3 - 3 * t * t + 1) * Q[i] + (t ** 3 - 2 * t * t + t) * h[i] * T[i] + (3 * t * t - 2 * t ** 3) * Q[i + 1] + (t ** 3 - t * t) * h[i] * T[i + 1])
        F = np.array(F); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(F, axis=0), axis=1))]; m = n or max(1, round(s[-1] / passo)); u = np.linspace(0, s[-1], m + 1)
        G = np.stack([np.interp(u, s, F[:, k]) for k in range(F.shape[1])], 1); out += list(G if not out else G[1:])
    return np.array(out)


def perto(P, C):
    return np.linalg.norm(P[:, None] - C[None], axis=2).argmin(1)


# ---------- a casca estendida no plano: cada curva tem o lugar no espaço e o lugar na folha ----------
GIRO = np.radians(-9.5); V2 = R_(78, -128); G2 = np.array([[np.cos(GIRO), -np.sin(GIRO)], [np.sin(GIRO), np.cos(GIRO)]])
girada = lambda p: (xz(p) - V2) @ G2.T + V2                                    # a chapa da frente gira em volta do fim do vale para dar lugar à parede do lombo
linhas, folha3, folha2, tipo, cadeias = [], [], [], [], []


def poe(P3, P2, t):
    """Junta uma linha à folha. t: 'fixa' (o ponto não sai do lugar e a pele pode dobrar ali) ou 'guia' (só puxa a pele)."""
    ix = []
    for a, b in zip(np.atleast_2d(P3), np.atleast_2d(P2)):
        q = [i for i, c in enumerate(folha2) if abs(c[0] - b[0]) + abs(c[1] - b[1]) < 1.2]
        if q:
            if tipo[q[0]] == "livre": folha2[q[0]], folha3[q[0]], tipo[q[0]] = np.array(b, float), np.array(a, float), t
            ix.append(q[0]); tipo[q[0]] = "fixa" if "fixa" in (t, tipo[q[0]]) else t
        else:
            ix.append(len(folha2)); folha2.append(np.array(b, float)); folha3.append(np.array(a, float)); tipo.append(t)
    ix = [i for k, i in enumerate(ix) if k == 0 or i != ix[k - 1]]; linhas.extend(zip(ix, ix[1:])); cadeias.append(ix); return ix


def amacia(C, voltas):
    """Alisa uma linha aberta sem mexer nas pontas."""
    C = C.copy()
    for _ in range(voltas): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
    return C


def monta_folha():
    cr = curva(CR); poe(cr, xz(cr), "fixa"); gh = curva(GH); poe(gh, xz(gh), "fixa")
    va = curva(VA[1:], 3.6, quinas=(1, 2, 3, 4)[4:]); va = np.concatenate([va[::-1], curva(VA[:2])[::-1][1:]]); va2 = girada(va); nv = len(curva(VA[1:], 3.6)); poe(va, va2, "fixa"); fa = curva(FA); poe(fa, girada(fa), "fixa")     # do canto da chapa à borda
    # friso: estações casadas com a borda da aba (ponta->canto da chapa, canto->canto do recorte, canto->quina da frente)
    pares = [(KF[0:7], K2[0:7]), (KF[6:10], K2[6:12]), (KF[9:11], K2[11:13])]; q1, q2, ns = [], [], []
    for a, b in pares:
        m = len(curva(a, 3.6)) - 1; ns.append(m); a, b = curva(a, n=m), curva(b, n=m); q1 += list(a if not q1 else a[1:]); q2 += list(b if not q2 else b[1:])
    q1, q2 = np.array(q1), amacia(np.array(q2), 18); nt = ns[0]; tg = np.gradient(q1, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]
    p0 = np.concatenate([curva(K1[:4], n=ns[1]), curva(K1[3:], n=ns[2])[1:]]); p02 = girada(p0)                                       # borda da chapa, estação por estação
    def normais(C):
        d = np.gradient(C, axis=0); d = np.stack([-d[:, 1], d[:, 0]], 1); d /= np.linalg.norm(d, axis=1)[:, None]
        for _ in range(3): d = np.concatenate([d[:1], (d[:-2] + 2 * d[1:-1] + d[2:]) / 4, d[-1:]])
        return d / np.linalg.norm(d, axis=1)[:, None]
    # frente: fim da chapa, chanfro, pé da parede e lábio
    n = 34; fe, fc, fp, fl = (curva(q, n=n) for q in (FE, FC, FP, FL)); fe2 = girada(fe); d = unit(fe2[-1] - fe2[0]); dd = R_(-d[1], d[0]); dd = dd * np.sign(dd[0]); t3 = unit(fe[-1] - fe[0]); l = fe2; frente = [(fe, fe2)]
    for a, b in zip((fe, fc, fp), (fc, fp, fl)):
        ao_longo = (b - a) @ t3; reto = np.sqrt(np.maximum(((b - a) ** 2).sum(1) - ao_longo ** 2, 0)); l = l + d * ao_longo[:, None] + dd * reto[:, None]; frente.append((b, l))
    # lugar do friso na folha: na metade de trás, abre a folga que a parede do lombo pede; na frente, acompanha a chapa
    q = curva(CR, 1); abre = lambda p: (lambda c: unit(xz(p) - xz(c)) * max(np.linalg.norm(p - c) - np.linalg.norm(xz(p) - xz(c)), 0))(q[np.linalg.norm(q - p, axis=1).argmin()])
    nf = normais(p02); f2 = p02 + nf * np.linalg.norm(q1[nt:] - p0, axis=1)[:, None]
    st = np.array([abre(p) for p in KF[:6]] + [f2[0] - xz(KF[6])]); sk = np.array([np.linalg.norm(q1[:nt + 1] - p, axis=1).argmin() for p in KF[:7]])
    k2_ = np.concatenate([xz(q1[:nt]) + np.stack([np.interp(np.arange(nt), sk, st[:, c]) for c in (0, 1)], 1), f2]); k2_[1:nt + 6] = amacia(k2_[:nt + 7], 30)[1:nt + 6]
    puxa = lambda C, alvo: C + (alvo - C[-1]) * np.r_[np.zeros(len(C) - 4), .2, .5, .8, 1][:, None]                                # as últimas estações vão ao canto da frente
    k2_ = puxa(k2_, frente[1][1][0]); fora = np.array([unit(v * (1, 0, 1)) for v in q2 - q1]); dirf = normais(k2_)
    est = np.array([np.linalg.norm(q1 - p, axis=1).argmin() for p in KF]); v = lambda *y: np.interp(np.arange(len(q1)), est, y)[:, None]
    sulco = puxa(q1 + fora * v(.7, 1.3, 1.4, 1.4, 1.4, 1.3, 1.2, 1.2, 1.4, 1.6, 1.6) - R_(0, 1, 0) * v(3, 3.2, 3.2, 3.4, 3.6, 3.7, 4.5, 4.8, 5, 5, 5), fp[0])      # sulco ao pé do friso; na ponta é a fenda entre o corpo e a aba
    labio = puxa(q1 + fora * v(1.8, 3.3, 3.6, 3.6, 3.6, 3.5, 3.1, 3, 3.2, 3.4, 3.4) - R_(0, 1, 0) * v(.9, .9, .9, 1.2, 1.8, 2.7, 3.7, 4.7, 5.2, 5.4, 5.4), R_(112.6, -8.4, -5.6))
    sulco, labio = np.concatenate([sulco[:nt], amacia(sulco[nt:], 5)]), np.concatenate([labio[:nt], amacia(labio[nt:], 8)])
    l1 = puxa(k2_ + dirf * np.clip(np.linalg.norm(sulco - q1, axis=1), 1.6, 9)[:, None], frente[2][1][0]); l2 = l1 + dirf * np.clip(np.linalg.norm(labio - sulco, axis=1), 1.6, 9)[:, None]; l3 = l2 + dirf * np.linalg.norm(q2 - labio, axis=1)[:, None]; l1[nt:], l2[nt:], l3[nt:] = amacia(l1[nt:], 12), amacia(l2[nt:], 16), amacia(l3[nt:], 60); l3 = amacia(l3, 8)
    s0 = 0; sulco[0] = sulco[0] * .45 + sulco[1] * .55; l1[0] = l1[0] * .45 + l1[1] * .55; ik = poe(q1, k2_, "fixa"); isu = poe(sulco[s0:], l1[s0:], "fixa"); il = poe(labio, l2, "fixa"); i2 = poe(q2, l3, "fixa")
    # degrau da chapa e cava em folha: o canto comum sai de quatro distâncias
    ch, cr2 = curva(CR, 3.6), None; cr2 = xz(ch); j29 = int(np.linalg.norm(q1 - KF[5], axis=1).argmin()); jc = int(np.linalg.norm(ch - VB[0], axis=1).argmin())
    viz = [(p02[0], p0[0]), (k2_[j29], q1[j29]), (k2_[nt], q1[nt]), (cr2[jc], ch[jc])]; X = np.array([p02[0] + (-6, 4), p02[0] + (-12, 6)], float); alvo3 = R_(KP[0], VB[0])
    for _ in range(300):
        for c in (0, 1):
            passo_ = np.zeros(2); peso_ = 0
            for a2, a3 in viz + [(X[1 - c], alvo3[1 - c])]:
                r = np.linalg.norm(a3 - alvo3[c]); e = X[c] - a2; w = 1 / r; passo_ += w * (r - np.linalg.norm(e)) * unit(e); peso_ += w
            X[c] = X[c] + .5 * passo_ / peso_
    print("canto da cava na folha", X.round(1).tolist(), "chapa", p02[0].round(1), "friso", k2_[[j29, nt]].round(1).tolist())
    m = len(p0) - 1; esta = [np.linalg.norm(p0 - p, axis=1).argmin() for p in K1]; pe = curva(KP[1:5], n=ns[1]); pe = np.concatenate([pe, curva(KP[4:], n=ns[2])[1:]]); dp = np.linalg.norm(pe - p0, axis=1); dk = np.linalg.norm(q1[nt:] - pe, axis=1)
    pe2 = p02 + (k2_[nt:] - p02) * (dp / (dp + dk))[:, None]; pe, pe2 = np.concatenate([KP[:1], pe[1:]]), np.concatenate([X[:1], pe2[1:]])
    ip = poe(p0, p02, "fixa"); poe(pe, pe2, "fixa"); poe(R_(p0[0], KP[0]), np.array([p02[0], X[0]]), "fixa")
    vt, vb = curva(VT, n=nv - 1), curva(VB, n=nv - 1); f = np.clip((nv - 5 - np.arange(nv)) / 24, 0, 1)[:, None] ** 1.3; vt = va[:nv] + (vt - va[:nv]) * f; v2 = va2[:nv]; lado = cr2[[np.linalg.norm(cr2 - p, axis=1).argmin() for p in v2]]; lado = np.concatenate([lado[:1], amacia(lado, 6)[1:]]); qc = curva(CR, 1)
    a_ = np.linalg.norm(va[:nv] - vt, axis=1); b_ = np.linalg.norm(vt - vb, axis=1); c_ = np.linalg.norm(vb[:, None] - qc[None], axis=2).min(1); so = a_ + b_ + c_ + 1e-9
    vt2, vb2 = v2 + (lado - v2) * (a_ / so)[:, None], v2 + (lado - v2) * ((a_ + b_) / so)[:, None]; some = np.clip(1 - np.arange(nv) / 9, 0, 1)[:, None] ** 1.5
    vt2, vb2 = vt2 + (X[0] - vt2[0]) * some, vb2 + (X[1] - vb2[0]) * some; fica = int((np.linalg.norm(va2[:nv] - vt2, axis=1) > 1.3).sum()); poe(np.concatenate([vt[:fica], va[fica + 1:fica + 2]]), np.concatenate([vt2[:fica], va2[fica + 1:fica + 2]]), "fixa"); [poe(vb[i:i + 1], vb2[i:i + 1], "livre") for i in range(3, nv - 1)]
    # parede do lombo: fileiras regradas, um pouco côncavas
    for tt in (.3, .62):
        P, Q = [], []
        for i in range(5, j29 - 1):
            c = int(np.linalg.norm(ch - q1[i], axis=1).argmin()); u = ch[c] - q1[i]; g = np.linalg.norm(u)
            if g > 13: P.append(q1[i] + u * (1 - tt) + unit(np.cross(u, tg[i])) * np.sign(np.cross(u, tg[i])[1]) * -1.1 * min(g / 25, 1)); Q.append(k2_[i] + (cr2[c] - k2_[i]) * (1 - tt))
        poe(P, amacia(np.array(Q), 6), "guia")
    c = [int(np.linalg.norm(ch - p, axis=1).argmin()) for p in vb]; poe(*(amacia(np.array([(A[k] + B[i]) / 2 for i, k in enumerate(c)]), 4)[:-8] for A, B in ((ch, vb), (cr2, vb2))), "guia")
    for b, l in frente: i_ = poe(b, l, "fixa")
    ifp = [poe(frente[2][0][:1], frente[2][1][:1], "fixa")[0]]
    # barriga
    M, Rb, ex = np.array([b[0] for b in BAR], float), np.array([b[1] for b in BAR], float), np.array([b[2] for b in BAR]); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Rb, axis=0), axis=1))]
    u = np.unique(np.concatenate([np.linspace(a, b, max(1, round((b - a) / PASSO)) + 1) for a, b in zip(s_, s_[1:])])); it = lambda A: np.stack([np.interp(u, s_, A[:, k]) for k in range(3)], 1)
    Rs = curva(Rb, quinas=(), n=400); sr = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Rs, axis=0), axis=1))]; ch = sr[perto(Rb, Rs)]; ur = np.interp(u, s_, ch); rim = np.stack([np.interp(ur, sr, Rs[:, k]) for k in range(3)], 1)
    dente = np.interp(rim[:, 0], [111, 119, 150, 165], [0, 5, 5, 0]) * (rim[:, 2] < -130); m, e = it(M), np.interp(u, s_, ex); Mf = np.array([girada(p) if p[0] > 78 else xz(p) for p in M]); Mf[0], Mf[1] = frente[2][1][-1], frente[1][1][-1]; m2 = np.stack([np.interp(u, s_, Mf[:, k]) for k in (0, 1)], 1)
    q = xz(rim) - xz(m); q = np.array([G2 @ v if p[0] > 78 else v for v, p in zip(q, m)]); q /= np.linalg.norm(q, axis=1)[:, None]; lam = np.interp(u, s_[:6], [.3, .6, .85, 1, 1, 1])[:, None]; ant, l = m, m2; topo = rim[:, 1] + (m[:, 1] - rim[:, 1]) * .45 * np.clip(e, 1, 2)
    ex2 = np.interp(u, s_[[0, 11, 13, 16, 17, 19]], [2.4, 2.4, 2, 1.8, 1.5, 1.2])                       # como a face cai até a quina: tarde na frente, logo depois da borda da tela atrás
    for a, tp in ((.12, "guia"), (.35, "guia"), (.62, "guia"), (.84, "guia"), (.96, "fixa"), (1, "fixa")):
        fim = a == 1; a_ = np.full(len(u), a) * (1 if fim else lam[:, 0]); p = m + (rim - m) * a_[:, None] * R_(1, 0, 1); p[:, 1] = rim[:, 1] + dente if fim else m[:, 1] - (m[:, 1] - topo) * a_ ** ex2      # no canto da frente a parede cai já no fim dos vincos
        l = l + q * np.linalg.norm(p - ant, axis=1)[:, None]; ant = p; ok = slice(None) if fim else slice(0 if a == .96 else 1, -2)
        if a == .96: quina = p.copy(); quina2 = l.copy()
        ir = poe(p[ok], l[ok], tp)
    # duas fileiras soltas ao lado de cada vinco: dão ao raio da quina uma faixa de malha alinhada
    vincos = [(xz(cr), 1), (xz(gh), 1), (va2, 0), (girada(fa), 1), (fe2, 0), (quina2, 1), (k2_, 0), (l2, 0), (p02, 0), (vb2, 0), (vt2, 0), (frente[1][1], 0), (frente[2][1], 0)]
    for C, larga in vincos:
        todos = np.array(folha2)
        w = np.gradient(C, axis=0); w = np.stack([-w[:, 1], w[:, 0]], 1); w /= np.linalg.norm(w, axis=1)[:, None]
        if C is vb2: continue
        for lado in (1.7, -1.7, *((4.6, -4.6) if larga else ())):
            for p in (C + w * lado)[1:-1]:
                if np.linalg.norm(todos - p, axis=1).min() > 1.45: folha2.append(p); folha3.append(R_(0, 0, 0)); tipo.append("livre")
    # pontas arredondadas: a do corpo, mais comprida, e a da aba, com a fenda no meio
    H = poe(CR[-1:], xz(CR[-1:]), "fixa")[0]; t, t2 = unit(R_(-.89, -.18, .43)), unit(R_(-.9, .43)); arco = lambda a, b, s: poe([(folha3[a] + folha3[b]) / 2 + t * s], [(folha2[a] + folha2[b]) / 2 + t2 * s], "fixa")[0]
    ponta = [ir[-1], arco(ir[-1], H, .9), H, arco(H, ik[0], .9), ik[0], isu[0], il[0], *(poe([folha3[il[0]] * (1 - k) + folha3[i2[0]] * k + t * s_], [folha2[il[0]] * (1 - k) + folha2[i2[0]] * k + t2 * s_], "fixa")[0] for k, s_ in ((.12, .9), (.35, 1.7), (.65, 1.8), (.88, 1))), i2[0]]; b0, b2 = frente[3][0][0], frente[3][1][0]; e0, e2 = unit(FL[0] - FL[1]), unit(b2 - frente[3][1][1]); p0_, p2_ = frente[2][0][0], frente[2][1][0]; la = [poe([p0_ + (b0 - p0_) * k + e0 * s], [p2_ + (b2 - p2_) * k + e2 * s], "fixa")[0] for k, s in ((.1, 2.2), (.38, 3.3), (.72, 2.9))]; canto = [i2[-1], poe([(folha3[i2[-1]] + folha3[il[-1]]) / 2 + tg[-1] * .9], [(folha2[i2[-1]] + folha2[il[-1]]) / 2 + unit(k2_[-1] - k2_[-2]) * .9], "fixa")[0], il[-1], ifp[0], *la, i_[0]]
    for c in (ponta, canto, [i_[-1], ir[0]]): linhas.extend(zip(c, c[1:]))
    cont = [*ir, *ponta[1:-1], *i2, *canto[1:-1], *i_]
    return cont, quina, (q1, sulco, labio, p0, pe, vt, vb)


def abertura(folga=0.0, meia=2.7, avanca=1.5):
    """Contorno da tela no espaço, com raio pequeno nos cantos; folga positiva abre para fora (na vista de lado); a ponta de trás é um arco de raio `meia` e pode avançar."""
    e, g = R_(-.72, 0, .69), R_(.69, 0, .72); G = MU[-1] + e * (avanca - meia); arco = [G + (g * np.cos(a) + e * np.sin(a)) * meia for a in np.radians(np.arange(0, 181, 22.5))]; perto_ = lambda C: C[np.linalg.norm(C - MU[-1], axis=1) > (24 if meia > 3 else 13)]
    P = np.concatenate([perto_(curva(MU, 1)), arco, perto_(curva(ML[::-1], 1)), curva(R_(ML[0], CD[-1]), 1)[1:-1], curva(CD[::-1], 1)[:-1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.concatenate([P, P[:1]]), axis=0), axis=1))]
    re = lambda P, u: (lambda Q, s: np.stack([np.interp(u * s[-1], s, Q[:, k]) for k in range(3)], 1))(np.concatenate([P, P[:1]]), np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.concatenate([P, P[:1]]), axis=0), axis=1))])
    m = round(s[-1] / .8); out = re(P, np.arange(m) / m)
    for _ in range(34): out = (np.roll(out, 1, 0) + 2 * out + np.roll(out, -1, 0)) / 4                 # cantos com raio de 2 a 3 mm
    w = np.clip(1.5 - np.minimum(np.linalg.norm(out - CD[0], axis=1), np.linalg.norm(out - CD[-1], axis=1)) / 9, 0, 1)[:, None]
    for _ in range(60): out = out * (1 - w) + w * (np.roll(out, 1, 0) + 2 * out + np.roll(out, -1, 0)) / 4      # os dois cantos agudos da frente
    if folga:
        t = np.roll(out, -1, 0) - np.roll(out, 1, 0); nn = np.stack([-t[:, 2], t[:, 0]], 1); nn /= np.linalg.norm(nn, axis=1)[:, None]; L = xz(out); A = np.sum(L[:, 0] * np.roll(L[:, 1], -1) - np.roll(L[:, 0], -1) * L[:, 1]); nn = nn * (-1 if A > 0 else 1) * np.sign(folga)
        o2 = L + nn * abs(folga); fica = np.concatenate([np.linalg.norm(b[:, None] - L[None], axis=2).min(1) for b in np.array_split(o2, 8)]) > abs(folga) - .05; o3 = np.stack([o2[:, 0], out[:, 1], o2[:, 1]], 1)[fica]; m = round(len(o3)); out = re(o3, np.arange(m) / m)      # sem laços nos cantos
        for _ in range(3 + int(abs(folga) * 5)): out = (np.roll(out, 1, 0) + 2 * out + np.roll(out, -1, 0)) / 4
    t = np.roll(out, -1, 0) - out; t /= np.linalg.norm(t, axis=1)[:, None]; fica, ang, d = [0], 0, 0          # pontos a cada 3 mm nas retas e mais juntos nos cantos
    for i in range(1, len(out)):
        ang += np.degrees(np.arccos(np.clip(t[i] @ t[i - 1], -1, 1))); d += np.linalg.norm(out[i] - out[i - 1])
        if (d > 3 or (ang > 24 and d > 1.3)) and np.linalg.norm(out[i] - out[0]) > 1.3: fica.append(i); ang = d = 0
    return out[fica]


def dentro(P, L):
    x, y = P[:, 0], P[:, 1]; r = np.zeros(len(P), bool)
    for (a, b), (c, d) in zip(L, np.roll(L, -1, 0)):
        m = (b > y) != (d > y); r ^= m & (x < (c - a) * (y - b) / (d - b + 1e-15) + a)
    return r


def pele():
    """Triangula a folha e acha a pele de menor flexão entre as curvas. Devolve vértices (mm), faces e a volta da abertura."""
    cont, quina, (friso, sulco, labio, chapa, pe, vt, vb) = monta_folha(); ab = abertura(); ia = poe(ab, xz(ab), "fixa"); linhas.append((ia[-1], ia[0]))
    F2 = np.array(folha2); cont = [c for k, c in enumerate(cont) if c not in cont[:k]]
    if "depurar" in sys.argv:
        np.savez(SAIDA + ".npz", f2=F2, f3=np.array(folha3), l=np.array(linhas), c=np.array(cont), a=np.array(ia))
    a0, a1 = F2.min(0), F2.max(0); g = np.array([(a0[0] + PASSO * (i + .5 * (j % 2)), a0[1] + PASSO * .866 * j) for j in range(int((a1[1] - a0[1]) / PASSO / .866) + 2) for i in range(int((a1[0] - a0[0]) / PASSO) + 2)])
    g = g[dentro(g, F2[cont]) & ~dentro(g, F2[ia])]; g = g[np.concatenate([np.linalg.norm(b[:, None] - F2[None], axis=2).min(1) for b in np.array_split(g, 20)]) > PASSO * .62]
    tudo = [Vector(p) for p in np.concatenate([F2, g])]; ed = [(a, b) for a, b in linhas if a != b]
    vs, _, fs, ov, *_ = geometry.delaunay_2d_cdt(tudo, ed, [], 0, 1e-6); V2d = np.array([v[:] for v in vs]); fs = np.array([f for f in fs]); m = V2d[fs].mean(1); fs = fs[dentro(m, F2[cont]) & ~dentro(m, F2[ia])]
    n = len(V2d); alvo = np.zeros((n, 3)); peso = np.zeros(n); fixa = np.zeros(n, bool)
    for i, o in enumerate(ov):
        o = [k for k in o if k < len(F2)]
        if o:
            alvo[i] = folha3[o[0]]; f = any(tipo[k] == "fixa" for k in o); fixa[i] = f; peso[i] = 1e6 if f else 0 if tipo[o[0]] == "livre" else .02
    solto = [i for i, o in enumerate(ov) if not o]
    if solto: print("AVISO cruzamento de linhas na folha:", [tuple(V2d[i].round(1)) for i in solto])
    # laplaciano por cotangentes: zero em qualquer pele plana, por mais torta que seja a malha
    L = np.zeros((n, n)); A = np.zeros(n)
    for a, b, c in ((0, 1, 2), (1, 2, 0), (2, 0, 1)):
        i, j, k = fs[:, a], fs[:, b], fs[:, c]; u, v = V2d[i] - V2d[k], V2d[j] - V2d[k]; cr = np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]) + 1e-9; w = np.clip((u * v).sum(1) / cr, -5, 20) / 2
        np.add.at(L, (i, j), w); np.add.at(L, (j, i), w); np.add.at(L, (i, i), -w); np.add.at(L, (j, j), -w); np.add.at(A, i, cr / 6)
    L = L / np.sqrt(np.where(A > 0, A, 1))[:, None]; L[fixa] = 0; usado = np.zeros(n, bool); usado[fs.ravel()] = True; peso[~usado] = 1; X = resolve(L, peso, alvo, V2d[:, 0])
    # raio das quinas: alisa só junto das curvas, com alcance próprio de cada uma
    viz = [[] for _ in range(n)]
    for f in fs:
        for a, b in ((0, 1), (1, 2), (2, 0)): viz[f[a]].append(f[b]); viz[f[b]].append(f[a])
    borda = np.zeros(n, bool); laco = set(ia) | set(cont); borda[[i for i, o in enumerate(ov) if any(k in laco for k in o)]] = True
    for C, alcance, forca, voltas in ((curva(CR), 2.6, .3, 1), (quina[quina[:, 0] < 170], 5, .6, 4), (quina[quina[:, 0] > 165], 2.4, .4, 1), *((C, 1.6, .22, 1) for C in (curva(GH), curva(FE), curva(FC), curva(FP), curva(FA), curva(VA), friso, sulco, labio, chapa, pe, vt, vb))):
        D = [np.linalg.norm(b[:, None] - C[None], axis=2) for b in np.array_split(X, 20)]; d = np.concatenate([q.min(1) for q in D]); j = np.concatenate([q.argmin(1) for q in D])
        w = np.clip(1.3 - d / np.broadcast_to(alcance, len(C))[j], 0, 1) * np.broadcast_to(forca, len(C))[j] * ~borda; q = np.where(w > 0)[0]
        for _ in range(voltas):
            Y = X.copy()
            for i in q: Y[i] = X[i] * (1 - w[i]) + X[viz[i]].mean(0) * w[i]
            X = Y
    de = {k: i for i, o in enumerate(ov) for k in o}; volta = [de[k] for k in ia]; filas = [[de[k] for k in c] for c in cadeias if len(c) > 4]
    return X, [list(map(int, f)) for f in fs], volta, (vt, sulco, filas)


def resolve(L, peso, alvo, ordem):
    """Mínimos quadrados |L X|² + peso |X - alvo|²: vértices em ordem de x, matriz em blocos vizinhos."""
    o = np.argsort(ordem, kind="stable"); L = L[np.ix_(o, o)]; w = peso[o]; B = alvo[o] * w[:, None]; n = len(o); i, j = np.nonzero(L); bw = int(np.abs(i - j).max()); t = 2 * bw + 1; blocos = [(a, min(a + t, n)) for a in range(0, n, t)]
    D = []                                                                     # por bloco: solução parcial e acoplamento com o próximo
    for k, (a, b) in enumerate(blocos):
        r = slice(max(a - bw, 0), min(b + bw, n)); N = L[r, a:b].T @ L[r, a:b]; N[np.diag_indices(b - a)] += w[a:b]; y = B[a:b].copy()
        if k: N -= C.T @ D[-1][1]; y -= C.T @ D[-1][0]
        c, d = blocos[k + 1] if k + 1 < len(blocos) else (b, b); C = L[r, a:b].T @ L[r, c:d]; Ni = np.linalg.solve(N, np.concatenate([C, y], 1)); D.append((Ni[:, d - c:], Ni[:, :d - c]))
    X = np.zeros_like(alvo); ant = None
    for (a, b), (y, U) in zip(blocos[::-1], D[::-1]):
        ant = y if ant is None else y - U @ ant; X[o[a:b]] = ant
    return X


def tps(P, V):
    """Superfície lisa y = f(x, z) pelos pontos."""
    U = lambda r2: r2 * np.log(r2 + 1e-9); n = len(P); M = np.zeros((n + 3, n + 3)); M[:n, :n] = U(((P[:, None] - P[None]) ** 2).sum(-1)) + 30 * np.eye(n); M[:n, n] = M[n, :n] = 1; M[:n, n + 1:] = P; M[n + 1:, :n] = P.T
    w = np.linalg.solve(M, np.r_[V, 0, 0, 0]); return lambda Q: U(((np.asarray(Q, float)[:, None] - P[None]) ** 2).sum(-1)) @ w[:n] + w[n] + np.asarray(Q, float) @ w[n + 1:]


AB = abertura(); sup_tela = tps(xz(AB)[::3], AB[::3, 1]); FUNDO = 6.5                                                          # a tela fica 6,5 mm atrás da borda


def casca():
    V, F, volta, (cava, degrau, filas) = pele(); V = list(V); c = R_(*xz(AB).mean(0)); ant = volta
    P0 = np.array([V[i] for i in volta]); t = np.roll(P0, -1, 0) - np.roll(P0, 1, 0); nn = np.stack([-t[:, 2], 0 * t[:, 0], t[:, 0]], 1); nn /= np.linalg.norm(nn, axis=1)[:, None]; nn = sum(np.roll(nn, k, 0) for k in (-2, -1, 0, 1, 2)) / 5
    A = np.sum(P0[:, 0] * np.roll(P0[:, 2], -1) - np.roll(P0[:, 0], -1) * P0[:, 2]); nn = nn if A > 0 else -nn
    aneis = [volta]
    for para_dentro, desce in ((.5, .12), (1.05, .5), (1.4, 1.2), (1.5, FUNDO)):                                                          # a borda da abertura vira para dentro
        i0 = len(V); V += list(P0 + nn * para_dentro - R_(0, desce, 0)); n = len(volta); novo = list(range(i0, i0 + n)); F += [[ant[i], ant[(i + 1) % n], novo[(i + 1) % n], novo[i]] for i in range(n)]; ant = novo; aneis.append(novo)
    usados = sorted({i for f in F for i in f}); nv = {i: k for k, i in enumerate(usados)}; V = np.array([V[i] for i in usados]); T = [[nv[i] for i in f] for f in F]
    tri = np.array([t_ for f in T for t_ in ([f] if len(f) == 3 else [[f[0], f[1], f[2]], [f[0], f[2], f[3]]])]); fn = np.cross(V[tri[:, 1]] - V[tri[:, 0]], V[tri[:, 2]] - V[tri[:, 0]])
    ar = {(f[i], f[(i + 1) % len(f)]) for f in T for i in range(len(f))}
    assert all((b, a) not in ar or (a, b) in ar for a, b in ar); beira = [e for e in ar if (e[1], e[0]) not in ar]
    N = np.zeros_like(V); [np.add.at(N, tri[:, k], fn) for k in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None]
    if N[:, 1].sum() < 0: N = -N; T = [f[::-1] for f in T]; beira = [(b, a) for a, b in beira]
    e = np.array([x for x in ar]); fixo = np.zeros(len(V), bool); fixo[[i for x in beira for i in x]] = True
    def media(A):
        S, q = np.zeros_like(A), np.zeros(len(A)); np.add.at(S, e[:, 0], A[e[:, 1]]); np.add.at(S, e[:, 1], A[e[:, 0]]); np.add.at(q, e[:, 0], 1); np.add.at(q, e[:, 1], 1); return S / q[:, None]
    # face de dentro: cada vértice anda até ficar à distância da espessura de todas as faces vizinhas; as quinas saem nítidas e regulares
    Vi = V.copy(); perto_de = lambda C: np.linalg.norm(V[:, None] - C[None], axis=2).min(1)                               # por dentro, o sulco e a cava são rasos: a parede ali é mais fina, sem copiar o fundo
    for C, sobe, r in ((degrau, 1.3, 1),): Vi[:, 1] += sobe * np.clip(1.6 - perto_de(C) / r, 0, 1) * ~fixo
    fi = np.cross(Vi[tri[:, 1]] - Vi[tri[:, 0]], Vi[tri[:, 2]] - Vi[tri[:, 0]])
    sg = 1 if fn[:, 1].sum() > 0 else -1; u = fi / (np.linalg.norm(fi, axis=1)[:, None] + 1e-12) * sg; ar_ = np.sqrt(np.linalg.norm(fi, axis=1)); M, B = np.zeros((len(V), 3, 3)), np.zeros((len(V), 3)); uu = u[:, :, None] * u[:, None, :] * ar_[:, None, None]
    for k in range(3): np.add.at(M, tri[:, k], uu); np.add.at(B, tri[:, k], u * ar_[:, None])
    tr_ = M.trace(axis1=1, axis2=2)[:, None]; D = np.linalg.solve(M + .06 * tr_[:, :, None] * np.eye(3), (B + .06 * tr_ * N)[:, :, None])[:, :, 0]; c = np.linalg.norm(D, axis=1)[:, None]; W = Vi - D / c * np.clip(c, .8, 1.35) * ESP
    W = np.where(fixo[:, None], W, .75 * W + .25 * media(W))
    for C, r, voltas, f in ((np.concatenate([curva(CR), curva(GH)]), 3, 3, .5),):                                              # o canto do lombo é redondo por dentro
        w = np.clip(1.4 - perto_de(C) / r, 0, 1)[:, None] * ~fixo[:, None] * f
        for _ in range(voltas): W = W * (1 - w) + media(W) * w
    D = W - V; na_fila = fixo.copy()                                                                                     # ao longo de cada linha a parede muda de espessura devagar: é o que deixa as arestas de dentro limpas
    for c in filas:
        c = [nv[i] for i in c if i in nv]; na_fila[c] = True; d = D[c].copy()
        for _ in range(12): d[1:-1] = (d[:-2] + 2 * d[1:-1] + d[2:]) / 4
        D[c] = d
    for _ in range(4): D = np.where(na_fila[:, None], D, .4 * D + .6 * media(D))
    W = V + D; lim = 1.0
    w = np.clip(1.5 - perto_de(np.concatenate([cava, KP[:3], VB[:1]])) / 15, 0, 1)[:, None] * ~fixo[:, None] * np.clip(perto_de(curva(CR)) / 9, .6, 1)[:, None]                  # a cava de fora não se repete por dentro: ali o degrau é largo e a espessura varia
    for _ in range(90): W = W * (1 - w) + media(W) * w
    atras = (V[:, 0] > np.interp(-V[:, 2], -VA[::-1, 2], VA[::-1, 0])) & (V[:, 2] < -27) & (V[:, 2] > -127) & (V[:, 1] < 34.5) & ~fixo; engrossa = np.clip(1 - perto_de(curva(VA)) / 60, 0, 1) ** 2 * (3 - 2 * np.clip(1 - perto_de(curva(VA)) / 60, 0, 1)) * np.clip((V[:, 2] + 135) / 15, 0, 1)
    W[:, 1] -= 3.2 * engrossa * atras                                                                                      # a chapa engrossa devagar até a cava, para o degrau de dentro não ter crista
    zona = np.where(w[:, 0] > 0)[0]; Vz, Yz = V[zona][:, [0, 2]], V[zona][:, 1]; dz = np.linalg.norm(Vz[:, None] - Vz[None], axis=2); chao = np.where(dz < 5.5, Yz[None], 1e3).min(1)      # teto liso: nunca passa da face de fora menos 1 mm
    k_ = np.clip(1 - np.linalg.norm(W[zona][:, None, [0, 2]] - Vz[None], axis=2) / 5, 0, None) ** 2; teto = k_ @ chao / (k_.sum(1) + 1e-9) - lim * 3.5; W[zona, 1] += w[zona, 0] * np.minimum(teto - W[zona, 1], 0) * (k_.sum(1) > 0)
    for _ in range(10): W = W * (1 - w) + media(W) * w
    D = W - V
    for _ in range(3):                                                                                                   # e as linhas de dentro ficam limpas também na zona engrossada
        for c in filas:
            c = [nv[i] for i in c if i in nv]; d = D[c].copy()
            for _ in range(12): d[1:-1] = (d[:-2] + 2 * d[1:-1] + d[2:]) / 4
            D[c] = d
        for _ in range(2): D = np.where(na_fila[:, None], D, .4 * D + .6 * media(D))
    W = V + D
    w = np.clip(1.5 - perto_de(np.concatenate([cava, curva(KP[:3]), curva(VA)])) / 9, 0, 1)[:, None] * ~fixo[:, None] * np.clip(perto_de(curva(CR)) / 7 - .15, 0, 1)[:, None]
    W = W - N * w * 2.4; pe_ = w
    for _ in range(20): W = W * (1 - w) + media(W) * w                                                                     # pé do degrau: raio grande
    for k in range(60):                                                                                                  # onde a quina de dentro apertou a malha a ponto de virar um triângulo, afrouxa
        w = np.cross(W[tri[:, 1]] - W[tri[:, 0]], W[tri[:, 2]] - W[tri[:, 0]]); w /= np.linalg.norm(w, axis=1)[:, None] + 1e-12; r = np.where((w * u).sum(1) * sg < .3)[0]; q = np.zeros(len(V), bool); q[tri[r].ravel()] = True; q &= ~fixo
        if not q.any(): break
        W[q] = .4 * W[q] + .6 * media(W)[q]
    print("viradas por dentro", len(r), "em", k, "voltas")
    for i, (fora_, y) in enumerate(((1.4, 2.5), (1.1, 2.6), (.8, 2.9), (.6, 3.9), (.5, FUNDO))): W[[nv[j] for j in aneis[i]]] = P0 - nn * fora_ - R_(0, y, 0)       # por dentro, a borda da abertura é um canto simples
    bico = np.minimum(np.clip(np.linalg.norm(V - FL[0], axis=1) / 9, .3, 1), np.clip(np.linalg.norm(V - CR[-1], axis=1) / 8, .65, 1))[:, None]; W = V + (W - V) * bico
    fora = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(map(int, t)) for t in tri])                                    # onde a face de dentro ainda toca a de fora, engrossa um pouco
    for q_ in range(75):
        r = {a for a, b in BVHTree.FromPolygons([tuple(v) for v in W], [tuple(map(int, t)) for t in tri]).overlap(fora) if not fixo[tri[a]].any() and not fixo[tri[b]].any()}
        if not r and q_ > 45: break
        if q_ % 15 == 14:
            for _ in range(5): W = W * (1 - pe_) + media(W) * pe_
        if not r: continue
        d = np.zeros((len(V), 1)); d[tri[list(r)].ravel()] = .3
        for _ in range(7): d = np.maximum(d, .95 * media(d))
        for _ in range(3): d = media(d)
        W = np.where(fixo[:, None], W, W - N * d)
    print("toques entre as faces", len(r), "em", q_, "voltas")
    k = len(V); return malha([tuple(v) for v in np.concatenate([V, W])], T + [[i + k for i in f[::-1]] for f in T] + [[b, a, a + k, b + k] for a, b in beira])


def dentro_da_casca(arv, x, z):
    """y da face de dentro da casca no ponto (x, z)."""
    h = arv.ray_cast(Vector((x, -60, z)), Vector((0, 1, 0))); return h[0].y if h[0] else None


def assenta(c, o, y, folga=1.0):
    """Leva a base de uma torre (vértices em y) até dentro da parede da casca, seguindo a curva dela."""
    base = [v for v in o.data.vertices if abs(v.co.y - y) < 1e-3]; h = [dentro_da_casca(c, v.co.x, v.co.z) for v in base]; m = float(np.median([q for q in h if q is not None]))
    for v, q in zip(base, h): v.co.y = min(max(m if q is None else q, m - 5), m + 3) + folga
    o.data.update(); aplicar(o, "TRIANGULATE"); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    return o


def junta(a, *outros):
    """União com a casca; a booleana exata às vezes some com a peça: aí tenta de novo com a outra parte deslocada um fio de cabelo."""
    for b in outros:
        base, v = a.data.copy(), volume(a)
        for k in range(14):
            q = copia(b); q.data.transform(Matrix.Translation(np.array((.037, .021, -.049)) * k)); a.data = base.copy(); aplicar(a, "BOOLEAN", operation="UNION", object=q, solver="EXACT", use_self=k % 4 == 3); bpy.data.objects.remove(q)
            if abertas(a): aplicar(a, "WELD", merge_threshold=.004)
            if volume(a) > .99 * v and abertas(a) == 0: break
        else: raise RuntimeError(f"união não fechou: volume {volume(a):.0f} de {v:.0f}, abertas {abertas(a)}, da parte {abertas(b)} {volume(b):.0f}")
        bpy.data.objects.remove(b)
    return a


def placa(L, y0, y1):
    """Prisma no plano da vista de lado, de y0 a y1."""
    return prisma([(z, x) for x, z in L], y0, y1, "y")


def fecho(p, arv, frente):
    """Pino de encaixe: torre em D na casca (a face plana olha para o meio da peça), nervura pequena e o pino de cabeça cônica partida em quatro."""
    x, y, z = p; topo = y + 8.5; w = R_(.8, .6) if frente else R_(-.76, .65); n = R_(-w[1], w[0]); c0 = R_(x, z)                # w: lado redondo; o lado plano olha para trás e para baixo no da frente, para a frente e para baixo no de trás
    D = [tuple(c0 + 9 * (w * np.cos(t) + n * np.sin(t))) for t in np.radians(np.linspace(-90, 90, 15))] + [tuple(c0 - w * 6 + n * 9), tuple(c0 - w * 6 - n * 9)]
    torre = assenta(arv, placa(D, topo, 99), 99); yc = dentro_da_casca(arv, *(c0 + w * 11)) or 99; n = n * .7
    junta(torre, assenta(arv, solido([([(b, a) for a, b in (c0 + w * 8.5 + n, c0 + w * r + n, c0 + w * r - n, c0 + w * 8.5 - n)], h) for r, h in ((9.4, min(yc, 40 if frente else 60) - 6), (13.5, 99))], "y"), 99))
    pino = mais(cil(3.6, y + 4, topo + .6, (z, x), "y", 32), cone(1.6, y - .5, 5.4, y + 6, (z, x), "y", 32)); s = 1.0
    menos(pino, caixa(x - s, x + s, y - 3, y + 7.5, z - 9, z + 9)); menos(pino, caixa(x - 9, x + 9, y - 3, y + 5, z - s * .8, z + s * .8)); return torre, pino


def tela_e_moldura():
    """Tela perfurada em colmeia (passo de 3,6 mm, lido na foto por análise de frequência; o furo é largo por fora, onde só se vê a trama, e menor por dentro), moldura com cinco línguas."""
    p = 3.6; d = (3.2 / 2, 1.85 / 2); PONTA = (4.2, 6.5); L = xz(abertura(1.7, *PONTA)); xs = np.arange(L[:, 0].min(), L[:, 0].max(), p); cel = []
    for j, z in enumerate(np.arange(L[:, 1].min(), L[:, 1].max(), p * 3 ** .5 / 2)):
        for x in xs + (p / 2 if j % 2 else 0): cel.append((round(x, 4), round(z, 4)))
    cel = np.array(cel); cel = cel[dentro(cel, L)]; ang = np.radians(np.arange(30, 390, 60)); V, ix, F = [], {}, []
    def v(x, z, y):                                                                                     # vértice pela posição na rede, para células vizinhas dividirem o canto
        k = (round((x - xs[0]) / .06), round((z - L[:, 1].min()) / .06), y)
        if k not in ix: ix[k] = len(V); V.append((x, z, y))
        return ix[k]
    for x, z in cel:
        o = [[v(x + p / np.sqrt(3) * np.cos(a), z + p / np.sqrt(3) * np.sin(a), y) for a in ang] for y in (0, 1)]; f = [[v(x + d[y] * 1.06 * np.cos(a), z + d[y] * 1.06 * np.sin(a), y) for a in ang] for y in (0, 1)]
        for i in range(6):
            q = (i + 1) % 6; F += [[o[0][i], o[0][q], f[0][q], f[0][i]], [o[1][q], o[1][i], f[1][i], f[1][q]], [f[0][i], f[0][q], f[1][q], f[1][i]]]
    cont = {}
    for f in F:
        for a, b in zip(f, f[1:] + f[:1]): cont[(a, b)] = 1
    K = list(ix)
    for a, b in [e for e in cont if (e[1], e[0]) not in cont and K[e[0]][2] == 0 and K[e[1]][2] == 0]: F.append([b, a, ix[(*K[a][:2], 1)], ix[(*K[b][:2], 1)]])
    P = np.array(V, float); y = sup_tela(P[:, :2]) - FUNDO - .1 - 1.5 * P[:, 2]; tela = malha([(a, b, c) for a, b, c in zip(P[:, 0], y, P[:, 1])], F)
    # moldura: perfil arredondado que corre em volta, colado atrás da tela
    dentro_, fora_ = abertura(.5, *PONTA), abertura(3.6, *PONTA); n = 150; re = lambda C: np.stack([np.interp(np.linspace(0, len(C), n, endpoint=False), np.arange(len(C) + 1), np.r_[C[:, k], C[0, k]]) for k in range(3)], 1); a, b = xz(re(dentro_)), xz(re(fora_))
    V, F = [], []; perfil = ((0, 1.45), (0, 2.6), (.12, 3.0), (.8, 3.0), (.94, 2.5), (1, 1.6), (1, .2), (.62, .2), (.62, 1.45)); m = len(perfil)
    for u, h in perfil: q = a + (b - a) * u; V += [(x, s, z) for (x, z), s in zip(q, sup_tela(q) - FUNDO - h)]
    for k in range(m):
        for i in range(n): F.append([k * n + i, k * n + (i + 1) % n, (k + 1) % m * n + (i + 1) % n, (k + 1) % m * n + i])
    mold = malha(V, F); y0 = {}
    for x, z in FUROS_TELA:
        s = float(sup_tela([(x, z)])[0]) - FUNDO - 1.2; perto_ = xz(fora_)[np.linalg.norm(xz(fora_) - (x, z), axis=1).argmin()]; d_ = unit(R_(x, z) - perto_) if x > -200 else unit(R_(-.72, .69)); perto_ = perto_ if x > -200 else R_(x, z) - d_ * np.linalg.norm(R_(x, z) - perto_); y0[(x, z)] = s; p0 = perto_ - d_ * 1.8
        nn = R_(-d_[1], d_[0]) * 4.9; ar = [(x + 4.9 * np.cos(t), z + 4.9 * np.sin(t)) for t in np.arctan2(d_[1], d_[0]) + np.radians(np.linspace(-90, 90, 13))]
        mais(mold, placa([tuple(p0 - nn), *ar, tuple(p0 + nn)], s - 2.0, s))
    return tela, mold, y0


def orelhas(o):
    """Orelha de cima: caixinha aberta sobre a aba, com dois reforços; a de baixo: chapa no plano da aba."""
    chapa = placa(casco([(0, 0, 9.3), (-9, -9.5, 2), (8.5, -9.5, 2.4)], 40), -1.2, 1.4); parede = placa([(-11, -11.8), (10.9, -11.8), (10.9, -9.2), (-11, -9.2)], -1.2, 13.4)
    ref = [prisma([(5, -10), (15, -10), (13, -18.5), (12, -18.5)], x - .8, x + .8, "x") for x in (-9.8, 9.7)]
    lad = [prisma([(-1.2, -10.5), (13, -10.5), (13, -6), (-1.2, 2)], x - .9, x + .9, "x") for x in (-9.9, 9.8)]
    junta(o, mais(chapa, parede, *ref, *lad)); menos(o, cil(5.15, -4, 6, (0, 0), "y", 36))
    x, y, z = ORELHA; b = placa(casco([(x, z, 9.6), (-130, -136.5, 2), (-149, -115, 2)], 40), y - 1.3, y + 1.3); junta(o, b); menos(o, cil(5.15, y - 4, y + 4, (z, x), "y", 36))

    x, y, z = FL[-1] + R_(-1.2, 0, 1.2); junta(o, placa(casco([(x, z, 2.2), (x + 1.6, z + .9, 1.7)], 28), y - 4.6, y - .8))                    # dentinho na ponta de baixo do lábio

c = casca(); print("casca", abertas(c), sum(len(p.vertices) - 2 for p in c.data.polygons))
if "depurar" in sys.argv:
    bm = bmesh.new(); bm.from_mesh(c.data); bm.faces.ensure_lookup_table(); tr = BVHTree.FromBMesh(bm); pr = [(a, b) for a, b in tr.overlap(tr) if a < b and not {v.index for v in bm.faces[a].verts} & {v.index for v in bm.faces[b].verts}]
    ps = np.array([bm.faces[a].calc_center_median()[:] for a, b in pr] or [(0, 0, 0)]); print("CRUZA", len(pr)); np.savez(SAIDA + ".m.npz", v=np.array([v.co[:] for v in bm.verts]), t=np.array([[v.index for v in f.verts[:3]] for f in bm.faces] + [[f.verts[0].index, f.verts[2].index, f.verts[3].index] for f in bm.faces if len(f.verts) == 4])); print(sorted({tuple(np.round(p).astype(int).tolist()) for p in ps})[::17])
if "so" not in sys.argv:
    bm = bmesh.new(); bm.from_mesh(c.data); arv = BVHTree.FromBMesh(bm); bm.free(); tela, mold, y0 = tela_e_moldura(); orelhas(c); paraf = []
    for (x, z), s in y0.items():
        junta(c, assenta(arv, cone(4.6, s + .05, 5.4, s + 14, (z, x), "y", 24), s + 14, 1.1))
        cab = mais(cone(2.9, s - 4.3, 3.5, s - 3.3, (z, x), "y", 28), cil(3.5, s - 3.35, s - 1.95, (z, x), "y", 28)); paraf.append(menos(cab, caixa(x - 1.9, x + 1.9, s - 5, s - 3.3, z - .45, z + .45), caixa(x - .45, x + .45, s - 5, s - 3.3, z - 1.9, z + 1.9)))
    pinos = []
    for p in (N1, N2):
        t, q = fecho(p, arv, p is N1); junta(c, t); pinos.append(q)
    # réguas de encosto em volta da abertura
    L = abertura(4.6); tt = np.roll(xz(L), -1, 0) - np.roll(xz(L), 1, 0)
    for alvo in ((-27, -72), (-128, 8), (-165, 32), (-60, -110), (-150, -45)):
        i = np.linalg.norm(xz(L) - alvo, axis=1).argmin(); a, b = L[(i - 2) % len(L)], L[(i + 2) % len(L)]; w = unit(R_(-(b - a)[2], (b - a)[0])) * .6; yc = min(dentro_da_casca(arv, *xz(a)), dentro_da_casca(arv, *xz(b)))
        junta(c, placa([tuple(xz(a) - w), tuple(xz(b) - w), tuple(xz(b) + w), tuple(xz(a) + w)], yc - 2.6, yc + 1))
    pronta(tela, "tela"); aplicar(mold, "WELD", merge_threshold=.03); pronta(mold, "moldura"); pronta(mais(*paraf), "parafusos"); pronta(mais(*pinos), "pinos")
if "depurar" not in sys.argv: pronta(c, "casca")
else: c.name = c.data.name = "casca"; PECAS.append(c)
# da peça para a moto: giro que leva os quatro cantos da tela aos lidos nas fotos da moto inteira
Pq = R_(MU[0], CD[-1], ML[0], MU[-1]); ca, cb = Pq.mean(0), REDE.mean(0); U, _, Vt = np.linalg.svd((Pq - ca).T @ (REDE - cb)); Rm = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T; org = cb - Rm @ ca
print("ORIGEM na moto (m)", (org / 1000).round(4), "giro", Rm.round(4).tolist(), "resto mm", np.linalg.norm((Pq - ca) @ Rm.T - (REDE - cb), axis=1).round(1))
for ob in PECAS:
    aplicar(ob, "TRIANGULATE")                                                      # antes de espelhar, para os dois lados saírem com os mesmos triângulos
    ob.data.transform(Matrix(Rm.tolist()).to_4x4())
    if LADO == "d": ob.data.transform(Matrix.Diagonal((1, -1, 1, 1))); ob.data.flip_normals()
exportar(SAIDA, REL, ["escala (tela lida nas fotos da moto inteira)", "espessura da casca (2,5 mm; de 2 a 3)", "raio das quinas", "altura das torres, dos pinos e das réguas de dentro", "perfil da moldura e espessura da tela", "furos das orelhas (10,3 mm pela foto)"])
j = json.load(open(REL)); j["origem_na_moto_m"] = [round(v / 1000, 4) for v in org * (1, 1 if LADO == "e" else -1, 1)]; j["giro_da_peca_para_a_moto"] = Rm.round(5).tolist(); json.dump(j, open(REL, "w"), indent=1, ensure_ascii=False)
