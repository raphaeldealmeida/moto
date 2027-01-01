"""Confere uma roda 3D contra uma foto pela silhueta, com a câmera da foto (perspectiva e inclinação). Feito na P86.

Uso: blender -b --python ref/blender/comparar_perspectiva.py -- <roda.glb> <foto> <prefixo da saída> <disco|coroa> <limiar, ex. 0.1> <cx,cy,vx,vy>

`disco` olha do lado y negativo; `coroa`, do positivo. `cx,cy`: centro da face do cubo que olha para a câmera; `vx,vy`: pé da válvula; os dois em
pixels da foto. Eles são obrigatórios porque a roda se repete a cada 72 graus: sem a válvula, o ajuste para no par de raios errado, e sem o
centro do cubo não se sabe que lado está mais longe. O `comparar_foto.py` só tem vista reta e serve para foto sem inclinação.
Só a câmera se ajusta, nunca a forma. Vale para aro de 464 mm de diâmetro por fora, com a válvula na posição da roda traseira.
A malha `pneu` fica de fora. Leva alguns minutos por foto. IoU alto em foto usada para modelar não prova nada: diga sempre se a foto ficou de fora."""
import bpy, sys, math, json, os
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402
glb, foto, pref, lado, lim = sys.argv[sys.argv.index("--") + 1:][:5]; marcas = [float(v) for v in sys.argv[-1].split(",")]; lim = float(lim); N = 360
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=aberto(glb))
G = Matrix.Rotation(-math.pi / 2, 4, "X")                       # de volta ao referencial do arquivo: eixo em Y
for o in list(bpy.data.objects):
    if o.type != "MESH" or o.name == "pneu": bpy.data.objects.remove(o); continue
    m = o.matrix_world.copy(); o.data.transform(G @ m); o.matrix_world = Matrix()
f = bpy.data.images.load(foto); w, h = f.size; px = np.array(f.pixels[:]).reshape(h, w, 4)[::-1, :, :3]; T = max(w, h)
b = px.mean(2) < 1 - lim; q = np.zeros((T, T), bool); y0, x0 = (T - h) // 2, (T - w) // 2; q[y0:y0 + h, x0:x0 + w] = b
ix = ((np.arange(N) + .5) * T / N).astype(int); foto_m = q[np.ix_(ix, ix)]
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); S.collection.objects.link(cam); S.camera = cam; cam.data.sensor_width = 36; cam.data.clip_start = .01
R = S.render; R.engine = "BLENDER_WORKBENCH"; R.resolution_x = R.resolution_y = N; R.film_transparent = True; R.image_settings.file_format = "PNG"; S.display.render_aa = "OFF"; S.view_settings.view_transform = "Standard"
sg = -1 if lado == "disco" else 1; tmp = os.environ["TMPDIR"] + "/cam-" + os.path.basename(pref) + ".png"
def poe(p):
    """p: fase da roda (graus), inclinação (graus do eixo), giro na imagem, distância (m), focal relativa (tamanho), cx, cy"""
    az, inc, giro, D, tam, cx, cy = p; a, i = math.radians(az), math.radians(inc)
    d = Vector((math.sin(i) * math.cos(a), sg * math.cos(i), math.sin(i) * math.sin(a))); up = Vector((-math.sin(a), 0, math.cos(a)))
    zc = d; xc = up.cross(zc).normalized(); yc = zc.cross(xc); M = Matrix((xc, yc, zc)).transposed().to_4x4(); cam.matrix_world = Matrix.Translation(d * D) @ M @ Matrix.Rotation(math.radians(giro), 4, "Z")
    cam.data.lens = 36 * tam * D / .464; cam.data.shift_x = cx; cam.data.shift_y = cy
def mascara(p):
    poe(p); R.filepath = tmp; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(tmp); m = np.array(im.pixels[:]).reshape(N, N, 4)[::-1, :, 3] > .5; bpy.data.images.remove(im); return m
def cheia(m):
    o = np.zeros_like(m)
    for k in np.nonzero(m.any(1))[0]: x = np.nonzero(m[k])[0]; o[k, x[0]:x[-1] + 1] = True
    return o
