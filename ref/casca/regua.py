"""P75 · Régua de julgamento: a peça do modelo vista pela mesma câmera da foto da peça solta.

Uso: blender -b --python ref/casca/regua.py -- <pasta dos scripts da casca> <pasta de saída> [--so pl,ga,ab,bo] [--cameras cameras.json]
A pasta dos scripts é ref/blender (versão atual) ou uma cópia deles num commit antigo: assim qualquer versão passa pela mesma rotina.
Peças: pl = para-lama dianteiro, ga = banco do garupa, ab = aba do tanque, bo = bolha com as abas laterais e os ombros da máscara.
Câmera (8 números, os mesmos para qualquer versão): azimute, elevação, rolagem, distância, escala e centro, achados pela silhueta (IoU) a partir de
uma varredura de ângulos em volta do lado que a foto mostra. O lado é escolha de quem leu a foto (FOTOS): a silhueta sozinha não separa frente de verso.
`--cameras` usa câmeras já achadas, só para olhar depressa durante a modelagem; a prancha dos juízes acha a câmera de cada versão.
Só a silhueta entra no ajuste; por isso a concordância da silhueta aqui não prova nada: a régua serve para o juiz comparar superfície, vinco e proporção.
"""
import json
import math
import os
import pathlib
import sys

for _v in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[_v] = "1"

import bpy
import numpy as np
from mathutils import Matrix, Vector

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "ref/casca"))
import camera_fotos as cf

CAT = RAIZ / "lab/public/catalogo/fotos"
W, H = 1024, 768
# foto, só o vermelho?, faixa de azimute, de elevação e de rolagem da varredura (graus)
FOTOS = {
    "pl": [("52JL2584-para-lama-dianteiro-chapamotoparts-3", False, (60, 140), (-10, 40), (-30, 30)), ("52JL2584-para-lama-dianteiro-chapamotoparts-4", False, (-30, 30), (30, 80), (-30, 30))],
    "ga": [("JL191004-banco-garupa-chapamotoparts-2", False, (85, 180), (30, 80), (-10, 60)), ("JL191004-banco-garupa-chapamotoparts-3", False, (-60, 80), (20, 75), (-40, 40))],
    "ab": [("52JL2621-aba-tanque-direita-chapamotoparts-2", True, (-125, -55), (-30, 30), (15, 75)), ("52JL2620-aba-tanque-esquerda-chapamotoparts-3", True, (10, 100), (-20, 40), (-90, -30))],
    "bo": [("JL184000-bolha-chapamotoparts-2", False, (-90, 90), (0, 70), (-60, 60)), ("JL184000-bolha-chapamotoparts-3", False, (-90, 90), (0, 70), (-60, 60))],
}


def pecas(pasta):
    """Malhas de cada peça, montadas pelas próprias funções da casca. No banco e na aba, só o que é da peça solta."""
    sys.path.insert(0, str(pasta))
    import casca_ug2_corpo as corpo
    import casca_ug2_detalhe as d
    from casca_ug2_pecas import espelho
    enc = json.load(open(RAIZ / "dados/casca-ug2-encaixes.json")); dois = lambda m: (m, espelho(m))

    def roda(f):
        s = []; dic = {}

        def P(acab, *ms):
            for m in ms:
                m = (np.asarray(m[0], float), [list(q) for q in m[1]]); s.append((acab, *m)); dic.setdefault(acab, []).append(m)
        f(P, dic); return s
    out = {"pl": [m for m in roda(lambda P, _: d.paralama(P, dois, enc["entreEixos"], enc["raioD"])) if not (m[0] == "prata")]}
    out["ga"] = [m for m in roda(lambda P, _: corpo.bancos(P)) if m[1][:, 0].max() < .30]
    out["ab"] = [m for m in roda(lambda P, s: corpo.tanque(P, dois, s)) if m[0] == "pintura" and m[1][:, 0].min() > .79]
    out["bo"] = [m for m in roda(lambda P, _: d.cobertura(P, dois)) if m[0] in ("fume", "brilho", "mascara", "sulco") and m[1][:, 2].max() > 1.0]
    return out


def triangulos(ms):
    V, F, n = [], [], 0
    for _, v, f in ms:
        V.append(v); F += [[q[0] + n, q[i] + n, q[i + 1] + n] for q in f for i in range(1, len(q) - 1)]; n += len(v)
    return np.concatenate(V), np.array(F)


def alfa_foto(nome, vermelho):
    import subprocess
    png = pathlib.Path(os.environ.get("TMPDIR", "/tmp")) / f"{nome}.png"; subprocess.run(["convert", str(CAT / f"{nome}.webp"), str(png)], check=True, stderr=subprocess.DEVNULL)
    p = cf.ler_alfa(png); rgb = p[..., :3]
    m = (rgb[..., 0] - rgb[..., 1:].min(-1) > .16) if vermelho else (rgb.min(-1) < .90)
    m = ~cf.cresce(~cf.cresce(m)); return m if p[..., 3].min() > .5 else m & (p[..., 3] > .5)


