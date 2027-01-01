"""Confere um modelo 3D contra uma foto de fundo claro, pela silhueta.

Uso: blender -b --python ref/blender/comparar_foto.py -- <modelo.glb> <foto> <saida.png> <relatorio.json> [vista]

vista: "frente" (olhando ao longo do eixo de giro, que no laboratório é y) ou "lado" (ao longo de x).
1. Desenha a silhueta do modelo numa câmera ortográfica (branco sobre preto).
2. Recorta a peça da foto (fundo branco: tudo que for mais escuro que o fundo).
3. Põe as duas no mesmo quadro: mesmo centro (centroide) e mesmo raio externo (percentil 99 da distância ao centro).
4. Procura o giro (e o espelhamento) que mais sobrepõe e mede o IoU = área comum / área total.
5. Salva a imagem: cinza = os dois; vermelho = só na foto (falta no modelo); azul = só no modelo (sobra no modelo).
"""
import json, os
import math
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
modelo, foto, saida, relatorio = args[:4]
vista = args[4] if len(args) > 4 else "frente"
N = 320

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=aberto(modelo))
obs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
pts = np.array([o.matrix_world @ v.co for o in obs for v in o.data.vertices])
centro = pts.mean(axis=0); raio = np.linalg.norm(pts - centro, axis=1).max()

cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.ortho_scale = raio * 2.3
co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co)
if vista == "frente":
    co.location = centro + np.array([0, -raio * 4, 0]); co.rotation_euler = (math.pi / 2, 0, 0)
else:
    co.location = centro + np.array([raio * 4, 0, 0]); co.rotation_euler = (math.pi / 2, 0, math.pi / 2)
sc = bpy.context.scene; sc.camera = co
sc.render.engine = "BLENDER_WORKBENCH"
sc.display.shading.light = "FLAT"; sc.display.shading.color_type = "SINGLE"; sc.display.shading.single_color = (1, 1, 1)
sc.world = bpy.data.worlds.new("w"); sc.world.color = (0, 0, 0)
sc.display.shading.background_type = "WORLD"
sc.render.resolution_x = sc.render.resolution_y = N
sc.render.filepath = os.path.join(os.environ.get("TMPDIR") or os.path.expanduser("~/tmp"), "_silhueta.png"); sc.view_settings.view_transform = "Standard"
bpy.ops.render.render(write_still=True)
im = bpy.data.images.load(os.path.join(os.environ.get("TMPDIR") or os.path.expanduser("~/tmp"), "_silhueta.png"))
a = np.array(im.pixels[:]).reshape(N, N, 4)[::-1, :, 0] > 0.5

fo = bpy.data.images.load(foto)
w, h = fo.size
px = np.array(fo.pixels[:]).reshape(h, w, 4)[::-1, :, :3]
cinza = px.mean(axis=2)
fundo = np.median(np.concatenate([cinza[:5].ravel(), cinza[-5:].ravel(), cinza[:, :5].ravel(), cinza[:, -5:].ravel()]))
b = cinza < fundo - 0.12


def normaliza(m):
    ys, xs = np.nonzero(m)
    cy, cx = ys.mean(), xs.mean()
    r = np.percentile(np.hypot(ys - cy, xs - cx), 99)
    return cy, cx, r


def amostra(m, cy, cx, r, ang=0.0, espelho=False):
    """Reamostra m num quadro N×N com centro no centroide e raio externo = 0,42·N, girado de ang."""
    g = (np.arange(N) - N / 2) / (0.42 * N)
    yy, xx = np.meshgrid(g, g, indexing="ij")
    if espelho:
        xx = -xx
    c, s = math.cos(ang), math.sin(ang)
    ys = cy + r * (c * yy - s * xx); xs = cx + r * (s * yy + c * xx)
    yi = np.clip(np.round(ys).astype(int), 0, m.shape[0] - 1); xi = np.clip(np.round(xs).astype(int), 0, m.shape[1] - 1)
    fora = (ys < 0) | (ys >= m.shape[0]) | (xs < 0) | (xs >= m.shape[1])
    out = m[yi, xi]; out[fora] = False
    return out


B = amostra(b, *normaliza(b))
na = normaliza(a)
melhor = (0, 0, False, None)
for esp in (False, True):
    for k in range(0, 720):
        ang = math.radians(k * 0.5)
        A = amostra(a, *na, ang, esp)
        iou = (A & B).sum() / max((A | B).sum(), 1)
        if iou > melhor[0]:
            melhor = (iou, k * 0.5, esp, A)
iou, ang, esp, A = melhor
img = np.zeros((N, N, 3))
img[A & B] = (0.55, 0.55, 0.55); img[B & ~A] = (0.9, 0.2, 0.2); img[A & ~B] = (0.2, 0.55, 0.95)
saidaim = bpy.data.images.new("dif", N, N); saidaim.pixels[:] = np.concatenate([img[::-1], np.ones((N, N, 1))], axis=2).ravel()
saidaim.filepath_raw = saida; saidaim.file_format = "PNG"; saidaim.save()
r = {"modelo": modelo, "foto": foto, "vista": vista, "iou": round(float(iou), 3), "giro_graus": ang, "espelhado": bool(esp),
     "so_na_foto": round(float((B & ~A).sum() / B.sum()), 3), "so_no_modelo": round(float((A & ~B).sum() / A.sum()), 3)}
json.dump(r, open(relatorio, "w"), indent=1)
print("RESULTADO", json.dumps(r))
