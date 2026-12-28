"""P73.1 · Costas do espelho da UG2: carcaça de face quase plana com chanfro na borda e braço trapezoidal encaixado numa cava, com sulco em três lados.

Forma lida nas três fotos do anúncio JL231601 (espelho direito), postas na escala do modelo pelos cantos da carcaça (semelhança, erro de até 6 mm).
Nenhuma cota medida: nível A. Metros, no referencial da moto; x cresce para a frente (as costas do espelho olham para a frente).
"""
import math

import bpy
import numpy as np
from mathutils import Vector

from casca_ug2_pecas import R, bvh, catmull, loft, tubo

GIRO = -0.28                                                            # a carcaça gira para dentro: x muda com y
CONTORNO = [(.289, 1.199), (.342, 1.234), (.414, 1.217), (.4235, 1.203), (.4245, 1.167), (.404, 1.156), (.308, 1.148), (.296, 1.166)]
CAVA = [(.3912, 1.1738), (.3745, 1.1975), (.3060, 1.2028), (.3125, 1.1655)]                # termina por baixo do braço, para o sulco sumir ali


def corta(A, B):
    """Sólido A menos o sólido B."""
    obs = []
    for V, F in (A, B):
        m = bpy.data.meshes.new("corte"); m.from_pydata([tuple(v) for v in V], [], [list(f) for f in F]); m.update()
        o = bpy.data.objects.new("corte", m); bpy.context.scene.collection.objects.link(o); obs.append(o)
    md = obs[0].modifiers.new("b", "BOOLEAN"); md.operation = "DIFFERENCE"; md.solver = "EXACT"; md.object = obs[1]
    ev = obs[0].evaluated_get(bpy.context.evaluated_depsgraph_get()); m = ev.to_mesh()
    r = np.array([v.co for v in m.vertices]), [list(p.vertices) for p in m.polygons]; ev.to_mesh_clear()
    for o in obs:
        bpy.data.meshes.remove(o.data)
    return r


def carcaca(f, c):
    """Anéis do contorno, da borda do vidro ao meio das costas: parede, chanfro largo e face quase plana."""
    an = lambda x, k: [R(x + (a - c[0]) * GIRO * k, c[0] + (a - c[0]) * k, c[1] + (b - c[1]) * k) for a, b in f]
    return loft([an(*q) for q in ((.9195, .955), (.9200, .985), (.9225, 1.0), (.9285, .990), (.9315, .978), (.9425, .850), (.9443, .815), (.9450, .780), (.9466, .420), (.9470, .08))])


def braco(face):
    """Seções da ponta (caixa de cantos vivos, rente à face) até a gola (redonda, saltada). Cada linha: lado de fora, lado de dentro, salto sobre a face, meia espessura, expoente da superelipse."""
    A, B = R(.3857, 1.1764), R(.3728, 1.1940); ao = R(-.93, -.12); bo = R(-.93, .20); u = (B - A) / np.linalg.norm(B - A)       # ponta e direções das duas laterais
    S = [(A + ao * d + u * i, B + bo * d - u * i, s, .0072, 7) for d, i, s in ((0, .0075, -.0026), (.0009, .0046, -.0013), (.0026, .0020, -.0004), (.0060, .0003, 0))]
    S += [(R(.3510, 1.1713), R(.3405, 1.1988), .0022, .0095, 5.5), (R(.3300, 1.1682), R(.3220, 1.2012), .0052, .0125, 4), (R(.3125, 1.1645), R(.3060, 1.2030), .0085, .0155, 3),
          (R(.3000, 1.1584), R(.2905, 1.1945), .0100, .0168, 2.4), (R(.2888, 1.1521), R(.2736, 1.1825), .0107, .0166, 2)]
    T = catmull(np.array([[*a, *b, s, p, m] for a, b, s, p, m in S]), 46); out = []
    for ay, az, by, bz, s, p, m in T:
        cy, cz = (ay + by) / 2, (az + bz) / 2; q = []
        for g in np.linspace(0, 2 * math.pi, 40, endpoint=False):
            co, se = math.cos(g), math.sin(g); e = lambda t: math.copysign(abs(t) ** (2 / m), t); y, z = cy + (by - ay) / 2 * e(co), cz + (bz - az) / 2 * e(co)
            q.append(R(face(y) + s - p + p * e(se), y, z))
        out.append(q)
    return loft(out)


def costas(arredonda):
    """(carcaça com a cava, braço com a fenda da trava, fundo escuro da cava), do lado esquerdo. O fundo é escuro porque a página não faz a sombra do sulco."""
    f = arredonda(CONTORNO, .014, 6); c = R(np.mean([a for a, _ in f]), np.mean([b for _, b in f]))
    face = lambda y: .9458 + (y - c[0]) * GIRO
    cv = arredonda(CAVA, .010, 6); cava = loft([[R(face(a) + h, a, b) for a, b in cv] for h in (-.0055, .0300)])
    B = braco(face); arv = bvh([B]); fenda = []
    for y, z in catmull(R((.2885, 1.1752), (.2935, 1.1765), (.2958, 1.1795), (.2925, 1.1915)), 16):                  # fenda da trava, junto da gola
        h = arv.ray_cast(Vector((1.2, y, z)), Vector((-1, 0, 0)))[0]
        if h:
            fenda.append(np.array(h))
    fundo = R(*[R(face(a) - .0050, a, b) for a, b in cv]); fundo = fundo.mean(0) + (fundo - fundo.mean(0)) * .995
    return corta(carcaca(f, c), cava), corta(B, tubo(fenda, .0009, 8)), (fundo, [list(range(len(fundo)))])
