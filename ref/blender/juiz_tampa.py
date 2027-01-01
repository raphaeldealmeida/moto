"""P101: a tampa com o duto, de duas versões, vista pelas câmeras das fotos (cameras_tampa.py), para os juízes.

Uso: blender -b --python ref/blender/juiz_tampa.py -- <cameras.json> <pasta> <nome>=<inj-caixa.glb>[@ponta] ...
ponta: o PONTA_X com que o GLB foi feito (99,3 desde a P116; 106,3 na versão da P101).
Grava <nome>-<foto>.png, de 1024 x 768, com a mesma câmera da foto. Só a câmera muda de uma foto para outra; a forma, nunca.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

a = sys.argv[sys.argv.index("--") + 1:]; CAMS = json.load(open(a[0]))["cameras"]; os.makedirs(a[1], exist_ok=True)
local = lambda ponta: Matrix(((1, 0, 0, -30.7 - ponta), (0, 0, 1, 59.0), (0, -1, 0, 0), (0, 0, 0, 1))).inverted()       # LUGAR de caixa_ar_ug2.py, ao contrário


def rot(w):
    t = np.linalg.norm(w); k = w / t; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K


for par in a[2:]:
    nome, glb = par.split("="); glb, _, ponta = glb.partition("@"); LOCAL = local(float(ponta or 99.3))
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(glb)))
    for o in list(bpy.context.scene.objects):
        if o.name not in ("tampa", "duto"):
            bpy.data.objects.remove(o); continue
        o.data.transform(LOCAL @ Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world); o.matrix_world = Matrix(); o.data.materials.clear()
    sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sh = sc.display.shading; sh.light = "STUDIO"; sh.color_type = "SINGLE"; sh.single_color = (.3, .31, .33)
    sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_shadows = True; sh.shadow_intensity = .35; sh.background_type = "VIEWPORT"; sh.background_color = (1, 1, 1); sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x, sc.render.resolution_y = 1024, 768; sc.display.render_aa = "16"
    for foto, p in CAMS.items():
        R = rot(np.array(p[:3])); t = np.array(p[3:6]); c = -R.T @ t; M = np.diag([1, -1, -1]) @ R     # a do Blender olha para -z, com y para cima
        cam = bpy.data.cameras.new("c"); cam.sensor_fit = "HORIZONTAL"; cam.sensor_width = 36; cam.lens = 36 * p[6] / 1024; cam.clip_start = 5; cam.clip_end = 5000
        co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); co.matrix_world = Matrix.Translation(Vector(c)) @ Matrix(M.T.tolist()).to_4x4(); sc.camera = co
        sc.render.filepath = os.path.abspath(f"{a[1]}/{nome}-{foto}.png"); bpy.ops.render.render(write_still=True)
print("OK")
