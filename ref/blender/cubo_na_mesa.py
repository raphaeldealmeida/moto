"""P130 · O cubo da embreagem apoiado na aba, sobre uma mesa, pela câmera e com a luz da foto da prancha 17 da UG2 (cópia da 99rpm).

Uso: blender -b --python ref/blender/cubo_na_mesa.py -- <saida> <nome>=<arquivo.glb> [...]
Câmera em perspectiva ajustada na foto ampliada 8 vezes (128 × 160 pontos, recorte a partir de 634, 310) com a forma da P118: contorno da aba, furo do meio e as três janelas,
com erro de até 3 pontos da foto. A distância (400 mm) é suposta: de 300 a 600 mm o ajuste é quase igual. Luz lida nas janelas.
Todas as formas são vistas pela mesma câmera. Grava <nome>.png (1000 px) em <saida>.
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

SAIDA, *ITENS = sys.argv[sys.argv.index("--") + 1:]
SAIDA = os.path.abspath(SAIDA); os.makedirs(SAIDA, exist_ok=True)
AZ, INC, GIRO, D, F, CX, CY = CAMERA = (81.5, -12.87, 246.33, 400, 3966.7, 406.29, 618.21)        # graus, mm e pontos da foto ampliada
LADO = 1100                                                                      # lado da imagem quadrada, nesses pontos, a partir de (-30, 20)
SOL = Vector((-0.2, 0.6, 0.77)).normalized()                                    # para a luz, em (direita, alto, câmera): vem do alto, porque na foto a mesa clareia no lado de baixo de duas janelas, e não na terceira


def base():
    az, inc, g = (math.radians(v) for v in (AZ, INC, GIRO)); d = Vector((math.sin(inc) * math.cos(az), math.sin(inc) * math.sin(az), math.cos(inc)))
    up = Vector((math.cos(inc) * math.cos(az), math.cos(inc) * math.sin(az), -math.sin(inc))); r = up.cross(d); c, s = math.cos(g), math.sin(g)
    return r * c + up * s, up * c - r * s, d


for item in ITENS:
    nome, arq = item.split("=")
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(arq)))
    ob = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    # Local: X = z da moto, Y = x da moto, Z = -s (para o motor, que é o lado da câmera)
    ob.data.transform(Matrix(((0, 1, 0, 0), (1, 0, 0, 0), (0, 0, -1, 0), (0, 0, 0, 1))) @ Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ ob.matrix_world); ob.matrix_world = Matrix(); ob.parent = None
    z0 = min(p.co.z for p in ob.data.vertices); me = bpy.data.meshes.new("mesa"); me.from_pydata([(x, y, z0 - .05) for x, y in ((-900, -900), (900, -900), (900, 900), (-900, 900))], [], [(0, 1, 2, 3)]); om = bpy.data.objects.new("mesa", me); bpy.context.collection.objects.link(om)

    def mat(cor, rug, met):
        m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"].inputs; b["Base Color"].default_value = (*cor, 1); b["Roughness"].default_value = rug; b["Metallic"].default_value = met; return m
    ob.data.materials.clear(); ob.data.materials.append(mat((.56, .57, .58), .3, .8)); me.materials.append(mat((.74, .75, .77), .9, 0))
    sc = bpy.context.scene; R = sc.render; R.engine = "CYCLES"; sc.cycles.samples = 64; sc.cycles.use_denoising = False; R.resolution_x = R.resolution_y = 1000; sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"].inputs; b[0].default_value = (1, 1, 1, 1); b[1].default_value = .55
    r, u, d = base(); s = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); s.data.energy = 2.2; s.data.angle = .2; bpy.context.collection.objects.link(s); s.matrix_world = (r * SOL.x + u * SOL.y + d * SOL.z).to_track_quat("Z", "Y").to_matrix().to_4x4()
    cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(co); sc.camera = co; p = d * D; co.matrix_world = Matrix([(*x, y) for x, y in zip(zip(r, u, d), p)] + [(0, 0, 0, 1)])
    cam.sensor_width = 36; cam.lens = 36 * F / LADO; cam.clip_end = 1e5; cam.shift_x = -((CX + 30) / LADO - .5); cam.shift_y = (CY - 20) / LADO - .5
    R.filepath = os.path.join(SAIDA, nome + ".png"); bpy.ops.render.render(write_still=True); print("OK", nome)
