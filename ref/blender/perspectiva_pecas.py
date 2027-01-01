"""Câmera em perspectiva de uma foto de peça, e as mesmas peças vistas por ela. Feito na P109.

O `comparar_perspectiva.py` só serve para a roda (pede o pé da válvula e o aro de 464 mm); aqui o método é o mesmo, para qualquer peça com
círculos conhecidos: só a câmera se ajusta, nunca a forma.

Uso: blender -b --python ref/blender/perspectiva_pecas.py -- <config.json>
config: {"saida": pasta, "eixos": [[x local no GLB], [y], [z]], "origem": [mm no GLB],
  "cameras": {"boca": {"foto": arquivo, "glb": arquivo, "pecas": [...], "limiar": 0.06, "inicio": [az, inc, giro, D, f, cx, cy],
      "circulos": [[[x, y, z], raio, [x0, x1, y0, y1]], ...], "silhueta": true}},
  "imagens": {"nome": {"camera": "boca", "glbs": [...], "pecas": [...], "cor": {"peça": [r, g, b]}}}}
Círculos: no plano perpendicular ao Z local, com a caixa deles lida na foto, em pontos (null: lado que não se vê). Câmera: azimute e inclinação a partir do
Z local (graus), giro na imagem, distância até a origem (mm), focal em pontos e centro óptico em pontos. Se a câmera já tem "p", ela não é ajustada.
Grava cameras.json (com o erro de cada círculo e a sobreposição das silhuetas), <câmera>-dif.png e as imagens. Sobreposição alta com foto usada para modelar não prova nada.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

cfg = json.load(open(sys.argv[sys.argv.index("--") + 1])); SAIDA = os.path.abspath(cfg["saida"]); os.makedirs(SAIDA, exist_ok=True)
E = Matrix([(*v, 0) for v in cfg["eixos"]] + [(0, 0, 0, 1)]); O = Vector(cfg["origem"])


def cena(glbs, pecas):
    """As peças em mm, no referencial local."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for g in glbs:
        bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(g)))
    out = {}
    for o in list(bpy.context.scene.objects):
        if o.name not in pecas:
            bpy.data.objects.remove(o); continue
        o.data.transform(E @ Matrix.Translation(-O) @ Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world); o.matrix_world = Matrix(); out[o.name] = o
    falta = set(pecas) - set(out)
    if falta:
        raise SystemExit(f"peças que não existem: {falta}")
    return out


LONGE = 450                                                                   # mm: foto de mão. Sem teto, círculos vistos quase de frente levam a câmera ao infinito


def base(p):
    az, inc, giro = (math.radians(v) for v in p[:3]); d = np.array((math.sin(inc) * math.cos(az), math.sin(inc) * math.sin(az), math.cos(inc)))
    up = np.array((math.cos(inc) * math.cos(az), math.cos(inc) * math.sin(az), -math.sin(inc))); r = np.cross(up, d); c, s = math.cos(giro), math.sin(giro)
    return r * c + up * s, up * c - r * s, d                           # direita, alto e da peça para a câmera


def projeta(p, P):
    r, u, d = base(p); q = np.asarray(P, float); prof = p[3] - q @ d
    return np.stack([p[5] + p[4] * (q @ r) / prof, p[6] - p[4] * (q @ u) / prof], -1)


def erros(p, circ):
    out = []
    for c, r, cx in circ:
        a = np.linspace(0, 2 * math.pi, 361); q = projeta(p, np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a), np.full(361, c[2])], -1))
        for v, t in zip((q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max()), cx):
            if t is not None:
                out.append(v - t)
    return np.array(out)


def gauss(fn, p, n=200):
    p = np.array(p, float); passo = np.array((.05, .05, .05, .2, 1, .2, .2)); lam = 1e-2; f = fn(p)
    for _ in range(n):
        J = np.stack([(fn(p + np.eye(7)[k] * passo[k]) - fn(p - np.eye(7)[k] * passo[k])) / 2 for k in range(7)], 1); A = J.T @ J
        q = p - np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-9), J.T @ f) * passo; g = fn(q)
        if 50 < q[3] < LONGE and g @ g < f @ f:
            p, f, lam = q, g, max(lam / 3, 1e-9)
        else:
            lam = min(lam * 4, 1e9)
    return p


def poe(p, w, h, k=1.0):
    """Câmera do Blender com a projeção de `projeta`, para uma imagem de w x h pontos da foto, ampliada `k` vezes."""
    sc = bpy.context.scene; cam = bpy.data.cameras.new("c"); ob = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(ob); sc.camera = ob
    r, u, d = base(p); c = d * p[3]; ob.matrix_world = Matrix([(*x, y) for x, y in zip(zip(r, u, d), c)] + [(0, 0, 0, 1)])
    T = max(w, h); cam.sensor_fit = "AUTO"; cam.sensor_width = 36; cam.lens = 36 * p[4] / T; cam.clip_start = 1; cam.clip_end = 1e5
    cam.shift_x = -(p[5] - w / 2) / T; cam.shift_y = (p[6] - h / 2) / T; sc.render.resolution_x, sc.render.resolution_y = round(w * k), round(h * k); sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"
    return ob


