"""Borracha do amortecedor da coroa, JL131232 (ficha p36.6), v8: UM segmento traçado sobre a foto e repetido 6 vezes.

Uso: blender -b --python ref/blender/borracha_coroa.py -- <saida.glb> <relatorio.json>

Como foi feito (20/12/2026, método combinado com o dono: "seguir com o traçado por segmento"):
1. A foto de cima JL131232-ml-1 foi reamostrada numa grade de 5 px/mm (centro da peça no centro, raio externo = 71,5 mm,
   que é o percentil 99,5 da distância ao centro na máscara) e ampliada com grade de 5 mm: `ref/blender/alinha_foto.py`.
2. Os vértices do segmento do topo (um "V": bloco com furo, parede em U, bloco da gravação) foram lidos nessa grade, à mão,
   em milímetros, com X para a direita e Y para cima (ver SEGMENTO). Contorno limpo: sem serrilhado e sem recortar a foto.
3. Alturas por região: corpo na altura toda; a parede em U (Y < 37 mm) a 72 % da altura; lingueta em ponte, em trapézio.
4. O segmento é repetido a cada 60°. Os segmentos NÃO se tocam (a folga entre vizinhos vem da própria foto, ~3,4 mm);
   só a lingueta liga um ao outro. Sem anel maciço, sem aba de baixo.

Medidas ESTIMADAS: o raio externo vem da escala da foto (71,5 mm); a altura (32 mm) vem da foto de lado da Stock Nuts
(0,23 do diâmetro); a altura da parede em U (72 %) e a profundidade de furo e rebaixo são suposições; nada medido.
Referencial do modelo: ISO, eixo de giro em y, face de cima (linguetas, furos) em +y. A foto é vista de cima: ponto da foto
(X, Y) vira o ponto do modelo (x, z) = (X, -Y).
"""
import json
import math
import sys

import bmesh
import bpy

args = sys.argv[sys.argv.index("--") + 1:]
saida, relatorio = args[:2]
SOLO = len(args) > 2 and args[2] == "solo"      # só um segmento, sem linguetas: para conferir o segmento sozinho contra a foto
H = 0.032
H_PAREDE = 0.72 * H
NP = 6
# Segmento do topo, em mm (X direita, Y cima), lido na foto alinhada; sentido horário na imagem.
SEGMENTO = [(-35.5, 59.5), (-30, 61), (-14, 59), (-11.5, 56), (-9.5, 47), (-9.2, 34), (3.5, 34.5), (0.5, 50), (0, 61.2), (8, 64),
            (16, 68), (21, 64), (21.5, 60), (20, 55), (17, 45), (14.5, 38), (14, 30), (12, 25), (6, 23), (-10, 22.5), (-16, 24),
            (-19.5, 28.5), (-24, 35), (-30, 41), (-35, 47)]
PAREDE_U = [(-23, 37), (16.5, 37), (16.5, 15), (-23, 15)]    # abaixo de Y = 37 mm: parede em U (mais baixa)
FURO = (-19.5, 53.0)                                          # centro do furo (mm)
FENDA_ANG = 127.25                                            # ângulo (graus, na foto) do meio da fenda à esquerda do segmento
LING_R = 0.048                                                # raio do centro da lingueta (m)
TAB_TOPO, TAB_BASE, TAB_ALT, TAB_RAD = 0.014, 0.022, 0.005, 0.013

bpy.ops.wm.read_factory_settings(use_empty=True)


def gira(p, graus):
    a = math.radians(graus)
    return (p[0] * math.cos(a) - p[1] * math.sin(a), p[0] * math.sin(a) + p[1] * math.cos(a))


