"""Modelo detalhado da borracha do amortecedor da coroa, JL131232 (ficha p36.6), v4: modelado em 3D por módulo.

v4 (revisão do dono, 20/12/2026): lingueta quase quadrada (era um retângulo largo); pontas vivas como dentes de
engrenagem (entalhe em V e cantos de fora sem arredondar; topo com arredondamento pequeno).

Uso: blender -b --python ref/blender/borracha_coroa.py -- <saida.glb> <relatorio.json>

Feito a partir do inventário da peça escrito por um juiz independente (subagente que só viu as fotos):
6 módulos iguais a cada 60°; cada módulo é um bloco em forma de coração visto de cima (dois lóbulos unidos por fora),
com uma cavidade aberta para o centro entre os lóbulos; módulos vizinhos separados por uma fenda aberta para fora e
ligados por uma parede fina em U no diâmetro interno; uma lingueta saliente no topo, sobre a cavidade, um pouco
deslocada para um lado (a peça tem sentido); um furo cego pequeno num dos lóbulos, perto da borda de fora; topo
arredondado e linha do molde a meia altura (a metade de cima um pouco mais larga).
Medidas ESTIMADAS, nada medido: diâmetro externo 140 mm; interno ÷ externo 0,45; altura ÷ diâmetro 0,23.
Suposições (as fotos não mostram): face de baixo plana; parede em U a 85 % da altura; cavidade passante.
"""
import json
import math
import sys

import bmesh
import bpy

saida, relatorio = sys.argv[sys.argv.index("--") + 1:][:2]
R = 0.070                 # raio externo
RI = 0.45 * R             # raio interno
H = 0.032                 # altura
N = 6
FENDA = 0.006             # largura da fenda entre módulos (m)
PAREDE = 0.09 * R         # espessura radial da parede em U
CAV_L, CAV_R = 0.0085, 0.66 * R   # largura e fundo (raio) da cavidade aberta para o centro
NOTCH, MEIO_V = 0.006, math.radians(7)   # entalhe em V no meio da borda de fora: duas pontas por módulo

bpy.ops.wm.read_factory_settings(use_empty=True)


def prisma(nome, pontos, z0, z1):
    """Prisma de um contorno do plano xz (ISO: x frente, z cima), extrudado ao longo de y (eixo de giro)."""
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    vb = [bm.verts.new((x, z0, z)) for x, z in pontos]; vt = [bm.verts.new((x, z1, z)) for x, z in pontos]
    bm.faces.new(vb[::-1]); bm.faces.new(vt)
    for i in range(len(pontos)):
        j = (i + 1) % len(pontos)
        bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])   # normais para fora, qualquer que seja o sentido do contorno
    bm.normal_update(); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    return ob


def contorno_modulo(a0, encolhe=0.0):
    """Contorno de um módulo em volta do ângulo a0: lados retos paralelos à fenda, borda de fora em coração."""
    meia = math.pi / N - math.asin((FENDA / 2) / (0.75 * R))
    pts = []
    for k in range(25):                                   # borda de fora, de -meia a +meia
        f = -meia + 2 * meia * k / 24
        r = R - encolhe - NOTCH * max(0.0, 1 - abs(f) / MEIO_V)          # V: pontas vivas dos dois lados do entalhe
        r -= 0.0015 * max(0.0, abs(f) / meia - 0.9) / 0.1                  # só um chanfro curto no canto de fora
        pts.append((r * math.cos(a0 + f), r * math.sin(a0 + f)))
    for k in range(9):                                    # borda de dentro (arco no raio interno)
        f = meia - 2 * meia * k / 8
        r = RI + encolhe
        pts.append((r * math.cos(a0 + f), r * math.sin(a0 + f)))
    return pts


def aplicar(ob, nome, tipo, **kw):
    m = ob.modifiers.new(nome, tipo)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=m.name)


def booleano(alvo, ferramenta, op):
    aplicar(alvo, "b", "BOOLEAN", operation=op, object=ferramenta, solver="EXACT")
    bpy.data.objects.remove(ferramenta)


