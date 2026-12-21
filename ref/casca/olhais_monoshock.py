"""P13 · Olhais do monoshock na casca de terceiros (L0): o que dá e o que não dá para tirar dela.

Uso (sem tela):
  blender -b --python ref/casca/olhais_monoshock.py -- <casca.glb> <foto.jpg> <camera.json> <saida_prefixo>

- <casca.glb>: lab/public/pecas/terceiros/ns200-casca.glb (já no referencial ISO do laboratório, origem no contato
  traseiro, sem mudança de escala; ver ref/blender/casca.py).
- <foto.jpg>: manuais/img/om-br/localizacao-pecas.jpg (lado direito, manual BR, p. 9).
- <camera.json>: {"c": [s, ψ, θ, φ, u0, v0]}, a câmera das âncoras (pneus e disco) de lab/src/pecas/reprojecao.ts
  (avaliarFoto(fotos[0]).global.c), no referencial do modelo (escala real).
- Grava <saida>-relatorio.json, <saida>-sobre-foto.png (casca projetada sobre a foto, recorte da traseira) e
  <saida>-fatia.png (corte no plano do meio, |y| < 3 cm, com o eixo do amortecedor e a linha da balança).

Método:
1. Isola o amortecedor pelos materiais: mola ("rojo", objeto Circle), haste ("metal", Cylinder.145), corpo
   ("oro", Cylinder.147) e reservatório ("plastico negro gris", Cylinder.146). O eixo sai da PCA dos vértices da mola.
2. Procura olhais: anéis com eixo em y nas pontas do amortecedor. Varre todos os vértices da casca num cilindro de
   raio 45 mm em volta do eixo e anota até onde há geometria (t, mm ao longo do eixo, a partir do centro da mola).
3. Leva a casca para a escala real: origem no eixo traseiro, escala s = entre-eixos da ficha / entre-eixos da casca.
4. Confere a casca na região contra a foto BR: projeta a casca com a câmera das âncoras e mede, no plano do meio,
   a distância dos pontos da casca às marcas da foto já retroprojetadas (pivô da balança, ponto da mola).
"""
import json
import math
import sys

import bpy
import numpy as np

casca, foto, camjson, saida = sys.argv[sys.argv.index("--") + 1:][:4]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=casca)
objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]


def verts(o):
    return np.array([tuple(o.matrix_world @ v.co) for v in o.data.vertices])


V = {o.name: verts(o) for o in objs}
MAT = {o.name: (o.data.materials[0].name if o.data.materials and o.data.materials[0] else "") for o in objs}

# Fatos usados (dados/fatos.json) — lidos aqui para não copiar número à mão.
F = {f["id"]: f for f in json.load(open("dados/fatos.json"))["fatos"]}   # rodar da raiz do repositório
L, Rt = F["moto.entre_eixos"]["valor"], F["pneu.t.raio"]["valor"]
bc, ba = F["balanca.comprimento"]["valor"], F["balanca.angulo_pivo"]["valor"]
mx, mz = F["monoshock.x_foto"]["valor"], F["monoshock.z_foto"]["valor"]

# Rodas da casca (como em ref/blender/casca.py): centros pelos materiais das rodas.
def caixa_mat(nome):
    P = np.vstack([V[n] for n in V if nome in MAT[n].lower()])
    return P.min(0), P.max(0)


lt, ht = caixa_mat("rueda atras")
ld, hd = caixa_mat("rueda delntera")
eixo_t = (lt + ht) / 2
eixo_d = (ld + hd) / 2
L_casca = abs(eixo_d[0] - eixo_t[0])
R_casca = (ht[2] - lt[2]) / 2
s = L / L_casca                        # escala pelo entre-eixos (a mais longa base que a casca tem)
s_raio = Rt / R_casca                  # escala pelo raio traseiro (a outra conferência registrada em moto.ts)


def real(p):
    """Casca → referencial do modelo (escala real): origem no contato traseiro, eixo traseiro em z = Rt."""
    p = np.asarray(p, float)
    return (p - eixo_t) * s + np.array([0.0, 0.0, Rt])


