"""P131 · O esticador da corrente como sólido fechado: o contorno e os riscos de esticador_corrente.py, com chapa, garra dobrada, números e letra.

Conferir sozinho: blender -b --python ref/blender/esticador_solido.py -- <saida.glb> <relatorio.json>   (os dois lados, com o furo na origem)
Milímetros; X para a frente, Y para a esquerda, Z para cima, no referencial do braço. Supostos: escala, espessura, fundura e altura do relevo, e a garra dobrar para fora.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solidos import *  # noqa: E402,F403
import esticador_corrente as ec  # noqa: E402

GIRO = -ec.grau(ec.MARCA)                                               # virado para o risco MARCA apontar para o pino, à frente
FORA = [(x * 1000, z * 1000) for x, z in ec.gira(ec.contorno(onda=ec.onda_funda, passo=ec.PASSO / 6, entre=3), GIRO)]
RELEVO, FUNDO = .4, .6


def pino(r):
    """Distância (mm) do eixo ao centro de um pino de raio r encostado na borda."""
    return 1000 * ec.pino([(x / 1000, z / 1000) for x, z in FORA], r / 1000)


def texto(t, alto, centro, g, s):
    """Algarismos em relevo na face de fora: o alto aponta para longe do furo na direção g, e se leem de fora, dos dois lados da moto."""
    cu = bpy.data.curves.new("t", "FONT"); cu.body = t; cu.size = alto / .69; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.resolution_u = 2; cu.extrude = RELEVO; cu.offset = .11
    o = bpy.data.objects.new("t", cu); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o)
    a = math.radians(g); up = Vector((math.cos(a), 0, math.sin(a))); fora = Vector((0, s, 0)); d = up.cross(fora)
    me.transform(Matrix([[d[k], up[k], fora[k], centro[k]] for k in range(3)] + [[0, 0, 0, 1]]))
    o = bpy.data.objects.new("t", me); bpy.context.collection.objects.link(o); aplicar(o, "WELD", merge_threshold=.01)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    assert abertas(o) == 0, f"texto {t}: {abertas(o)} arestas abertas"; return o


def peca(s, x0=0.0, y0=0.0, esp=3.5):
    """s = 1 esquerdo (L), -1 direito (R). Furo em (x0, 0); a chapa vai de y0 a y0 + esp para fora."""
    y = lambda a, c: sorted((s * a, s * c)); c0 = Vector((x0, 0, 0)); g0 = math.radians(GIRO); u = Vector((math.cos(g0), 0, math.sin(g0))); w = Vector((-math.sin(g0), 0, math.cos(g0)))
    e = prisma([(z, x + x0) for x, z in FORA], *y(y0, y0 + esp), "y")
    aplicar(e, "BEVEL", width=.45, segments=1, limit_method="ANGLE", angle_limit=math.radians(60), use_clamp_overlap=True)
    menos(e, cil(7.7, *y(y0 - 20, y0 + 20), (0, x0), "y", 64))
    cunhas = []
    for k in range(1, ec.NUMEROS + 1):                                  # riscos em cunha: finos junto do furo, onde se juntam
        a = math.radians(ec.grau(k) + GIRO); fim = 1000 * ec.borda(ec.grau(k)) + .4; t = (-math.sin(a), math.cos(a))
        cunhas.append(prisma([(r * math.sin(a) + h * t[1], x0 + r * math.cos(a) + h * t[0]) for r, h in ((9.2, -.16), (fim, -.34), (fim, .34), (9.2, .16))], *y(y0 + esp - FUNDO, y0 + esp + 1), "y"))
    menos(e, junta(cunhas))
    # Garra: corta a chapa nas duas linhas da dobra e leva para fora o que vem depois delas.
    bm = bmesh.new(); bm.from_mesh(e.data); na = lambda q: (q - c0).dot(w) < -20 and (q - c0).dot(u) > 5
    for d in (6.3, 7.0, 14.5, 15.2):                                       # as de fora seguram o sombreado da dobra, que não escorre pela chapa
        fs = [f for f in bm.faces if any(na(v.co) for v in f.verts)]
        bmesh.ops.bisect_plane(bm, geom=fs + list({x for f in fs for x in f.edges}) + list({v for f in fs for v in f.verts}), plane_co=c0 + u * d, plane_no=u, dist=1e-4)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    for v in bm.verts:
        if (v.co - c0).dot(w) < -20:
            v.co.y += s * 3.2 * min(1, max(0, ((v.co - c0).dot(u) - 7) / 7.5))
    bm.to_mesh(e.data); bm.free()
    letras = []
    for k in range(2, ec.NUMEROS + 1, 2):
        g = ec.grau(k); r = 1000 * ec.borda(g); r -= 4.1 if r < 30 else 5.2; a = math.radians(g + GIRO)
        letras.append(texto(str(k), 2.5 if k < 20 else 2.9, (x0 + r * math.cos(a), s * (y0 + esp), r * math.sin(a)), g + GIRO, s))
    a = math.radians(278 + GIRO); letras.append(texto("L" if s > 0 else "R", 5.6, (x0 + 18.6 * math.cos(a), s * (y0 + esp), 18.6 * math.sin(a)), 90 + GIRO, s))
    return junta([e] + letras)                                          # cada algarismo é um sólido fechado meio enterrado na chapa: a booleana com 44 deles falha calada


def junta(obs):
    """Vários sólidos num objeto só, sem booleana."""
    bm = bmesh.new()
    for o in obs:
        bm.from_mesh(o.data); bpy.data.objects.remove(o)
    me = bpy.data.meshes.new("s"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("s", me); bpy.context.collection.objects.link(o); return o


if __name__ == "__main__":
    SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]; limpar()
    for n, s in (("e", 1), ("d", -1)):
        pronta(peca(s), f"esticador_{n}")
    print("PINO", round(pino(3.6), 2)); exportar(SAIDA, REL, ["escala, espessura, relevo e lado da dobra da garra"]); alisa(SAIDA, -1)