def ajusta(arg):
    """Varre os ângulos com pouca resolução e refina os melhores."""
    P, alfa, o, az, el, ro = arg; cf.ALVO = o; cf.W, cf.H = W, H
    def custo(c, a, p, esc):
        if not (.5 < c[3] < 8 and c[4] > 50 and all(a - 12 <= x <= b + 12 for x, (a, b) in zip(c[:3], (az, el, ro)))):          # não foge do lado lido na foto
            return 9.0
        m = cf.mancha(p, c, esc); return 1 - (m & a).sum() / max(1, (m | a).sum())
    ys, xs = np.nonzero(alfa); centro, area = np.array([xs.mean(), ys.mean()]), alfa.sum(); R = []
    a = cf.reduz(alfa, .125); p = P[::25]
    for A in np.arange(az[0], az[1] + 1, 12):
        for E in np.arange(el[0], el[1] + 1, 10):
            for G in np.arange(ro[0], ro[1] + 1, 12):
                c = np.array([A, E, G, 1.6, 1000, W / 2, H / 2], float)
                for _ in range(2):
                    m = cf.mancha(p, c, .125); y, x = np.nonzero(m)
                    if not len(x):
                        break
                    c[4] *= math.sqrt(area / (len(x) * 64)); m = cf.mancha(p, c, .125); y, x = np.nonzero(m)
                    if len(x):
                        c[5:] += centro - (np.array([x.mean(), y.mean()]) + .5) * 8
                R.append((custo(c, a, p, .125), c))
    R.sort(key=lambda r: r[0]); fins = []
    for _, c in R[:8]:
        for esc, k, passo in ((.125, 25, 1), (.25, 8, .5), (.5, 1, .25)):
            a = cf.reduz(alfa, esc); p = P[::k]
            for _ in range(2):
                c, y = cf.nelder(lambda q: custo(q, a, p, esc), c, np.array([8, 8, 8, .5, 80, 15, 15]) * passo, 90 if esc < .5 else 45)
        fins.append((y, c))
    y, c = min(fins, key=lambda r: r[0]); return [round(float(q), 3) for q in c], round(1 - float(y), 4)


def desenha(ms, c, o, saida):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "BLENDER_WORKBENCH"; sh = s.display.shading
    sh.light = "STUDIO"; sh.color_type = "OBJECT"; sh.show_cavity = True; sh.show_object_outline = True; s.world = bpy.data.worlds.new("w"); s.world.color = (.9, .9, .9); sh.background_type = "WORLD"
    for k, (acab, v, f) in enumerate(ms):
        me = bpy.data.meshes.new(str(k)); me.from_pydata([tuple(q) for q in v], [], f); ob = bpy.data.objects.new(str(k), me); s.collection.objects.link(ob); ob.color = (.03, .03, .03, 1) if acab == "sulco" else (.20, .21, .23, 1)
        bpy.context.view_layer.objects.active = ob
        with bpy.context.temp_override(object=ob, active_object=ob, selected_editable_objects=[ob], selected_objects=[ob]):
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(28 if acab == "mascara" else 40 if acab == "fume" else 35))
    s.render.resolution_x, s.render.resolution_y = W, H; cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s.collection.objects.link(cam); s.camera = cam; cam.data.sensor_width = 36; cam.data.clip_start = .02
    az, el, ro, d, e, cx, cy = c; a, b, r = (math.radians(q) for q in (az, el, ro)); f = Vector((math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b))); di = Vector((-math.sin(a), math.cos(a), 0)); ci = f.cross(di)
    di, ci = di * math.cos(r) + ci * math.sin(r), ci * math.cos(r) - di * math.sin(r); q = Vector(o) + f * d
    cam.matrix_world = Matrix(((di.x, ci.x, f.x, q.x), (di.y, ci.y, f.y, q.y), (di.z, ci.z, f.z, q.z), (0, 0, 0, 1))); cam.data.lens = e * d * 36 / W; cam.data.shift_x = (W / 2 - cx) / W; cam.data.shift_y = (cy - H / 2) / W
    s.render.filepath = str(saida); bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; saida = pathlib.Path(a[1]).resolve(); saida.mkdir(parents=True, exist_ok=True); so = a[a.index("--so") + 1].split(",") if "--so" in a else list(FOTOS)
    M = pecas(pathlib.Path(a[0]).resolve()); tarefas, chaves = [], []
    for k in so:
        for i, (nome, verm, az, el, ro) in enumerate(FOTOS[k]):
            ms = M[k]
            if k == "ab":                                                # a foto mostra um lado só: 2621 é a direita, 2620 a esquerda
                lado = -1 if "2621" in nome else 1; ms = [m for m in ms if m[1][:, 1].mean() * lado > 0]
            V, F = triangulos(ms); o = (V.min(0) + V.max(0)) / 2; tarefas.append((cf.amostrar(V, F, 260000), alfa_foto(nome, verm), o, az, el, ro)); chaves.append((k, i, nome, ms, o))
    if "--cameras" in a:
        J = json.load(open(a[a.index("--cameras") + 1]))
        for k, i, nome, ms, o in chaves:
            desenha(ms, J[f"{k}-{i}"]["camera"], J[f"{k}-{i}"]["alvo"], saida / f"{k}-{i}.png")
        sys.exit()
    import multiprocessing as mp
    with mp.get_context("fork").Pool(min(8, len(tarefas))) as ex:
        R = ex.map(ajusta, tarefas, chunksize=1)
    reg = {}
    for (k, i, nome, ms, o), (c, iou) in zip(chaves, R):
        print("REGUA", k, i, iou, c); desenha(ms, c, o, saida / f"{k}-{i}.png"); reg[f"{k}-{i}"] = {"foto": nome, "camera": c, "alvo": [round(float(q), 4) for q in o], "iou": iou}
    json.dump(reg, open(saida / "cameras.json", "w"), indent=1)