def caixa_local(nome, a0, r_c, t_c, larg_r, larg_t, z0, z1):
    """Caixa orientada pelo raio do ângulo a0: centro no raio r_c, deslocada t_c na tangente."""
    ur = (math.cos(a0), math.sin(a0)); ut = (-math.sin(a0), math.cos(a0))
    pts = []
    for sr, st in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        rr, tt = r_c + sr * larg_r / 2, t_c + st * larg_t / 2
        pts.append((ur[0] * rr + ut[0] * tt, ur[1] * rr + ut[1] * tt))
    return prisma(nome, pts, z0, z1)


modulos = []
for i in range(N):
    a0 = 2 * math.pi * i / N
    # Linha do molde: metade de baixo 0,3 mm mais estreita.
    baixo = prisma(f"m{i}b", contorno_modulo(a0, 0.0003), -H / 2, 0.0)
    cima = prisma(f"m{i}c", contorno_modulo(a0), 0.0, H / 2)
    aplicar(cima, "arred", "BEVEL", width=0.0012, segments=2, limit_method="ANGLE", angle_limit=math.radians(40))
    booleano(cima, baixo, "UNION")
    # Cavidade aberta para o centro, entre os dois lóbulos.
    booleano(cima, caixa_local(f"cav{i}", a0, (RI - 0.004 + CAV_R) / 2, 0, CAV_R - RI + 0.008, CAV_L, -H, H), "DIFFERENCE")
    # Furo cego num lóbulo, perto da borda de fora.
    af = a0 + 0.55 * (math.pi / N)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0032, depth=0.02, location=(0.86 * R * math.cos(af), H / 2, 0.86 * R * math.sin(af)), rotation=(math.pi / 2, 0, 0))
    booleano(cima, bpy.context.active_object, "DIFFERENCE")
    # Lingueta saliente no topo, sobre a cavidade, um pouco para um lado.
    lg = caixa_local(f"ling{i}", a0, 0.60 * R, 0.0, 0.012, 0.0125, H / 2 - 0.004, H / 2 + 0.002)   # quase quadrada
    aplicar(lg, "arred", "BEVEL", width=0.0015, segments=3)
    booleano(cima, lg, "UNION")
    modulos.append(cima)
    # Parede fina em U no diâmetro interno, ligando este módulo ao próximo (atravessa a fenda), 85 % da altura.
    b = a0 + math.pi / N
    arco = [((RI + 0.0004) * math.cos(b + f), (RI + 0.0004) * math.sin(b + f)) for f in [x * math.radians(9) / 6 - math.radians(4.5) for x in range(7)]]
    arco += [((RI + PAREDE) * math.cos(b + f), (RI + PAREDE) * math.sin(b + f)) for f in [math.radians(4.5) - x * math.radians(9) / 6 for x in range(7)]]
    u = prisma(f"u{i}", arco, -H / 2, -H / 2 + 0.85 * H)
    aplicar(u, "arred", "BEVEL", width=0.0012, segments=2, limit_method="ANGLE", angle_limit=math.radians(40))
    modulos.append(u)

peca = modulos[0]
for o in modulos[1:]:
    booleano(peca, o, "UNION")
peca.name = "borracha_JL131232"
bpy.context.view_layer.objects.active = peca
bpy.ops.object.shade_auto_smooth(angle=math.radians(35)) if hasattr(bpy.ops.object, "shade_auto_smooth") else bpy.ops.object.shade_smooth()
mat = bpy.data.materials.new("borracha"); mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.09, 0.095, 0.105, 1); bsdf.inputs["Roughness"].default_value = 0.85
peca.data.materials.append(mat)
tri = sum(len(p.vertices) - 2 for p in peca.data.polygons)
bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True)
json.dump({"versao": "v4 modular", "triangulos": tri, "D_ext_mm": 2 * R * 1000, "D_int_mm": round(2 * RI * 1000, 1), "H_mm": H * 1000,
           "suposicoes": ["face de baixo plana", "parede em U a 85 % da altura", "cavidade passante", "medidas estimadas"]}, open(relatorio, "w"), indent=1)
print("OK", tri)
