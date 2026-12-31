"""Sólidos fechados para os mecanismos vivos (P38): prismas, cones, cascos, booleanas e exportação de várias peças num GLB.

Trabalha em mm no referencial (X, Y, Z) da peça e exporta em m, sem trocar eixos (a página orienta).
Todo sólido sai fechado: o corte da página pinta o avesso da casca, e malha aberta deixaria buraco na seção.
"""
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from facetas import alisa

PECAS = []
DEPURAR = "depurar" in __import__("sys").argv      # diz em que operação a malha abriu


def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True); PECAS.clear()


def malha(verts, faces):
    me = bpy.data.meshes.new("s"); bm = bmesh.new()
    vs = [bm.verts.new(v) for v in verts]
    for f in faces:
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("s", me); bpy.context.collection.objects.link(ob)
    return ob


def solido(aneis, eixo="z"):
    """Entre contornos de mesmo número de pontos [(contorno, altura), ...]. eixo z: contorno (x, y); x: (y, z); y: (z, x)."""
    p = {"z": lambda a, b, h: (a, b, h), "x": lambda a, b, h: (h, a, b), "y": lambda a, b, h: (b, h, a)}[eixo]
    n = len(aneis[0][0]); vs = [p(a, b, h) for c, h in aneis for a, b in c]
    fs = [list(range(n)), list(range(len(vs) - n, len(vs)))]
    for k in range(len(aneis) - 1):
        for i in range(n):
            j = (i + 1) % n; fs.append([k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i])
    return malha(vs, fs)