def mascara(p, w, h):
    sc = bpy.context.scene; ob = poe(p, w, h); sc.render.engine = "BLENDER_WORKBENCH"; sc.display.render_aa = "OFF"; sc.render.filepath = f"{SAIDA}/.m.png"; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(sc.render.filepath); m = np.array(im.pixels[:]).reshape(h, w, 4)[::-1, :, 3] > .5; bpy.data.images.remove(im); cam = ob.data; bpy.data.objects.remove(ob); bpy.data.cameras.remove(cam); return m


iou = lambda a, b: float((a & b).sum() / max((a | b).sum(), 1))


def ajusta(nome, c):
    im = bpy.data.images.load(os.path.abspath(c["foto"])); w, h = im.size; px = np.array(im.pixels[:]).reshape(h, w, 4)[::-1, :, :3]; foto = px.min(2) < 1 - c.get("limiar", .06)
    circ = c["circulos"]; p = gauss(lambda q: erros(q, circ), c["inicio"]); cena([c["glb"]], c["pecas"]); antes = iou(mascara(p, w, h), foto)
    if c.get("silhueta"):                                                     # a silhueta afina, sem soltar os círculos
        fn = lambda q: -iou(mascara(q, w, h), foto) + 2e-3 * float(np.sqrt((erros(q, circ) ** 2).mean())); passo = np.array((1.5, 1.5, 1, 6, 30, 4, 4)); s = fn(p)
        for _ in range(5):
            for k in range(7):
                for sg in (1, -1):
                    while True:
                        q = p + np.eye(7)[k] * passo[k] * sg; v = fn(q)
                        if v >= s - 1e-6:
                            break
                        p, s = q, v
                q = p.copy(); q[3] += passo[3]; q[4] *= q[3] / p[3]; v = fn(q)          # distância e focal andam juntas
                if v < s - 1e-6:
                    p, s = q, v
            passo /= 1.8
    m = mascara(p, w, h); g = np.ones((h, w, 3)); g[m & foto] = .6; g[foto & ~m] = (.9, .2, .2); g[m & ~foto] = (.2, .5, .95)
    d = bpy.data.images.new("d", w, h); d.pixels[:] = np.concatenate([g[::-1], np.ones((h, w, 1))], 2).ravel(); d.filepath_raw = f"{SAIDA}/{nome}-dif.png"; d.file_format = "PNG"; d.save()
    return {"p": [round(float(v), 3) for v in p], "tamanho": [w, h], "erro_px": [round(float(v), 1) for v in erros(p, circ)], "silhueta_so_circulos": round(antes, 4), "silhueta": round(iou(m, foto), 4)}


def imagem(nome, f, cams):
    obs = cena(f["glbs"], f["pecas"]); c = cams[f["camera"]]; w, h = c["tamanho"]; sc = bpy.context.scene; poe(c["p"], w, h, f.get("amplia", 1.5)); r, u, d = (Vector(v) for v in base(c["p"]))
    if f.get("recorte"):                                                      # [x0, y0, x1, y1] em pontos da foto
        x0, y0, x1, y1 = f["recorte"]; R = sc.render; R.use_border = R.use_crop_to_border = True; R.border_min_x, R.border_max_x, R.border_min_y, R.border_max_y = x0 / w, x1 / w, 1 - y1 / h, 1 - y0 / h
    sc.render.engine = "CYCLES"; sc.cycles.samples = f.get("amostras", 64); sc.cycles.use_denoising = False
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; b = wd.node_tree.nodes["Background"].inputs; b[0].default_value = (1, 1, 1, 1); b[1].default_value = .7
    for n, o in obs.items():
        m = bpy.data.materials.new(n); m.use_nodes = True; q = m.node_tree.nodes["Principled BSDF"].inputs; q["Base Color"].default_value = (*f.get("cor", {}).get(n, (.36, .37, .4)), 1); q["Roughness"].default_value = .5; q["Metallic"].default_value = .3; o.data.materials.clear(); o.data.materials.append(m)
    s = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); s.data.energy = 2; s.data.angle = .25; bpy.context.collection.objects.link(s); s.matrix_world = (d + u * .9 + r * .5).to_track_quat("Z", "Y").to_matrix().to_4x4()
    sc.render.filepath = f"{SAIDA}/{nome}.png"; bpy.ops.render.render(write_still=True)


cams = {}
for n, c in cfg["cameras"].items():
    cams[n] = c if "p" in c else ajusta(n, c); print("CAMERA", n, json.dumps({k: v for k, v in cams[n].items() if k in ("p", "erro_px", "silhueta", "silhueta_so_circulos")}))
json.dump(cams, open(f"{SAIDA}/cameras.json", "w"), indent=1)
for n, f in cfg.get("imagens", {}).items():
    imagem(n, f, cams)
if os.path.exists(f"{SAIDA}/.m.png"):
    os.remove(f"{SAIDA}/.m.png")
print("OK", len(cfg.get("imagens", {})), "imagens em", SAIDA)