def arredonda(pts, d=1.6, passos=3):
    """Raio fixo nos cantos do contorno (mm): corta cada vértice a no máximo d mm (ou 35 % do lado menor) e põe um arco."""
    n = len(pts); out = []
    for i in range(n):
        a, b, c = pts[i - 1], pts[i], pts[(i + 1) % n]
        ab = math.hypot(b[0] - a[0], b[1] - a[1]); bc = math.hypot(c[0] - b[0], c[1] - b[1])
        di = min(d, 0.35 * ab, 0.35 * bc)
        p0 = (b[0] + (a[0] - b[0]) * di / ab, b[1] + (a[1] - b[1]) * di / ab)
        p2 = (b[0] + (c[0] - b[0]) * di / bc, b[1] + (c[1] - b[1]) * di / bc)
        for s in range(passos + 1):
            u = s / passos
            out.append(((1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * b[0] + u * u * p2[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * b[1] + u * u * p2[1]))
    return out


def modelo(p):
    """Ponto da foto em mm → ponto do plano xz do modelo em metros."""
    return (p[0] / 1000, -p[1] / 1000)


def prisma(nome, pontos, y0, y1):
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    vb = [bm.verts.new((x, y0, z)) for x, z in pontos]; vt = [bm.verts.new((x, y1, z)) for x, z in pontos]
    bm.faces.new(vb[::-1]); bm.faces.new(vt)
    for i in range(len(pontos)):
        j = (i + 1) % len(pontos)
        bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    return ob


def tronco(nome, a0, r0, r1, perfil):
    """Prisma de perfil (t, y) extrudado no raio de r0 a r1, orientado pelo ângulo a0 do modelo (t = tangente)."""
    ur = (math.cos(a0), math.sin(a0)); ut = (-math.sin(a0), math.cos(a0))
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    P = lambda r, t, y: bm.verts.new((ur[0] * r + ut[0] * t, y, ur[1] * r + ut[1] * t))
    a = [P(r0, t, y) for t, y in perfil]; b = [P(r1, t, y) for t, y in perfil]
    bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(len(perfil)):
        j = (i + 1) % len(perfil)
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    return ob


def aplicar(ob, nome, tipo, **kw):
    m = ob.modifiers.new(nome, tipo)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=m.name)


def booleano(alvo, ferramenta, op):
    aplicar(alvo, "b", "BOOLEAN", operation=op, object=ferramenta, solver="EXACT")
    bpy.data.objects.remove(ferramenta)


segmentos = []
for k in range(1 if SOLO else NP):
    g = 60.0 * k
    seg = prisma(f"seg{k}", [modelo(gira(p, g)) for p in arredonda(SEGMENTO)], -H / 2, H / 2)
    # Parede em U mais baixa: tira o alto da região de baixo do segmento.
    booleano(seg, prisma(f"u{k}", [modelo(gira(p, g)) for p in PAREDE_U], -H / 2 + H_PAREDE, H), "DIFFERENCE")
    # Furo cego com rebaixo no bloco de cima-esquerda.
    fx, fz = modelo(gira(FURO, g))
    for raio, prof in ((0.0030, 0.014), (0.0048, 0.0024)):
        bpy.ops.mesh.primitive_cylinder_add(radius=raio, depth=prof * 2, location=(fx, H / 2, fz), rotation=(math.pi / 2, 0, 0))
        booleano(seg, bpy.context.active_object, "DIFFERENCE")
    segmentos.append(seg)

peca = segmentos[0]
for s in segmentos[1:]:
    booleano(peca, s, "UNION")      # os segmentos não se tocam: isto só junta as malhas num objeto

# Linguetas em ponte sobre cada fenda: topo quase quadrado, laterais em rampa até o corpo (trapézio).
perfil = [(-TAB_BASE / 2, H / 2 - 0.003), (TAB_BASE / 2, H / 2 - 0.003), (TAB_BASE / 2, H / 2), (TAB_TOPO / 2, H / 2 + TAB_ALT),
          (-TAB_TOPO / 2, H / 2 + TAB_ALT), (-TAB_BASE / 2, H / 2)]
for k in range(0 if SOLO else NP):
    a0 = -math.radians(FENDA_ANG + 60.0 * k)       # foto → modelo: ângulo muda de sinal
    booleano(peca, tronco(f"ling{k}", a0, LING_R - TAB_RAD / 2, LING_R + TAB_RAD / 2, perfil), "UNION")

peca.name = "borracha_JL131232"
bpy.context.view_layer.objects.active = peca
aplicar(peca, "arred", "BEVEL", width=0.0016, segments=3, limit_method="ANGLE", angle_limit=math.radians(50))   # borda de cima arredondada, como a borracha moldada
bpy.ops.object.shade_auto_smooth(angle=math.radians(35)) if hasattr(bpy.ops.object, "shade_auto_smooth") else bpy.ops.object.shade_smooth()
mat = bpy.data.materials.new("borracha"); mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.09, 0.095, 0.105, 1); bsdf.inputs["Roughness"].default_value = 0.85
peca.data.materials.append(mat)
print("altura_mm", round(peca.dimensions[1] * 1000, 1), "x", round(peca.dimensions[0] * 1000, 1), "z", round(peca.dimensions[2] * 1000, 1))
assert peca.dimensions[1] < H + TAB_ALT + 0.001, "altura fora do esperado"
tri = sum(len(p.vertices) - 2 for p in peca.data.polygons)
bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True)
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from facetas import alisa; alisa(saida)      # sem janela, shade_auto_smooth não chega ao arquivo (P93)
json.dump({"versao": "v8 segmento traçado", "triangulos": tri, "H_mm": H * 1000, "suposicoes": ["parede em U a 72 % da altura", "profundidade de furo e rebaixo", "face de baixo plana", "raio externo da escala da foto (71,5 mm)", "altura da foto de lado"]},
          open(relatorio, "w"), indent=1)
print("OK", tri)
