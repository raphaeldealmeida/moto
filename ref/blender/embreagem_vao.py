"""O vão entre os braços do cubo e a torre do platô que passa por ele (P114 e P118): os mesmos ângulos de `vaoEm` e `torreEm`, em lab/src/pecas/embreagem.ts.

Usam: embreagem_ug2.py (cubo) e embreagem_plato_ug2.py (platô). lab/test/embreagem3d.test.ts confere que as malhas cabem no modelo simples.
Alturas em mm (s, do plano da engrenagem primária para fora do motor); ângulos em radianos, de x para z da moto.
"""
import math

G = math.pi / 180
MEIA_JANELA, MEIA_TORRE = 25 * G, 23 * G
torre = lambda k: math.pi / 2 + k * 2 * math.pi / 3
# As rampas (P118): os dois lados inclinam para o mesmo lado, como uma rosca curta; adiantar a torre no giro do cubo (ângulo crescendo) a leva para fora, e aperta.
# AVANCO (mm por radiano) é suposto: a foto da N250 mostra a inclinação, mas não dá o ângulo.
AVANCO, PE, MEIO, TOPO, ALTO, DESVIO = 70, 24, 29.5, 35, 46, -3.5 * G
inclina = lambda s: (s - MEIO) / AVANCO
vao_em = lambda k, s: tuple(torre(k) + DESVIO + inclina(min(TOPO, max(PE, s))) + lado * MEIA_JANELA for lado in (-1, 1))
torre_em = lambda k, s: (torre(k) + DESVIO - MEIA_TORRE + inclina(min(s, ALTO)), torre(k) + DESVIO + MEIA_TORRE + inclina(min(s, TOPO)))


def setor(r0, r1, a0, a1, canto, n=18, nc=6):
    """Setor de coroa entre os ângulos a0 e a1 (rad), com os quatro cantos arredondados (mm)."""
    pol = lambda r, a: (r * math.cos(a), r * math.sin(a)); pts = []
    for r, s in ((r1, 1), (r0, -1)):
        cc = r - s * canto; da = canto / cc; ini, fim = (a0 + da, a1 - da) if s > 0 else (a1 - da, a0 + da); base = 0 if s > 0 else math.pi
        quina = lambda a, de: [(pol(cc, a)[0] + canto * math.cos(a + base + de + math.pi / 2 * i / nc), pol(cc, a)[1] + canto * math.sin(a + base + de + math.pi / 2 * i / nc)) for i in range(nc + 1)]
        pts += quina(ini, -math.pi / 2) + [pol(r, ini + (fim - ini) * i / n) for i in range(1, n)] + quina(fim, 0)
    return pts