circ = lambda r, c=(0, 0), n=72: [(c[0] + r * math.cos(2 * math.pi * i / n), c[1] + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
prisma = lambda c, h0, h1, eixo="z": solido([(c, h0), (c, h1)], eixo)
cone = lambda r0, h0, r1, h1, c=(0, 0), eixo="z", n=72: solido([(circ(r0, c, n), h0), (circ(r1, c, n), h1)], eixo)
cil = lambda r, h0, h1, c=(0, 0), eixo="z", n=72: cone(r, h0, r, h1, c, eixo, n)
caixa = lambda x0, x1, y0, y1, z0, z1: prisma([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1)


def casco(circulos, n=48):
    """Contorno convexo em volta de círculos [(x, y, r), ...]."""
    ps = sorted({(round(p[0], 6), round(p[1], 6)) for x, y, r in circulos for p in circ(r, (x, y), n)})
    v = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    def meio(q):
        s = []
        for p in q:
            while len(s) > 1 and v(s[-2], s[-1], p) <= 1e-9:
                s.pop()
            s.append(p)
        return s[:-1]
    return meio(ps) + meio(ps[::-1])


def anel(circulos, n=72):
    """O mesmo casco com `n` pontos em ângulos iguais: camadas de tamanhos diferentes casam ponto a ponto num `solido`."""
    P = casco(circulos, 96); cx, cy = sum(x for x, _ in P) / len(P), sum(y for _, y in P) / len(P); out = []
    for i in range(n):
        a = 2 * math.pi * i / n; dx, dy = math.cos(a), math.sin(a)
        for (x0, y0), (x1, y1) in zip(P, P[1:] + P[:1]):
            ex, ey = x1 - x0, y1 - y0; d = dx * ey - dy * ex
            if abs(d) < 1e-12:
                continue
            s = ((x0 - cx) * ey - (y0 - cy) * ex) / d; u = ((x0 - cx) * dy - (y0 - cy) * dx) / d
            if s > 0 and -1e-9 <= u <= 1 + 1e-9:
                out.append((cx + s * dx, cy + s * dy)); break
    return out


def ligar(a, b, r, n=24):
    """Cilindro entre dois pontos quaisquer."""
    a, b = Vector(a), Vector(b); ob = cil(r, 0, (b - a).length, n=n)
    ob.data.transform(Matrix.Translation(a) @ (b - a).to_track_quat("Z", "Y").to_matrix().to_4x4()); return ob


def esfera(r, c):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=r, location=c); ob = bpy.context.active_object
    bpy.ops.object.transform_apply(); return ob


def tubo(pontos, r, n=12):
    """Arame que passa pelos pontos, com pontas fechadas."""
    P = [Vector(p) for p in pontos]; aneis = []; up = None
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        e = (up - d * up.dot(d)).normalized() if up else d.orthogonal().normalized()
        up = e; f = d.cross(e)
        aneis.append([p + e * r * math.cos(2 * math.pi * k / n) + f * r * math.sin(2 * math.pi * k / n) for k in range(n)])
    vs = [v for a in aneis for v in a]; fs = [list(range(n)), list(range(len(vs) - n, len(vs)))]
    for k in range(len(P) - 1):
        for i in range(n):
            j = (i + 1) % n; fs.append([k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i])
    return malha(vs, fs)


def aplicar(ob, tipo, **kw):
    m = ob.modifiers.new("m", tipo)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=m.name)


def _op(a, outros, tipo):
    for b in outros:
        v = volume(a)
        aplicar(a, "BOOLEAN", operation=tipo, object=b, solver="EXACT"); bpy.data.objects.remove(b)
        assert volume(a) > (0.98 if tipo == "UNION" else 0.02) * v, f"booleana falhou calada: {tipo} levou {v:.0f} mm³ a {volume(a):.0f}"
        if DEPURAR:
            import traceback; print("VOL", traceback.extract_stack()[-3].lineno, tipo, round(volume(a)))
        if DEPURAR and abertas(a):
            import traceback; q = traceback.extract_stack()[-3]; print("ABERTA", q.lineno, tipo, abertas(a), [tuple(round(x, 1) for x in e.verts[0].co) for e in _ruins(a)[:3]])
    return a


mais = lambda a, *b: _op(a, b, "UNION")
menos = lambda a, *b: _op(a, b, "DIFFERENCE")
comum = lambda a, *b: _op(a, b, "INTERSECT")


def copia(ob):
    o = ob.copy(); o.data = ob.data.copy(); bpy.context.collection.objects.link(o); return o


def fundido(ob, voxel=0.6, suaviza=6, triangulos=9000):
    """Aspecto de peça fundida: refaz a casca em grade fina, amacia as quinas (vivas viram raio) e alivia a malha. Furos usinados: cortar depois."""
    aplicar(ob, "REMESH", mode="VOXEL", voxel_size=voxel, adaptivity=0)
    aplicar(ob, "SMOOTH", factor=0.5, iterations=suaviza)
    n = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if n > triangulos:
        aplicar(ob, "DECIMATE", ratio=triangulos / n)
    assert abertas(ob) == 0, "fundido abriu a malha"
    return ob


def _ruins(ob):
    global _bm; _bm = bmesh.new(); _bm.from_mesh(ob.data); return [e for e in _bm.edges if not e.is_manifold]


def volume(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data); v = bm.calc_volume(signed=True); bm.free(); return v


def abertas(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data); n = sum(1 for e in bm.edges if not e.is_manifold); bm.free(); return n


def pronta(ob, nome, bisel=0.0, angulo=50, segmentos=3):
    """Quina quebrada, normais e nome final. Recusa malha aberta."""
    antes = copia(ob)
    for peso in (0.005, 0.02, 0.0005):                       # quina quebrada pode abrir a malha: tenta mais fina até fechar
        for k in ((1, 0.7, 0.45, 0.25, 0) if bisel else (0,)):
            velha = ob.data; ob.data = antes.data.copy(); bpy.data.meshes.remove(velha)
            aplicar(ob, "WELD", merge_threshold=peso)
            if k:
                aplicar(ob, "BEVEL", width=bisel * k, segments=segmentos, limit_method="ANGLE", angle_limit=math.radians(angulo), use_clamp_overlap=True)
            if abertas(ob) == 0:
                break
        if abertas(ob) == 0:
            break
    bpy.data.objects.remove(antes)
    if bisel and (k < 1 or peso != 0.005):
        print("QUINA", nome, bisel * k, peso)
    assert abertas(ob) == 0, f"{nome}: {abertas(ob)} arestas abertas em {[[tuple(round(x, 2) for x in v.co) for v in e.verts] + [len(e.link_faces)] for e in _ruins(ob)[:4]]}"
    ob.name = ob.data.name = nome
    PECAS.append(ob); return ob


def exportar(saida, relatorio, suposicoes):
    rel = {}
    bpy.ops.object.select_all(action="DESELECT")
    for ob in PECAS:
        ob.data.transform(Matrix.Scale(0.001, 4)); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        ob.data.materials.clear()
    bpy.ops.object.shade_auto_smooth(angle=math.radians(32)) if hasattr(bpy.ops.object, "shade_auto_smooth") else bpy.ops.object.shade_smooth()
    for ob in PECAS:
        rel[ob.name] = {"triangulos": sum(len(p.vertices) - 2 for p in ob.data.polygons), "dimensoes_mm": [round(d * 1000, 1) for d in ob.dimensions]}
    bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True, use_selection=True, export_yup=False)
    alisa(saida)                                    # sem janela, shade_auto_smooth não chega ao arquivo (P93)
    json.dump({"pecas": rel, "suposicoes": suposicoes}, open(relatorio, "w"), indent=1, ensure_ascii=False)
    print("OK", {k: v["triangulos"] for k, v in rel.items()})
