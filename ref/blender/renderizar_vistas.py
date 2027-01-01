"""Renderiza um modelo em vistas padrão, com fundo branco e luz de estúdio, para comparar com fotos de anúncio.

Uso: blender -b --python ref/blender/renderizar_vistas.py -- <modelo.glb> <prefixo_saida>
Gera <prefixo>-cima.png, <prefixo>-lado.png e <prefixo>-34.png (eixo de giro da peça em y, como no laboratório).
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

modelo, prefixo = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=aberto(modelo))
obs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
pts = np.array([o.matrix_world @ v.co for o in obs for v in o.data.vertices])
c = pts.mean(axis=0); r = np.linalg.norm(pts - c, axis=1).max()
sc = bpy.context.scene
sc.render.engine = "BLENDER_WORKBENCH"
sh = sc.display.shading
sh.light = "STUDIO"; sh.color_type = "SINGLE"; sh.single_color = (0.42, 0.43, 0.46)
sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_shadows = True
sh.background_type = "VIEWPORT"; sh.background_color = (1, 1, 1)
sc.view_settings.view_transform = "Standard"
sc.render.resolution_x = sc.render.resolution_y = 640
cam = bpy.data.cameras.new("cam"); cam.lens = 85
co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co); sc.camera = co
alvo = bpy.data.objects.new("alvo", None); bpy.context.collection.objects.link(alvo); alvo.location = c
rt = co.constraints.new("TRACK_TO"); rt.target = alvo; rt.track_axis = "TRACK_NEGATIVE_Z"; rt.up_axis = "UP_Y"
d = r / math.tan(math.atan(18 / 85)) * 1.15
VISTAS = {"cima": (0, 1, 0.001), "lado": (0, 0.12, 1), "34": (0.35, 0.8, 0.55)}   # +y = face de cima (lingueta, furos)
for nome, v in VISTAS.items():
    v = np.array(v) / np.linalg.norm(v)
    co.location = c + v * d
    sc.render.filepath = f"{prefixo}-{nome}.png"
    bpy.ops.render.render(write_still=True)
print("OK")