iou = lambda a, c: (a & c).sum() / max((a | c).sum(), 1)
def nm(fn, x, passo, n):
    P = [np.array(x, float)] + [np.array(x, float) + np.eye(len(x))[k] * passo[k] for k in range(len(x))]; F = [fn(v) for v in P]
    for _ in range(n):
        o = np.argsort(F); P = [P[k] for k in o]; F = [F[k] for k in o]; c = np.mean(P[:-1], 0); r = c + (c - P[-1]); fr = fn(r)
        if fr < F[0]:
            e = c + 2 * (c - P[-1]); fe = fn(e); P[-1], F[-1] = (e, fe) if fe < fr else (r, fr)
        elif fr < F[-2]: P[-1], F[-1] = r, fr
        else:
            k = c + .5 * (P[-1] - c); fk = fn(k)
            if fk < F[-1]: P[-1], F[-1] = k, fk
            else: P = [P[0]] + [P[0] + .5 * (v - P[0]) for v in P[1:]]; F = [F[0]] + [fn(v) for v in P[1:]]
    k = int(np.argmin(F)); return P[k], F[k]
fc = cheia(foto_m); ys, xs = np.nonzero(fc); cx, cy = -(xs.mean() / N - .5), (ys.mean() / N - .5); tam = (ys.max() - ys.min()) / N
# Marcas: centro da face do cubo que olha para a câmera e o pé da válvula (ou o furo), lidos na foto em pixels. Fixam o sentido da inclinação e o giro da roda.
MARCAS = (marcas[:2], marcas[2:])
VA = math.radians(-36.5); P3 = [Vector((0, .069 * sg, 0)), Vector((.1955 * math.sin(VA), 0, .1955 * math.cos(VA)))]
def proj(P, n=1.0):
    q = cam.matrix_world.inverted() @ P; k = cam.data.lens / 36; return np.array(((.5 + k * q.x / -q.z - cam.data.shift_x) * n, (.5 - k * q.y / -q.z + cam.data.shift_y) * n))
alvo = [np.array(((x + x0) / T, (y + y0) / T)) for x, y in MARCAS]
def longe(p): poe(p); return [float(np.linalg.norm(proj(a) - c)) for a, c in zip(P3, alvo)]
pun = lambda v: 1e3 * max(0, .3 - v[2]) + 1e3 * max(0, v[2] - 2.5) + 1e3 * max(0, -v[0])
cand = []
for inc in (10, 25, 45):
    for giro in range(0, 360, 30):
        v = [inc, giro, .7, tam, cx, cy]; az = min(range(0, 360, 5), key=lambda a: sum(longe([a] + v))); cand.append((sum(longe([az] + v)), [az] + v))
cand.sort(key=lambda x: x[0]); fn = lambda p: -iou(cheia(mascara(p)), fc) + 4 * sum(longe(p)) + pun(p[1:]); saidas = []
for _, p in cand[:4]:
    p, s = nm(fn, p, [8, 6, 8, .12, .03, .02, .02], 150); saidas.append((s, list(p)))
s, p = min(saidas, key=lambda x: x[0]); p1, s = nm(fn, p, [2, 2, 2, .08, .01, .01, .01], 140); p1 = list(p1)
aba = iou(cheia(mascara(p1)), fc); so_aba = iou(mascara(p1), foto_m); d1 = [round(x * T, 1) for x in longe(p1)]
fn2 = lambda p: -iou(mascara(p), foto_m) + pun(p[1:]) + 1e3 * max(0, abs(p[0] - p1[0]) - 9); p2 = p1
for passo in ([4, 4, 4, .1, .012, .01, .01], [-3, -3, -3, .08, .008, -.006, -.006], [1.5, 1.5, 1.5, .05, .005, .004, .004]): p2, s2 = nm(fn2, p2, passo, 130)
m = mascara(p2); r = {"foto": os.path.basename(foto), "iou_contorno_das_abas": round(float(aba), 3), "iou_silhueta_camera_das_abas": round(float(so_aba), 3), "iou_silhueta_camera_refinada": round(float(-s2), 3),
     "marcas_px": [d1, [round(x * T, 1) for x in longe(p2)]], "so_na_foto": round(float((foto_m & ~m).sum() / foto_m.sum()), 3), "so_no_modelo": round(float((m & ~foto_m).sum() / m.sum()), 3), "camera_fase_incl_giro_dist_tam_cx_cy": [round(float(x), 4) for x in p2], "camera_das_abas": [round(float(x), 4) for x in p1]}
def dif(m, nome):
    g = np.ones((N, N, 3)); g[m & foto_m] = .6; g[foto_m & ~m] = (.9, .2, .2); g[m & ~foto_m] = (.2, .5, .95); im = bpy.data.images.new(nome, N, N); im.pixels[:] = np.concatenate([g[::-1], np.ones((N, N, 1))], 2).ravel(); im.filepath_raw = f"{pref}-{nome}.png"; im.file_format = "PNG"; im.save()
dif(m, "dif"); dif(mascara(p1), "dif-abas"); json.dump(r, open(pref + ".json", "w"), indent=1, ensure_ascii=False); print("RESULTADO", json.dumps(r, ensure_ascii=False))
