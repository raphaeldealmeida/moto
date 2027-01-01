"""P128 · Imagens do quadro no ângulo e na perspectiva das três figuras do fabricante (câmeras de medir_quadro.py) e em vistas livres.

Uso: blender -b --python ref/blender/ver_quadro.py -- <quadro.glb> <caixa.glb|-> <pasta> <cameras.json> [prefixo=q-] [cinza] [pivo] [R B F lado direita cima frente tras esquina dentro baixo pivo_ sub]
`cinza`: um tom só, para os juízes. `pivo`: o primeiro arquivo tem a origem no pivô da balança (o trecho simples da suspensão).
"""
import json, sys, math, os
import bpy, numpy as np
from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index("--") + 1:]; Q, CX, PASTA, CAMERAS = a[:4]; PRE = next((x[8:] for x in a if x.startswith("prefixo=")), "q-"); CINZA, NO_PIVO = "cinza" in a, "pivo" in a; QUAIS = [x for x in a[4:] if x not in ("cinza", "pivo") and "=" not in x] or ["R", "B", "F"]
bpy.ops.wm.read_factory_settings(use_empty=True)
C, S = .4537856055185257, 816.7
def entra(arq, caixa):
    ant = set(bpy.context.scene.objects); bpy.ops.import_scene.gltf(filepath=arq); r = [o for o in bpy.context.scene.objects if o not in ant]
    for o in r:
        m = Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world
        if caixa:
            s, c = math.sin(C), math.cos(C); m = Matrix(((c, 0, -s, (1448 - s * S) / 1000), (0, 1, 0, 0), (s, 0, c, c * S / 1000), (0, 0, 0, 1))) @ m
        if NO_PIVO and not caixa:
            m = Matrix.Translation((.5631, 0, .4013)) @ m
        o.data.transform(m); o.matrix_world = Matrix(); o.data.materials.clear()
        k = o.name.split(".")[0]; o.color = (.45, .46, .49, 1) if CINZA else (.62, .36, .16, 1) if caixa or k.startswith(("viga", "travessa_f", "travessa_alta", "travessa_b", "chapa_motor", "reforco")) else (.36, .42, .5, 1)
    return r
obs = entra(Q, False) + (entra(CX, True) if CX != "-" else [])
sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sh = sc.display.shading; sh.light = "STUDIO"; sh.color_type = "OBJECT"; sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_shadows = not CINZA; sh.shadow_intensity = .25
sh.background_type = "VIEWPORT"; sh.background_color = (1, 1, 1); sc.view_settings.view_transform = "Standard"; sc.render.resolution_x, sc.render.resolution_y = 1300, 900
cams = json.load(open(CAMERAS))["cameras"]
LIVRES = {"lado": ((0, 1, 0), (530, 0, 560), 1180), "direita": ((0, -1, 0), (530, 0, 560), 1180), "cima": ((0, 0, 1), (530, 0, 560), 1180), "frente": ((1, 0, .1), (530, 0, 560), 800), "tras": ((-1, 0, .25), (530, 0, 560), 800), "esquina": ((.7, .8, .5), (560, 0, 560), 1150), "dentro": ((.1, -.9, .25), (700, 60, 560), 700), "baixo": ((.5, .5, -.8), (560, 0, 560), 1000), "pivo_": ((-.5, .8, .15), (560, 80, 420), 480), "sub": ((-.6, .7, .5), (330, 0, 700), 700)}
for n in QUAIS:
    cam = bpy.data.cameras.new(n); co = bpy.data.objects.new(n, cam); bpy.context.collection.objects.link(co); sc.camera = co; cam.clip_end = 100; cam.clip_start = .01
    if n in cams:
        R = np.array(cams[n]["R"]); d = Vector(R[2]); r = Vector(R[0]); u = -Vector(R[1]); alvo = Vector((.55, 0, .6)); k = max(cams[n]["k"], .02); D = 1 / k; cam.type = "PERSP"; cam.sensor_width = 36; cam.lens = 36 * D / 1.35; pos = alvo + d * D; cam.clip_start, cam.clip_end = max(.05, D - 2), D + 2
    else:
        v, al, w = LIVRES[n]; d = Vector(v).normalized(); up = Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((0, 1, 0)) ; r = up.cross(d).normalized(); u = d.cross(r); alvo = Vector(al) / 1000; cam.type = "ORTHO"; cam.ortho_scale = w / 1000; pos = alvo + d * 3
    co.matrix_world = Matrix(((r.x, u.x, d.x, pos.x), (r.y, u.y, d.y, pos.y), (r.z, u.z, d.z, pos.z), (0, 0, 0, 1))); sc.render.filepath = os.path.abspath(f"{PASTA}/{PRE}{n}.png"); bpy.ops.render.render(write_still=True)
print("fim")
