"""P91 · Mapa do que na moto inteira ainda vem do modelo da artista (Pulsar antiga): em vermelho no meio da casca translúcida, com a lista por objeto.

Uso: blender -b --python ref/blender/mapa_antigas.py -- <pasta das imagens>
Sem nenhum pedaço antigo, imprime "ANTIGOS 0" e não desenha.
"""
import collections
import pathlib
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import casca_ug2 as c  # noqa: E402

SAIDA = pathlib.Path(sys.argv[sys.argv.index("--") + 1]).resolve(); SAIDA.mkdir(parents=True, exist_ok=True)
sys.modules["__main__"] = c                                             # casca_ug2_pecas chama funções do script principal
bpy.ops.wm.read_factory_settings(use_empty=True)
por, quem = c.por, []


def anota(acab, V, F):
    quem.append((sys._getframe(1).f_locals.get("nome"), acab, np.asarray(V, float), len(F))); por(acab, V, F)


c.por = anota; c.casca(); c.por = por
antigos = {id(v): v for k in c.SAIDA for v, _ in c.SAIDA[k]}             # guarda a referência: o id não se repete
c.mecanica()
import casca_ug2_pecas as pecas  # noqa: E402

pecas.tudo(c.por, c.SAIDA, c.ENC)
velho = [x for k in c.SAIDA for x in c.SAIDA[k] if id(x[0]) in antigos]; novo = [x for k in c.SAIDA for x in c.SAIDA[k] if id(x[0]) not in antigos]
print("ANTIGOS", len(velho), "pedaços,", sum(len(f) for _, f in velho), "faces de", sum(len(f) for _, f in velho + novo))
por_nome = collections.defaultdict(list)
for n, a, V, k in quem:
    por_nome[n, a].append((k, V))
for (n, a), L in sorted(por_nome.items(), key=lambda x: -sum(k for k, _ in x[1])):
    V = np.vstack([v for _, v in L]); print("  ", n, a, len(L), "pedaços", sum(k for k, _ in L), "faces", *(f"{p:.2f}..{q:.2f}" for p, q in zip(V.min(0), V.max(0))))


def objeto(nome, L, cor):
    bm = bmesh.new()
    for V, F in L:
        vs = [bm.verts.new(v) for v in V]
        for f in F:
            try:
                bm.faces.new([vs[i] for i in f])
            except ValueError:
                pass
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o); o.color = cor


if velho:
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    objeto("antigo", velho, (1, .1, .05, 1)); objeto("novo", novo, (.6, .65, .7, .12))
    sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sc.display.shading.color_type = "OBJECT"; sc.world = bpy.data.worlds.new("w"); sc.render.resolution_x, sc.render.resolution_y = 1500, 900
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); bpy.context.collection.objects.link(cam); sc.camera = cam; cam.data.type = "ORTHO"; cam.data.ortho_scale = 2.15
    for n, d in (("direita", (0, -1, 0)), ("esquerda", (0, 1, 0)), ("tras", (-.7, -.7, .35)), ("frente", (.8, .6, .3))):
        d = Vector(d).normalized(); cam.location = Vector((.63, 0, .6)) + d * 4; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler(); sc.render.filepath = str(SAIDA / f"{n}.png"); bpy.ops.render.render(write_still=True)
