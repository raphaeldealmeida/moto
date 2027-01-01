"""P110 · O platô da embreagem sobre uma mesa, na pose e na luz da foto da prancha 17 da UG2: diz qual face a foto mostra.

Uso: blender -b --python ref/blender/plato_na_mesa.py -- <saida> <nome>=<arquivo.glb>:<motor|torres>[:giro] [...]
`motor`: a face do motor para cima, de pé sobre as torres; `torres`: deitado sobre a face do motor, com as torres para cima. `giro` (graus) gira a peça no próprio eixo.
Pose: a elipse da aba na foto (eixo maior a 29°, menor/maior de 0,837, ou 33° de inclinação). Luz: a sombra da cesta vizinha, de altura conhecida no desenho
(borda da engrenagem a uns 57 mm da mesa, sombra 35 mm à esquerda e 13 mm abaixo dela). Sem perspectiva. Grava <nome>.png (900 px) em <saida>.
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

SAIDA, *ITENS = sys.argv[sys.argv.index("--") + 1:]
SAIDA = os.path.abspath(SAIDA); os.makedirs(SAIDA, exist_ok=True)
TH, TILT = math.radians(29), math.acos(.837)
n = Vector((math.sin(TILT) * math.sin(TH), -math.sin(TILT) * math.cos(TH), math.cos(TILT)))            # normal da mesa, no referencial da imagem (direita, alto, câmera)
lean = Vector((n.x, n.y))                                                                               # quanto um ponto anda na imagem por mm de altura
sx, sy = -35 / 57 + lean.x, -13 / 57 + lean.y                                                           # sombra da cesta, por mm de altura, contada do pé do ponto
v = Vector((sx, sy, -(sx * n.x + sy * n.y) / n.z)); sol = (n - v).normalized()
print("LUZ", "elevação", round(math.degrees(math.asin(sol.dot(n))), 1))

for item in ITENS:
    nome, resto = item.split("="); arq, face, *g = resto.split(":"); giro = math.radians(float(g[0]) if g else 0)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(arq)))
    ob = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    ob.data.transform(Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ ob.matrix_world); ob.matrix_world = Matrix(); ob.parent = None
    if face == "motor":
        ob.data.transform(Matrix.Rotation(math.pi, 4, "Y"))
    ob.data.transform(Matrix.Rotation(giro, 4, "Z"))
    z0 = min(p.co.z for p in ob.data.vertices); ob.data.transform(Matrix.Translation((0, 0, -z0)))
    zs = [p.co.z for p in ob.data.vertices if math.hypot(p.co.x, p.co.y) > 54]; h = (min(zs) + max(zs)) / 2
    Q = Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4(); ob.data.transform(Q)
    mesa = bpy.data.meshes.new("mesa"); mesa.from_pydata([Q @ Vector((x, y, -.01)) for x, y in ((-900, -900), (900, -900), (900, 900), (-900, 900))], [], [(0, 1, 2, 3)])
    om = bpy.data.objects.new("mesa", mesa); bpy.context.collection.objects.link(om)
    def mat(nome, cor, rug, met):
        m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*cor, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = met; return m
    ob.data.materials.clear(); ob.data.materials.append(mat("al", (.62, .63, .64), .5, .25)); om.data.materials.append(mat("papel", (.86, .86, .87), .9, 0))
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.render.resolution_x = sc.render.resolution_y = 900
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
    s = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); s.data.energy = 2.2; s.data.angle = .12; bpy.context.collection.objects.link(s); s.matrix_world = sol.to_track_quat("Z", "Y").to_matrix().to_4x4()
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 131; cam.clip_end = 3000
    co = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(co); sc.camera = co
    c = n * h; co.matrix_world = Matrix.Translation((c.x - 8, c.y - 3, c.z + 1000))
    sc.render.filepath = os.path.join(SAIDA, nome + ".png"); bpy.ops.render.render(write_still=True)
    print("OK", nome, face, "aba a", round(h, 1), "mm da mesa; sombra da aba a", [round(x, 1) for x in (h * (sx - lean.x), h * (sy - lean.y))], "mm dela, na imagem")
