"""Modelo detalhado (artístico) da borracha do amortecedor da coroa, JL131232 (ficha p36.6), a partir das fotos.

Uso: blender -b --python ref/blender/borracha_coroa.py -- <saida.glb>

Forma lida nas fotos do catálogo (lab/public/catalogo/fotos/JL131232-*): uma peça única de borracha com 12 blocos em
cunha, ligados aos pares por uma ponte em "U" do lado de dentro e, entre os pares, por uma ponte fina do lado de fora;
o bloco tem a ponta de fora em forma de coração (entalhe no meio) e um furo pequeno no topo em blocos alternados.
Medidas ESTIMADAS (sem medição): diâmetro externo 140 mm (cabe no cubo da coroa do modelo A), interno 68 mm
(proporção 0,48 da foto de cima), altura 32 mm (0,23 do diâmetro, na foto de lado da Stock Nuts).
Referencial ISO, centrado na peça, eixo de giro em y; a página põe a peça no centro do modelo simples.
"""
import math
import sys

import bmesh
import bpy

saida = sys.argv[sys.argv.index("--") + 1]
R_IN, R_OUT, H = 0.034, 0.070, 0.032
N = 12
MEIA = math.radians(10.5)        # meia largura angular do bloco (gap entre blocos ≈ 9°)

bpy.ops.wm.read_factory_settings(use_empty=True)


def prisma(nome, pontos, y0, y1):
    """Extruda um polígono do plano xz (ISO: x frente, z cima) ao longo de y."""
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    vb = [bm.verts.new((x, y0, z)) for x, z in pontos]
    vt = [bm.verts.new((x, y1, z)) for x, z in pontos]
    bm.faces.new(vb[::-1]); bm.faces.new(vt)
    n = len(pontos)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me)
    bpy.context.collection.objects.link(ob)
    return ob


def polar(r, a):
    return (r * math.cos(a), r * math.sin(a))


def bloco(a):
    """Cunha de R_IN a R_OUT, com a ponta de fora em coração (entalhe raso no meio)."""
    dentro = [polar(R_IN, a - MEIA * 0.8 + k * (1.6 * MEIA) / 6) for k in range(7)]
    fora = [polar(R_OUT * 0.97, a + MEIA), polar(R_OUT, a + MEIA * 0.55), polar(R_OUT * 0.93, a),
            polar(R_OUT, a - MEIA * 0.55), polar(R_OUT * 0.97, a - MEIA)]
    return dentro + fora


def ponte(a0, a1, r0, r1, nome, y0, y1):
    pts = [polar(r0, a0 + (a1 - a0) * k / 6) for k in range(7)] + [polar(r1, a1 - (a1 - a0) * k / 6) for k in range(7)]
    return prisma(nome, pts, y0, y1)


partes = []
for i in range(N):
    a = 2 * math.pi * i / N
    partes.append(prisma(f"bloco{i}", bloco(a), -H / 2, H / 2))
    b = 2 * math.pi * (i + 1) / N
    if i % 2 == 0:   # ponte em U do lado de dentro, quase da altura toda
        partes.append(ponte(a + MEIA * 0.6, b - MEIA * 0.6, R_IN, R_IN + 0.007, f"ponteU{i}", -H / 2, H / 2 - 0.006))
    else:            # ponte fina do lado de fora, só embaixo
        partes.append(ponte(a + MEIA * 0.8, b - MEIA * 0.8, R_OUT - 0.012, R_OUT - 0.006, f"ponteF{i}", -H / 2, -H / 2 + 0.008))

# Junta tudo, arredonda como borracha moldada (remalha em voxel e suaviza) e fura o topo dos blocos alternados.
bpy.ops.object.select_all(action="DESELECT")
for o in partes:
    o.select_set(True)
bpy.context.view_layer.objects.active = partes[0]
bpy.ops.object.join()
peca = bpy.context.active_object
peca.name = "borracha_JL131232"
rm = peca.modifiers.new("remalha", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = 0.0012
bpy.ops.object.modifier_apply(modifier="remalha")
for i in range(0, N, 2):
    a = 2 * math.pi * i / N
    x, z = polar(0.052, a)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0028, depth=0.03, location=(x, H / 2, z), rotation=(math.pi / 2, 0, 0))
    furo = bpy.context.active_object
    bo = peca.modifiers.new(f"furo{i}", "BOOLEAN"); bo.operation = "DIFFERENCE"; bo.object = furo
    bpy.context.view_layer.objects.active = peca
    bpy.ops.object.modifier_apply(modifier=bo.name)
    bpy.data.objects.remove(furo)
lis = peca.modifiers.new("suave", "SMOOTH"); lis.factor = 0.8; lis.iterations = 6
bpy.ops.object.modifier_apply(modifier="suave")
dec = peca.modifiers.new("reduz", "DECIMATE"); dec.ratio = 0.1
bpy.ops.object.modifier_apply(modifier="reduz")
bpy.ops.object.shade_smooth()

mat = bpy.data.materials.new("borracha"); mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.09, 0.095, 0.105, 1); bsdf.inputs["Roughness"].default_value = 0.85
peca.data.materials.append(mat)

tri = sum(len(p.vertices) - 2 for p in peca.data.polygons)
bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True)
print("triangulos", tri)