def rel_eixo(p):
    """Casca → (x à frente do eixo traseiro, z acima dele), escala real, plano lateral."""
    q = (np.asarray(p, float) - eixo_t) * s
    return q[..., [0, 2]]


# 1. Eixo do amortecedor pela mola
mola = V["Circle"]
c0 = mola.mean(0)
_, sv, vt = np.linalg.svd(mola - c0, full_matrices=False)
ax = vt[0] * np.sign(vt[0][2])
tm = (mola - c0) @ ax
raio_mola = float(np.median(np.linalg.norm((mola - c0) - np.outer(tm, ax), axis=1)))
inclinacao = math.degrees(math.atan2(ax[2], ax[0]))

# 2. Até onde há geometria ao longo do eixo (todas as malhas)
faixa = {}
for n, P in V.items():
    d = P - c0
    t = d @ ax
    r = np.linalg.norm(d - np.outer(t, ax), axis=1)
    m = (r < 0.045) & (np.abs(t) < 0.35)
    if m.sum():
        faixa[n] = {"material": MAT[n], "vertices": int(m.sum()), "t_min_mm": round(float(t[m].min()) * 1000, 1),
                    "t_max_mm": round(float(t[m].max()) * 1000, 1)}
AMORT = ["Circle", "Cylinder.145", "Cylinder.147", "Cylinder.146"]
t_baixo = min(faixa[n]["t_min_mm"] for n in AMORT if n in faixa) / 1000
t_cima = max(faixa[n]["t_max_mm"] for n in AMORT if n in faixa) / 1000


# Olhal = anel com eixo em y na ponta do amortecedor. Primeiro critério: há alguma geometria além da ponta, no eixo?
def alem(t0, sentido):
    cont = 0
    for n, P in V.items():
        d = P - c0
        t = d @ ax
        r = np.linalg.norm(d - np.outer(t, ax), axis=1)
        m = (r < 0.045) & ((t - t0) * sentido > 0.002) & ((t - t0) * sentido < 0.06)
        cont += int(m.sum())
    return cont


vazio_cima = alem(t_cima, +1)

ponta_cima = c0 + ax * t_cima
ponta_baixo = c0 + ax * t_baixo

# 3. Balança: quanto da balança a casca tem entre o eixo e o pivô (vértices no faixa lateral dos braços)
bracos = {}
for n, P in V.items():
    m = (np.abs(P[:, 1]) > 0.04) & (np.abs(P[:, 1]) < 0.15) & (P[:, 2] > 0.2) & (P[:, 2] < 0.47)
    for x0 in np.arange(0.10, 0.60, 0.05):
        k = m & (P[:, 0] >= x0) & (P[:, 0] < x0 + 0.05)
        if k.sum():
            bracos.setdefault(round(float(x0), 2), {})[n] = int(k.sum())

# Parafusos de mesmo x-z nos dois lados (candidatos a pivô): Cylinder.107 (esq.) e Cylinder.007 (dir., recorte).
def centro_recorte(n, cx, cz, lado):
    P = V[n]
    m = (np.abs(P[:, 0] - cx) < 0.02) & (np.abs(P[:, 2] - cz) < 0.02) & (np.sign(P[:, 1]) == lado)
    return P[m].mean(0)


paraf_esq = V["Cylinder.107"].mean(0)
paraf_dir = centro_recorte("Cylinder.007", 0.564, 0.38, -1)
paraf_quadro = centro_recorte("Cylinder.007", 0.508, 0.482, -1)

# Pivô e ponto da mola segundo a foto BR (fatos), no plano (x à frente do eixo traseiro, z acima dele)
pivo_foto = np.array([bc * math.cos(ba), bc * math.sin(ba)])
mola_foto = np.array([mx, mz])


def dist_linha(p, a, d):
    v = p - a
    return float(abs(v[0] * d[1] - v[1] * d[0]) / np.hypot(*d))


ax2 = np.array([ax[0], ax[2]])
c2 = rel_eixo(c0)
erro_mola_eixo = dist_linha(mola_foto, c2, ax2)        # distância do ponto da foto ao eixo do amortecedor da casca
pivo_cands = {"parafuso_dir_suporte_pedaleira": paraf_dir, "parafuso_esq_suporte_pedaleira": paraf_esq,
              "parafuso_quadro_dir": paraf_quadro}
