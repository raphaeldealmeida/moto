"""Renderiza os peca-X.png que os juízes comparam com as fotos: várias peças de um ou mais GLB, fundo branco, sem perspectiva.

Uso: blender -b --python ref/blender/pecas_juiz.py -- <config.json>
config: {"glbs": ["lab/public/pecas/detalhado/x-a.glb"], "saida": ".tmp-borracha/x/juiz",
         "fotos": {"peca-motor": {"direcao": [-0.75, 0.3, 0.6], "tam": [800, 600],
                                  "pecas": ["corpo", {"peca": "trava", "em": [[["T", 110, 60, 0], ["R", "Z", 26]], []]}]}}}
Referencial: o do script que gerou as peças (mm; o giro que o importador de glTF põe é desfeito). "ambiente": true usa luz do céu, que escurece os vãos. "direcao" aponta da peça para a câmera;
"up" (padrão [0,1,0]) é o alto da imagem. Cada item de "em" é uma cópia; as operações se aplicam como multiplicação de matrizes, na ordem.
"""
import json
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

cfg = json.load(open(sys.argv[sys.argv.index("--") + 1]))
saida = os.path.abspath(cfg["saida"]); os.makedirs(saida, exist_ok=True)


def matriz(ops):
    m = Matrix()
    for o in ops:
        m = m @ (Matrix.Translation((o[1] / 1000, o[2] / 1000, o[3] / 1000)) if o[0] == "T" else Matrix.Rotation(math.radians(o[2]), 4, o[1]))
    return m


def cena(pecas):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for a in cfg["glbs"]:
        bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(a)))
    base = {}
    for o in list(bpy.context.scene.objects):
        o.data.transform(Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world); o.matrix_world = Matrix(); base[o.name] = o
    obs = []
    for p in pecas:
        p = {"peca": p} if isinstance(p, str) else p
        if p["peca"] not in base:
            raise SystemExit(f"peça {p['peca']} não existe; há: {', '.join(sorted(base))}")
        for ops in p.get("em", [[]]):
            c = base[p["peca"]].copy(); c.data = c.data.copy(); c.data.transform(matriz(ops)); bpy.context.collection.objects.link(c); obs.append(c)
    for o in base.values():
        bpy.data.objects.remove(o)
    return obs


def foto(nome, f):
    obs = cena(f["pecas"]); tam = f.get("tam", [800, 700])
    pts = [o.matrix_world @ v.co for o in obs for v in o.data.vertices]
    d = Vector(f["direcao"]).normalized(); r = Vector(f.get("up", (0, 1, 0))).cross(d).normalized(); u = d.cross(r)
    xs, ys, zs = ([p.dot(e) for p in pts] for e in (r, u, d))
    c = r * ((max(xs) + min(xs)) / 2) + u * ((max(ys) + min(ys)) / 2) + d * ((max(zs) + min(zs)) / 2)
    sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sh = sc.display.shading
    sh.light = "STUDIO"; sh.color_type = "SINGLE"; sh.single_color = (0.42, 0.43, 0.46); sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_shadows = False
    sh.background_type = "VIEWPORT"; sh.background_color = (1, 1, 1); sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x, sc.render.resolution_y = tam
    cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; larg, alt = max(xs) - min(xs), max(ys) - min(ys)
    cam.ortho_scale = f.get("folga", 1.08) * (max(larg, alt * tam[0] / tam[1]) if tam[0] >= tam[1] else max(alt, larg * tam[1] / tam[0]))
    cam.clip_end = 100
    co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co); sc.camera = co
    co.matrix_world = Matrix(((r.x, u.x, d.x, c.x + d.x), (r.y, u.y, d.y, c.y + d.y), (r.z, u.z, d.z, c.z + d.z), (0, 0, 0, 1)))
    if cfg.get("ambiente"):                                    # luz do céu: vão fundo fica escuro (Cycles, na CPU); o fundo sai transparente
        sc.render.engine = "CYCLES"; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.render.film_transparent = True
        w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.9
        m = bpy.data.materials.new("m"); m.use_nodes = True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.36, 0.37, 0.4, 1); m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.6
        for o in obs:
            o.data.materials.clear(); o.data.materials.append(m)
        s = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); s.data.energy = 1.6; s.data.angle = 0.2; bpy.context.collection.objects.link(s); s.matrix_world = (d + u * 0.9 - r * 0.6).to_track_quat("Z", "Y").to_matrix().to_4x4()
    sc.render.filepath = os.path.join(saida, nome + ".png"); bpy.ops.render.render(write_still=True)


for nome, f in cfg["fotos"].items():
    foto(nome, f)
print("OK", len(cfg["fotos"]), "imagens em", saida)
