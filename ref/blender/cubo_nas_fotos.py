"""P130 · O cubo da embreagem pelas câmeras de duas fotos do YJP88009 (anúncio MCOU6038851662): a do lado dos dentes e a do lado da aba.

Uso: blender -b --python ref/blender/cubo_nas_fotos.py -- <saida> <dentes|aba> <nome>=<arquivo.glb>[:giro] [...]
Câmera em perspectiva ajustada com a forma da P118, pela borda da aba e pelo ressalto: erro mediano de 1 ponto na foto 2 e de 6 na foto 4 (as fotos têm 1200 pontos de lado).
A distância, 350 mm, é suposta. O giro da peça no próprio eixo põe as janelas no lugar das da foto. Todas as formas são vistas pelas mesmas câmeras. Grava <nome>.png (1200 px).
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

D, LADO, S0 = 350, 1200, 45                                          # mm; pontos da foto; altura (s) para onde a câmera olha
VISTAS = {"dentes": (0.3507, -1.4129, 3218.6, 592.3, 536.1, 107), "aba": (0.3751, 1.6271, 3084.1, 596.7, 578.3, 104)}      # inclinação e azimute (rad), focal e centro (pontos da foto), giro (graus)
SAIDA, VISTA, *ITENS = sys.argv[sys.argv.index("--") + 1:]
SAIDA = os.path.abspath(SAIDA); os.makedirs(SAIDA, exist_ok=True)
INC, AZ, F, CX, CY, GIRO = VISTAS[VISTA]
d = Vector((math.sin(INC) * math.cos(AZ), math.sin(INC) * math.sin(AZ), math.cos(INC))); r = Vector((0, 1, 0)).cross(d).normalized(); u = d.cross(r)
LADO_DA_CAMERA = Matrix(((0, 1, 0, 0), (1, 0, 0, 0), (0, 0, -1, S0), (0, 0, 0, 1))) if VISTA == "dentes" else Matrix(((1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, -S0), (0, 0, 0, 1)))

for item in ITENS:
    nome, resto = item.split("="); arq, *g = resto.split(":")
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(arq)))
    ob = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    ob.data.transform(LADO_DA_CAMERA @ Matrix.Rotation(math.radians(float(g[0]) if g else GIRO), 4, "Z") @ Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ ob.matrix_world); ob.matrix_world = Matrix(); ob.parent = None
    m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"].inputs; b["Base Color"].default_value = (.72, .72, .71, 1); b["Roughness"].default_value = .38; b["Metallic"].default_value = .3
    ob.data.materials.clear(); ob.data.materials.append(m)
    sc = bpy.context.scene; R = sc.render; R.engine = "CYCLES"; sc.cycles.samples = 64; sc.cycles.use_denoising = False; R.resolution_x = R.resolution_y = LADO; sc.view_settings.view_transform = "Standard"; R.film_transparent = True
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; e = w.node_tree.nodes["Background"].inputs; e[0].default_value = (1, 1, 1, 1); e[1].default_value = .55
    for (x, y, z), luz, ang in (((-.6, .7, .45), 1.5, .2), ((.8, .1, .5), .4, .6)):
        s = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); s.data.energy = luz; s.data.angle = ang; bpy.context.collection.objects.link(s); s.matrix_world = (r * x + u * y + d * z).to_track_quat("Z", "Y").to_matrix().to_4x4()
    cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(co); sc.camera = co
    co.matrix_world = Matrix([(*x, y) for x, y in zip(zip(r, u, d), d * D)] + [(0, 0, 0, 1)])
    cam.sensor_width = 36; cam.lens = 36 * F / LADO; cam.clip_end = 1e5; cam.shift_x = -(CX / LADO - .5); cam.shift_y = CY / LADO - .5
    R.filepath = os.path.join(SAIDA, nome + ".png"); bpy.ops.render.render(write_still=True); print("OK", nome)