erro_pivo = {k: {"casca_rel_eixo_m": rel_eixo(p).round(4).tolist(),
                 "erro_mm": round(float(np.linalg.norm(rel_eixo(p) - pivo_foto)) * 1000, 1)} for k, p in pivo_cands.items()}


# Interseção do eixo do amortecedor da casca com a linha pivô–eixo da foto (e com ela deslocada 0 a 6 cm para cima)
def corte(h):
    u = np.array([math.cos(ba), math.sin(ba)])
    nrm = np.array([-u[1], u[0]])
    # c2 + a*ax2 = b*u + h*nrm  →  resolve a, b
    A = np.array([[ax2[0], -u[0]], [ax2[1], -u[1]]])
    a, b = np.linalg.solve(A, h * nrm - c2)
    return float(bc - b)                                   # distância do pivô ao longo da balança


cortes = {f"{h * 100:.0f}cm": round(corte(h), 4) for h in (0.0, 0.03, 0.06)}

# Ponta de baixo da casca, projetada na balança da foto (o olhal fica nela ou abaixo dela, no eixo)
pb = rel_eixo(ponta_baixo)
u = np.array([math.cos(ba), math.sin(ba)])
dist_ponta_baixo = float(bc - pb @ u)
alt_ponta_baixo = float(pb[0] * -u[1] + pb[1] * u[0])

# 4. Sobreposição na foto (câmera das âncoras)
cam = json.load(open(camjson))["c"]


def projetar(c, p):
    S, psi, th, phi, u0, v0 = c
    x1 = p[:, 0] * math.cos(psi) - p[:, 1] * math.sin(psi)
    y1 = p[:, 0] * math.sin(psi) + p[:, 1] * math.cos(psi)
    z2 = y1 * math.sin(th) + p[:, 2] * math.cos(th)
    a, b = x1, -z2
    return np.stack([u0 + S * (a * math.cos(phi) - b * math.sin(phi)), v0 + S * (a * math.sin(phi) + b * math.cos(phi))], 1)


img = bpy.data.images.load(foto)
W, H = img.size
px = np.array(img.pixels[:]).reshape(H, W, 4)[::-1].copy()   # linha 0 = topo
cores = {"amort": (1, 0.85, 0), "paraf": (0, 0.9, 1), "outros": (0.1, 0.8, 0.2)}
for n, P in V.items():
    grupo = "amort" if n in AMORT else ("paraf" if n in ("Cylinder.107",) else "outros")
    if grupo == "outros" and not (MAT[n] in ("negro brillante", "metal", "Black")):
        continue
    q = projetar(cam, real(P))
    for (uu, vv) in q:
        i, j = int(round(vv)), int(round(uu))
        if 0 <= i < H and 0 <= j < W:
            if grupo == "outros":
                px[i, j, :3] = 0.6 * px[i, j, :3] + 0.4 * np.array(cores[grupo])
            else:
                px[i, j, :3] = cores[grupo]
# marcas da foto (pivô e mola) em magenta, casca: eixo do amortecedor em amarelo
def cruz(uu, vv, cor, r=6):
    for k in range(-r, r + 1):
        for (i, j) in ((int(vv) + k, int(uu)), (int(vv), int(uu) + k)):
            if 0 <= i < H and 0 <= j < W:
                px[i, j, :3] = cor


for p2 in (pivo_foto, mola_foto):
    q = projetar(cam, np.array([[p2[0], 0.0, p2[1] + Rt]]))[0]
    cruz(q[0], q[1], (1, 0, 1))
for p in (ponta_cima, ponta_baixo, paraf_dir):
    q = projetar(cam, real(p[None]))[0]
    cruz(q[0], q[1], (0, 0.3, 1))
out = bpy.data.images.new("sobre", W, H, alpha=True)
out.pixels[:] = px[::-1].ravel().tolist()
out.filepath_raw = saida + "-sobre-foto.png"
out.file_format = "PNG"
out.save()

