"""Modelo detalhado (artístico) da borracha do amortecedor da coroa, JL131232 (ficha p36.6), tirado da foto de cima.

Uso: blender -b --python ref/blender/borracha_coroa.py -- <foto_de_cima> <saida.glb> <relatorio.json>

1. Recorta a peça da foto de cima (fundo branco).
2. Passa para coordenadas polares em volta do centro e faz a média dos 6 setores iguais (a peça se repete a cada 60°):
   limpa sombra, reflexo e torto da foto, e deixa a peça simétrica.
3. Escala pelo diâmetro externo ESTIMADO (140 mm; nada medido) e extruda na altura ESTIMADA (32 mm, foto de lado
   da Stock Nuts). As pontes em "U" (trechos curtos perto do centro) ficam mais baixas (70 % da altura), como nas
   fotos de lado.
4. Arredonda como borracha moldada (remalha em voxel e suaviza) e exporta em GLB, no referencial ISO, eixo em y.
Conferir depois com ref/blender/comparar_foto.py (IoU da silhueta contra as fotos).
"""
import json
import math
import sys

import bmesh
import bpy
import numpy as np

foto, saida, relatorio = sys.argv[sys.argv.index("--") + 1:][:3]
D_EXT, H, SIMETRIA = 0.140, 0.032, 6
NR, NF = 140, 720                       # grade polar: 0,5 mm (no raio de 70 mm) × 0,5°

bpy.ops.wm.read_factory_settings(use_empty=True)
fo = bpy.data.images.load(foto)
w, h = fo.size
cinza = np.array(fo.pixels[:]).reshape(h, w, 4)[::-1, :, :3].mean(axis=2)
fundo = np.median(np.concatenate([cinza[:5].ravel(), cinza[-5:].ravel(), cinza[:, :5].ravel(), cinza[:, -5:].ravel()]))
m = cinza < fundo - 0.12
ys, xs = np.nonzero(m)
cy, cx = ys.mean(), xs.mean()
R = np.percentile(np.hypot(ys - cy, xs - cx), 99.5)

# Ocupação polar, média dos 6 setores.
rr = (np.arange(NR) + 0.5) / NR * 1.04          # até 4 % além do raio externo
ff = np.arange(NF) / NF * 2 * math.pi
occ = np.zeros((NF, NR))
for k in range(SIMETRIA):
    a = ff[:, None] + k * 2 * math.pi / SIMETRIA
    yy = np.clip(np.round(cy + R * rr[None, :] * np.sin(a)).astype(int), 0, h - 1)
    xx = np.clip(np.round(cx + R * rr[None, :] * np.cos(a)).astype(int), 0, w - 1)
    occ += m[yy, xx]
occ = occ / SIMETRIA > 0.5

esc = D_EXT / 2                                    # metros por unidade de raio normalizado
bm = bmesh.new()
prismas = 0
for i in range(NF):
    a0, a1 = ff[i], ff[i] + 2 * math.pi / NF * 1.05
    linha = occ[i]
    j = 0
    while j < NR:
        if not linha[j]:
            j += 1; continue
        k = j
        while k < NR and linha[k]:
            k += 1
        r0, r1 = j / NR * 1.04 * esc, k / NR * 1.04 * esc
        curta = (r1 - r0) < 0.28 * esc and r1 < 0.62 * esc     # ponte em U: trecho curto perto do centro
        hh = H * (0.7 if curta else 1.0)
        cs = [(r0, a0), (r1, a0), (r1, a1), (r0, a1)]
        vb = [bm.verts.new((r * math.cos(a), -H / 2, r * math.sin(a))) for r, a in cs]
        vt = [bm.verts.new((r * math.cos(a), -H / 2 + hh, r * math.sin(a))) for r, a in cs]
        bm.faces.new(vb[::-1]); bm.faces.new(vt)
        for q in range(4):
            bm.faces.new((vb[q], vb[(q + 1) % 4], vt[(q + 1) % 4], vt[q]))
        prismas += 1
        j = k
me = bpy.data.meshes.new("borracha"); bm.to_mesh(me); bm.free()
peca = bpy.data.objects.new("borracha_JL131232", me); bpy.context.collection.objects.link(peca)
bpy.context.view_layer.objects.active = peca; peca.select_set(True)
rm = peca.modifiers.new("remalha", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = 0.0008
bpy.ops.object.modifier_apply(modifier="remalha")
lis = peca.modifiers.new("suave", "SMOOTH"); lis.factor = 0.7; lis.iterations = 5
bpy.ops.object.modifier_apply(modifier="suave")
dec = peca.modifiers.new("reduz", "DECIMATE"); dec.ratio = 0.12
bpy.ops.object.modifier_apply(modifier="reduz")
bpy.ops.object.shade_smooth()
mat = bpy.data.materials.new("borracha"); mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.09, 0.095, 0.105, 1); bsdf.inputs["Roughness"].default_value = 0.85
peca.data.materials.append(mat)
tri = sum(len(p.vertices) - 2 for p in peca.data.polygons)
bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True)
# Perfil para o relatório: raio interno mínimo e externo máximo, em mm.
cheios = np.nonzero(occ.any(axis=0))[0]
json.dump({"foto": foto, "simetria": SIMETRIA, "prismas": prismas, "triangulos": tri,
           "raio_interno_min_mm": round(cheios[0] / NR * 1.04 * esc * 1000, 1), "raio_externo_max_mm": round((cheios[-1] + 1) / NR * 1.04 * esc * 1000, 1),
           "diametro_externo_mm_estimado": D_EXT * 1000, "altura_mm_estimada": H * 1000}, open(relatorio, "w"), indent=1)
print("OK", prismas, tri)
