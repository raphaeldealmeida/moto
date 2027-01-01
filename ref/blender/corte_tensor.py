"""P79: o tensor em corte, para conferir fora do navegador: a vista da página (#F5-TREM/valvulas/tensor) e a lente na placa, vista da ponta.

Uso: blender -b --python ref/blender/corte_tensor.py -- <valv-comando.glb> <fita.json> <pasta> [haste avançada, mm]
fita.json: {"v": [...posFita(d)], "f": INDICE_FITA, "s": arcoDoGiro(olho), se for para ver a seta}, de lab/src/pecas/tensor-vivo.ts (mm, referencial do motor). Grava corte.png, lente.png e mola.glb
(a fita como peça, para pecas_juiz.py). As cores são as da página; a seção sai mais clara. Não é a tela do site: serve para ver a forma e julgar.
"""
import json
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

GLB, FITA, PASTA, *RESTO = sys.argv[sys.argv.index("--") + 1:]; D = float(RESTO[0]) if RESTO else 0.0; PASTA = os.path.abspath(PASTA); os.makedirs(PASTA, exist_ok=True)
EIXO, PASSO_ROSCA, X_PLACA = Vector((-92.7, -106, 54)), 2.5, -77.75        # os de tensor-vivo.ts
CORES = {"tensor": "7a838f", "placa_tensor": "a07f55", "anel_tensor": "565d69", "parafuso_tensor": "cfd4db", "haste_tensor": "434a55", "ponta_tensor": "434a55", "chave_tensor": "e0218a", "mola_tensor": "2fa06a", "parafusos_tensor": "b4bac3", "junta_tensor": "5a4038", "guia_movel": "8a8069"}


def material(nome, hexa, claro=0.0):
    srgb = [int(hexa[i:i + 2], 16) / 255 for i in (0, 2, 4)]; c = [(x + (1 - x) * claro) ** 2.2 for x in srgb]; m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = 0.6; return m


def pecas(d):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(GLB))); out = {}
    for o in list(bpy.context.scene.objects):
        if o.name not in CORES:
            bpy.data.objects.remove(o); continue
        o.data.transform(Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world); o.matrix_world = Matrix(); out[o.name] = o
    j = json.load(open(FITA)); v, f = j["v"], j["f"]; me = bpy.data.meshes.new("mola_tensor"); me.from_pydata([v[i:i + 3] for i in range(0, len(v), 3)], [], [f[i:i + 3] for i in range(0, len(f), 3)]); o = bpy.data.objects.new("mola_tensor", me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); out["mola_tensor"] = o
    for n in ("haste_tensor", "ponta_tensor"):
        out[n].data.transform(Matrix.Translation((d, 0, 0)))
    out["parafuso_tensor"].data.transform(Matrix.Translation(EIXO) @ Matrix.Rotation(-2 * math.pi * d / PASSO_ROSCA, 4, "X") @ Matrix.Translation(-EIXO))
    if d > 0:
        bpy.data.objects.remove(out.pop("chave_tensor"))
    return out


def corta(o, ponto, normal):
    """Tira o que fica do lado da normal e fecha a seção, com o segundo material."""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)   # o GLB repete vértices nas quinas: soltos, a seção não fecha
    r =bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=ponto, plane_no=normal, clear_outer=True)
    bordas = [e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    if bordas:
        for f in bmesh.ops.triangle_fill(bm, use_beauty=True, edges=bordas, normal=normal)["geom"]:
            if isinstance(f, bmesh.types.BMFace):
                f.material_index = 1; f.smooth = False
    bm.to_mesh(o.data); bm.free()


def foto(obs, arq, alvo, dire, up, larg, alt, px):
    for n, o in obs.items():
        o.data.materials.clear(); o.data.materials.append(material(n, CORES[n])); o.data.materials.append(material(n + "_s", CORES[n], 0.45))
    sc = bpy.context.scene; d = Vector(dire).normalized(); r = Vector(up).cross(d).normalized(); u = d.cross(r); cam = bpy.data.cameras.new("c"); cam.sensor_width = 36; dist = alt / 2 / math.tan(math.radians(15)); cam.clip_end = 5000
    cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(30); c = Vector(alvo) + d * max(dist, larg * px[1] / px[0] / 2 / math.tan(math.radians(15))); ob = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(ob); sc.camera = ob
    ob.matrix_world = Matrix(((r.x, u.x, d.x, c.x), (r.y, u.y, d.y, c.y), (r.z, u.z, d.z, c.z), (0, 0, 0, 1)))
    sc.render.engine = "CYCLES"; sc.cycles.samples = 64; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"; sc.render.resolution_x, sc.render.resolution_y = px
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    s = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); s.data.energy = 1.4; s.data.angle = 0.2; bpy.context.collection.objects.link(s); s.matrix_world = (d + u * 0.9 - r * 0.6).to_track_quat("Z", "Y").to_matrix().to_4x4()
    sc.render.filepath = f"{PASTA}/{arq}.png"; bpy.ops.render.render(write_still=True)


o = pecas(D); bpy.ops.object.select_all(action="DESELECT"); m = o["mola_tensor"]; m.data.transform(Matrix.Scale(0.001, 4)); m.select_set(True)
bpy.ops.export_scene.gltf(filepath=f"{PASTA}/mola.glb", export_format="GLB", use_selection=True, export_yup=False); m.data.transform(Matrix.Scale(1000, 4))
for n, x in o.items():
    if n not in ("parafuso_tensor", "chave_tensor", "parafusos_tensor", "guia_movel"):                       # os mesmos que a página corta (CORTADAS_T)
        corta(x, EIXO, (0, 0, 1))
seta = json.load(open(FITA)).get("s")
if seta:                                                                                                     # a seta do giro, como a página a desenha em cena.ts
    P = [Vector(p) for p in seta]; n = len(P) - 1; olho = -Vector((-0.38, 0.24, 1)).normalized(); N = [(P[min(n, i + 1)] - P[max(0, i - 1)]).cross(olho).normalized() for i in range(n + 1)]
    for nome, hexa, k, e, perto in (("seta_borda", "f4f1e8", 1.5, 0.5, 0), ("seta", "2b3038", 0.95, 0, 0.05)):
        v, f = [], []
        for a, b, w in ((0, n - 7, lambda i: k * (0.3 + 0.7 * min(1, i / 12))), (n - 7, n, lambda i: 2.6 * (n - i) / 7 + e)):
            b0 = len(v); v += [P[i] + N[i] * s * w(i) - olho * perto for i in range(a, b + 1) for s in (1, -1)]; f += [(b0 + 2 * j, b0 + 2 * j + 1, b0 + 2 * j + 3, b0 + 2 * j + 2) for j in range(b - a)]
        me = bpy.data.meshes.new(nome); me.from_pydata([tuple(x) for x in v], [], f); o[nome] = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o[nome]); CORES[nome] = hexa
foto(o, "corte", (-72, -106, 54), (-0.38, 0.24, 1), (0, 1, 0), 98, 62, (1100, 800))
o = pecas(D)
for n in ("guia_movel", "chave_tensor"):
    if n in o:
        bpy.data.objects.remove(o.pop(n))
for n, x in o.items():
    if n not in ("parafuso_tensor", "parafusos_tensor"):
        corta(x, (X_PLACA, 0, 0), (1, 0, 0))
foto(o, "lente", (X_PLACA, EIXO.y, EIXO.z), (1, 0, 0), (0, 1, 0), 30, 30, (600, 600))