rel = {
    "casca": casca, "foto": foto, "camera_ancoras": cam,
    "escala": {"entre_eixos_casca_m": L_casca, "entre_eixos_ficha_m": L, "s_entre_eixos": s,
               "raio_t_casca_m": R_casca, "raio_t_ficha_m": Rt, "s_raio": s_raio,
               "discordancia_escalas": abs(s - s_raio) / s},
    "amortecedor": {
        "objetos": {n: faixa.get(n) for n in AMORT},
        "eixo_dir_xz": [float(ax[0]), float(ax[2])], "inclinacao_graus_sobre_horizontal": inclinacao,
        "centro_mola_rel_eixo_m": rel_eixo(c0).round(4).tolist(), "raio_mola_casca_m": raio_mola,
        "ponta_cima_rel_eixo_m": rel_eixo(ponta_cima).round(4).tolist(),
        "ponta_baixo_rel_eixo_m": pb.round(4).tolist(),
        "comprimento_visivel_m": float((t_cima - t_baixo) * s),
        "vertices_ate_60mm_alem_da_ponta_de_cima": vazio_cima,
        "geometria_ao_longo_do_eixo": faixa,
    },
    "balanca_casca_vertices_por_faixa_x": bracos,
    "conferencia_foto_br": {
        "pivo_foto_rel_eixo_m": pivo_foto.round(4).tolist(), "pivo_candidatos_casca": erro_pivo,
        "mola_foto_rel_eixo_m": mola_foto.tolist(), "distancia_ponto_mola_foto_ao_eixo_casca_mm": erro_mola_eixo * 1000,
        "px_por_m": cam[0],
    },
    "olhal_baixo_se_no_eixo_da_casca": {
        "dist_pivo_m_por_altura_acima_da_linha_pivo_eixo": cortes,
        "ponta_baixo_casca_dist_pivo_m": dist_ponta_baixo, "ponta_baixo_casca_altura_m": alt_ponta_baixo,
    },
}
json.dump(rel, open(saida + "-relatorio.json", "w"), ensure_ascii=False, indent=1, default=float)

# Fatia no plano do meio, com o eixo do amortecedor (amarelo) e a linha pivô–eixo da foto (magenta)
sc = bpy.context.scene
sc.render.engine = "BLENDER_WORKBENCH"
sh = sc.display.shading
sh.light = "STUDIO"; sh.color_type = "MATERIAL"; sh.background_type = "VIEWPORT"; sh.background_color = (1, 1, 1)
sc.view_settings.view_transform = "Standard"
camd = bpy.data.cameras.new("cam"); camd.type = "ORTHO"; camd.ortho_scale = 0.8
co = bpy.data.objects.new("cam", camd); bpy.context.collection.objects.link(co); sc.camera = co
co.rotation_euler = (math.pi / 2, 0, 0); co.location = (0.35, -2, 0.45)
camd.clip_start, camd.clip_end = 2 - 0.03, 2 + 0.03
sc.render.resolution_x = 1000; sc.render.resolution_y = 750


def linha(nome, a, b, cor):
    me = bpy.data.meshes.new(nome)
    d = np.array(b) - np.array(a); n = np.cross(d, [0, 1, 0]); n = n / np.linalg.norm(n) * 0.0015
    vs = [tuple(np.array(a) + n), tuple(np.array(b) + n), tuple(np.array(b) - n), tuple(np.array(a) - n)]
    me.from_pydata(vs, [], [(0, 1, 2, 3)])
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    mt = bpy.data.materials.new(nome); mt.diffuse_color = (*cor, 1); ob.data.materials.append(mt)


def casca_de(p2):   # plano (x à frente do eixo, z acima dele, real) → casca
    return (np.array([p2[0], 0, p2[1]]) / s + eixo_t)


linha("eixo_amort", tuple(c0 - ax * 0.3), tuple(c0 + ax * 0.25), (1, 0.8, 0))
linha("balanca_foto", tuple(casca_de([0, 0])), tuple(casca_de(pivo_foto)), (1, 0, 1))
sc.render.filepath = saida + "-fatia.png"
bpy.ops.render.render(write_still=True)
print("OK", json.dumps({k: rel[k] for k in ("escala",)}, default=float))
