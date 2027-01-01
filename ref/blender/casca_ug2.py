"""P68 · A casca da moto como a Dominar NS200 UG2 do dono (nível A: forma aproximada, sem cota medida).

Uso: blender -b --python ref/blender/casca_ug2.py -- <saida.glb> [--base]
Depois: python3 ref/casca_fantasma.py <saida.glb> ns200-ug2.glb, que arruma, comprime (P100) e grava o arquivo do site.
Entrada: a casca da artista (lab/public/pecas/terceiros/ns200-casca.glb, CC BY-NC 4.0), as peças detalhadas do projeto e dados/casca-ug2-encaixes.json.
O que faz: separa a casca em pedaços soltos, guarda os que são iguais na UG2, põe rodas e entre-eixos na medida da ficha,
encaixa freios, amortecedor e balança do projeto e modela em cima das fotos o que mudou. Referencial: x frente, y esquerda, z cima; metros.
Cada malha sai com o nome do acabamento ('pintura', 'faixa', 'fosco'...): a página dá a cor.

Estado em 28/12/2026: estes scripts geram a casca publicada (P75).
"""
import json
import math
import pathlib
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1])); from glb_aberto import aberto  # noqa: E402
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import casca_lugar as lugar  # noqa: E402

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ARGS = sys.argv[sys.argv.index("--") + 1:]
ENC = json.load(open(RAIZ / "dados/casca-ug2-encaixes.json"))
L, RT, RD = ENC["entreEixos"], ENC["raioT"], ENC["raioD"]
ANTIGA = {"L": 1.3853, "RT": 0.3188, "RD": 0.2953, "ZD": 0.3185}                      # medidas da casca da artista (ref/blender/casca.py)
SAIDA = {}                                                              # acabamento -> [(verts, faces)]
TIPO = {"mascara": 28, "fume": 40}                                                               # acabamento -> ângulo de quina


def por(acab, V, F):
    """Põe a malha na casca, no lugar do corpo a que ela pertence (casca_lugar.py, P122)."""
    SAIDA.setdefault(acab, []).append((lugar.leva(np.asarray(V, float)), [list(f) for f in F]))


# ---------- 1. A casca antiga em pedaços ----------
def ler(caminho):
    bpy.ops.object.select_all(action="DESELECT")
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=aberto(caminho))
    return sorted([o for o in bpy.data.objects if o not in antes and o.type == "MESH"], key=lambda o: o.name)


def pedacos(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.faces.ensure_lookup_table()
    visto, out = set(), []
    for f0 in bm.faces:
        if f0.index in visto:
            continue
        pilha, fs = [f0], []; visto.add(f0.index)
        while pilha:
            f = pilha.pop(); fs.append(f)
            for v in f.verts:
                for g in v.link_faces:
                    if g.index not in visto:
                        visto.add(g.index); pilha.append(g)
        ix, V, F = {}, [], []
        for f in fs:
            F.append([ix.setdefault(v.index, len(ix)) for v in f.verts])
            for v in f.verts:
                if ix[v.index] == len(V):
                    V.append(tuple(v.co))
        out.append((np.array(V), F))
    bm.free(); return out


# acabamento de cada objeto que fica inteiro; o que não está aqui (nem em PARCIAL) sai
INTEIROS = {
    "Plane.065": "pintura", "Plane.003": "grafite", "Plane.005": "fosco", "Plane.006": "banco", "Plane.063": "banco", "Cylinder.012": "pintura",
    "Plane.069": "fosco", "Cylinder.014": "fosco", "Cube.067": "radiador", "Cube.013": "fosco", "Cylinder.015": "escape", "Cylinder.023": "protetor",
    "Cylinder.193": "fosco", "Cylinder.126": "corrente", "Cylinder.009": "aro", "Cylinder.011": "aro",
    "Cylinder.092": "borracha", "Cylinder.093": "borracha",
    "Cylinder.020": "motor", "Cylinder.022": "motor", "Cylinder.024": "motor", "Cylinder.025": "motor", "Cylinder.026": "motor", "Cylinder.027": "motor",
    "Cylinder.028": "motor", "Cylinder.029": "motor", "Cylinder.017": "motor", "Cylinder.019": "motor", "Cylinder.076": "prata", "Cylinder.091": "prata", "Cube.060": "prata", "Plane.002": "prata",
    "Cylinder.107": "prata", "Cylinder.156": "borracha", "Cube.010": "fosco", "Cube.018": "fosco", "Cube.001": "fosco", "Cube.003": "fosco", "Cylinder.084": "brilho", "Cylinder.008": "brilho", "Cylinder.066": "metal", "Cylinder.007": "metal", "Cylinder.062": "metal",
}


SAIU = {"Plane.065", "Cylinder.012", "Plane.006", "Plane.063", "Plane.003", "Cube.018", "Cube.067", "Cylinder.015", "Cylinder.017", "Cylinder.019", "Cylinder.020", "Cylinder.022", "Cylinder.024", "Cylinder.026", "Cylinder.027", "Cylinder.028", "Cylinder.029", "Cylinder.193", "Cylinder.126", "Cylinder.008", "Cylinder.023", "Cylinder.009", "Cylinder.011"}   # os dois últimos: aros, trocados pelos da P86 (rodas())


def fica(nome, lo, hi, n):
    """Dos objetos que misturam a moto inteira, o que continua valendo na UG2."""
    cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
    if nome in SAIU or (nome in ("Cylinder.007", "Cylinder.062", "Cylinder.091") and .55 < cx < 1.10 and cz < .72):
        return False                                                    # P70: viga, motor, radiador, quilha, curva do escape e corrente foram refeitos (casca_ug2_mecanica.py)
    if nome == "Cylinder.025":
        return False
    if nome in ("Cylinder.018", "Cylinder.021", "Cylinder.009", "Cylinder.011", "Cylinder.126", "Plane.065", "Cylinder.012", "Cube.010") or nome.startswith("Cylinder.17") or nome == "Cylinder.181":
        return True
    if nome == "Cylinder.084" and hi[1] - lo[1] > 0.06 and abs(hi[1] + lo[1]) > 0.4 and cx < 0.4:
        return False                                                    # pedaleiras do garupa: na foto estão recolhidas; refeitas
    if abs(lo[1] + hi[1]) > 0.5 and cx < 0.45:
        return False
    if nome in ("Cube.001", "Cylinder.007") and 0.19 < cx < 0.30 and cz > 0.70:
        return False                                                    # parafuso grande sob a rabeta: não existe na UG2
    if cz > 0.93 and cx > 0.85:                                         # guidão, painel, coluna: refeitos
        return False
    if cx > 1.0 and nome in ("Cube.003", "Cylinder.007", "Cylinder.062", "Cylinder.084") and cx > 1.17:
        return False                                                    # disco, pinça, parafusos e cabos da frente
    if nome in ("Cylinder.007", "Cylinder.062", "Cylinder.084", "Cylinder.066", "Cube.003", "Cube.001") and (cx < -0.24 or (cx < 0.2 and cz < 0.5)):
        return False                                                    # disco traseiro e suporte de placa
    return True


# Deformação do corpo: pontos da casca antiga -> os mesmos pontos na foto do lado direito (giro-05), lidos na mesma régua (câmera travada
# pelos dois eixos das rodas). Placa fina (thin-plate spline) no plano xz; rodas e balança ficam paradas.
PARES = [
    ((-.275, 1.025), (-.199, .925)), ((-.195, 1.04), (-.134, .945)), ((.16, 1.025), (.169, .93)), ((.215, .925), (.215, .858)), ((.40, .905), (.42, .825)),
    ((.55, .92), (.545, .855)), ((.565, 1.03), (.574, .945)), ((.52, .93), (.53, .865)), ((.74, 1.065), (.78, .988)), ((1.10, .875), (1.075, .862)),
    ((1.215, .735), (1.175, .71)), ((1.14, .665), (1.09, .645)), ((.99, .665), (.955, .645)), ((.295, .80), (.330, .736)), ((.17, .775), (.180, .713)), ((0, .86), (.006, .812)), ((.62, 1.045), (.605, .966)), ((.67, 1.058), (.665, .984)), ((-.10, .91), (-.10, .868)),
    ((.50, .655), (.50, .59)), ((.655, .77), (.69, .70)), ((.27, .775), (.29, .72)), ((.505, .605), (.50, .545)), ((.495, .50), (.49, .46)), ((.57, .44), (.565, .405)),
    ((.37, .69), (.36, .62)), ((.47, .605), (.455, .57)), ((.505, .475), (.50, .445)), ((.56, .37), (.55, .36)), ((.69, .42), (.685, .39)), ((.80, .34), (.80, .305)), ((.80, .66), (.80, .60)),
    ((.96, .30), (.926, .25)), ((.82, .235), (.786, .195)), ((.63, .28), (.592, .28)), ((1.0, .475), (.99, .465)),
    ((-.065, .71), (-.06, .64)), ((-.36, .375), (-.36, .32)), ((-.26, .625), (-.24, .555)), ((-.30, .52), (-.28, .49)), ((-.10, .27), (-.09, .27)), ((.015, .72), (-.035, .66)), ((.20, .62), (.20, .56)),
    ((-.28, .86), (-.210, .808)), ((0, .307), (0, .307)), ((.20, .34), (.20, .34)), ((.40, .36), (.40, .355)), ((0, 0), (0, 0)), ((1.363, .296), (1.363, .296)), ((1.363, 0), (1.363, 0)),
]


def placa_fina(pares, suave=2e-4):
    A = np.array([a for a, _ in pares], float); D = np.array([b for _, b in pares], float) - A; n = len(A)
    U = lambda P: (lambda r2: r2 * np.log(r2 + 1e-12))(((P[:, None] - A[None]) ** 2).sum(-1))
    M = np.zeros((n + 3, n + 3)); M[:n, :n] = U(A) + suave * np.eye(n); M[:n, n] = 1; M[:n, n + 1:] = A; M[n, :n] = 1; M[n + 1:, :n] = A.T
    W = np.linalg.solve(M, np.vstack([D, np.zeros((3, 2))]))
    return lambda P: P + U(P) @ W[:n] + W[n] + P @ W[n + 1:]


LEVA = placa_fina(PARES)
LARGURA = {"Plane.065": 0.85, "Plane.005": 0.87, "Plane.069": 0.84, "Plane.006": 0.9, "Plane.063": 0.9, "Cylinder.012": 0.9, "Cylinder.023": 0.93, "Cube.010": 0.95, "Plane.003": 0.9, "Cylinder.014": 0.9}


def largura(nome, k):
    if nome == "Cylinder.025" and k == 108:
        return 0.93
    return LARGURA.get(nome, 0.92)


def casca():
    e = L / ANTIGA["L"]; kt, kd = RT / ANTIGA["RT"], RD / ANTIGA["RD"]
    for o in ler(RAIZ / "lab/public/pecas/terceiros/ns200-casca.glb"):
        nome = o.name
        if nome not in INTEIROS:
            continue
        for k, (V, F) in enumerate(pedacos(o)):
            lo, hi = V.min(0), V.max(0)
            if not fica(nome, lo, hi, len(F)):
                continue
            acab = INTEIROS[nome]; V = V.copy(); c = (lo + hi) / 2
            if nome == "Plane.065" and hi[2] < 0.6:
                continue                                                # tampa do pinhão: refeita na P70
            if nome == "Cube.003" and V[:, 0].mean() > .78 * e and V[:, 0].mean() < 1.12 * e and V[:, 2].max() < .80:
                continue                                                # tampas do radiador e suportes: refeitos na P70
            if nome == "Cylinder.025" and k == 108:
                acab = "protetor"
            tras = nome in ("Cylinder.021", "Cylinder.009") or (acab == "faixa_aro" and c[0] < 0.6); frente = nome in ("Cylinder.018", "Cylinder.011") or (acab == "faixa_aro" and c[0] > 0.6)
            if tras or frente:
                larg = (0.130 if tras else 0.100) / 0.1207 if acab == "pneu" else (1.0 if tras else 0.9)
                ex, ez, r = (0, ANTIGA["RT"], kt) if tras else (ANTIGA["L"], ANTIGA["ZD"], kd); r = r if acab == "pneu" else r * (1.008 if tras else 0.985)
                V = np.stack([(V[:, 0] - ex) * r + (0 if tras else L), V[:, 1] * larg, (V[:, 2] - ez) * r + (RT if tras else RD)], 1)
                if acab == "aro":                                       # posição dos raios como nas fotos de lado
                    g, cx, cz = math.radians(4 if tras else 2), 0 if tras else L, RT if tras else RD; x, z = V[:, 0] - cx, V[:, 2] - cz
                    V[:, 0], V[:, 2] = cx + x * math.cos(g) - z * math.sin(g), cz + x * math.sin(g) + z * math.cos(g)
            else:
                V[:, 0] *= e; V[:, 1] *= largura(nome, k)
                V[:, [0, 2]] = LEVA(V[:, [0, 2]])
            if abs(V[:, 1].mean()) > 0.17 and V[:, 2].max() < 0.5 and 0.3 < V[:, 0].mean() < 0.8:
                V[:, 2] -= 0.006; V[:, 1] *= 0.972                      # pedais e pedaleiras
            if nome == "Cylinder.015":
                V[:, 1] += 0.05                                         # curva do escape: na foto desce mais à esquerda
            if acab == "protetor":
                V[:, 2] -= 0.016; V[:, 0] -= 0.006; V[:, 1] *= 0.973
            if nome == "Cube.003" and V[:, 2].min() > .78 and V[:, 2].max() < .90 and V[:, 0].max() > 1.08:
                continue                                                # suporte solto acima do pisca, da moto antiga
            if nome == "Cube.001" and -.23 < V[:, 0].min() and V[:, 0].max() < .02 and V[:, 2].min() > .78 and V[:, 2].max() < .88 and np.abs(V[:, 1]).min() > .04:
                continue                                                # treliça, tambor e chapa do suporte de placa antigo; o da UG2 está em traseira()
            if nome == "Cube.003" and .34 < V[:, 0].min() and V[:, 0].max() < .50 and V[:, 1].min() > .10 and V[:, 1].max() < .15 and V[:, 2].min() > .48:
                continue                                                # haste dobrada solta atrás da mola
            if nome == "Cylinder.084" and V[:, 2].min() > .53 and V[:, 2].max() < .64 and np.ptp(V[:, 1]) > .25 and V[:, 0].min() > .33 and V[:, 0].max() < .55:
                continue                                                # travessa que cruzava a mola
            if nome == "Cube.001" and V[:, 0].max() > .70 and V[:, 0].min() < .50 and V[:, 2].max() > .70:
                continue                                                # reforço interno do quadro antigo
            if nome == "Cylinder.084" and V[:, 1].max() < -.15 and V[:, 0].max() > .60:
                continue                                                # pedal do freio: refeito na P70
            if nome in ("Cube.003", "Cylinder.007") and V[:, 0].min() > .480 and V[:, 0].max() < .524 and V[:, 2].min() > .538 and V[:, 2].max() < .572 and np.abs(V[:, 1]).min() > .128:
                continue                                                # parafuso e presilha da tampa lateral antiga (P95)
            if nome == "Cube.003" and V[:, 0].min() < .70 and V[:, 0].max() > 1.10 and V[:, 2].min() > .68:
                continue                                                # caixa dobrada da moto antiga no lugar da tampa central do tanque (P92)
            if nome == "Plane.005":
                V[:, 2] += .004; V[:, 1] += .002 * np.sign(V[:, 1])     # a aba da frente da tampa lateral entra por baixo desta chapa (P95)
            if 0.19 < V[:, 0].min() and V[:, 0].max() < .48 and V[:, 2].min() > .455 and V[:, 2].max() < .63 and np.abs(V[:, 1]).min() > .11:
                V = bacalhau(V)
            if acab == "fosco" and V[:, 0].min() < -.15 and V[:, 0].max() < .02 and V[:, 2].min() > .885 and np.ptp(V[:, 0]) > .1:
                continue                                                # alças do garupa: refeitas na P71 (casca_ug2_corpo.py)
            if acab == "fosco" and V[:, 2].min() > .60 and V[:, 2].max() < .97 and ((V[:, 0].max() > 1.15 and V[:, 0].min() > .90) or (V[:, 0].min() > .50 and V[:, 0].max() < .66 and V[:, 2].min() > .84)):
                continue                                                # chapa atrás da aba e almofada do tanque: refeitas na P71
            if nome in ("Cube.010", "Cube.013") and len(F) > 200:
                V, F = alisa(V, F)                                      # para-lamas de trás: eram facetados, nas fotos são lisos
            with lugar.corpo(lugar.corpo_antigo(nome, V.min(0), V.max(0))):
                por(acab, V, F)


def bacalhau(V):
    """P95: o olhal da frente do suporte da pedaleira entrava 5 mm na tampa lateral; recua 10 mm e desce 2 (nas fotos giro-05 e giro-11 ele está de 16 a 20 mm para trás). O resto do suporte não anda."""
    V = V.copy(); w = np.clip((V[:, 2] - .49) / .06, 0, 1) * np.clip((V[:, 0] - .385) / .045, 0, 1); w = w * w * (3 - 2 * w)
    V[:, 0] -= .010 * w; V[:, 2] -= .002 * w; return V


def alisa(V, F):
    """Junta os triângulos em quadriláteros e subdivide com curva (Catmull-Clark), guardando as quinas vivas."""
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in V]
    for f in F:
        try:
            bm.faces.new([vs[i] for i in f])
        except ValueError:
            pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.join_triangles(bm, faces=bm.faces[:], angle_face_threshold=math.radians(35), angle_shape_threshold=math.radians(50))
    c = bm.edges.layers.float.new("crease_edge")
    for e in bm.edges:
        e[c] = 1.0 if len(e.link_faces) != 2 else min(1.0, max(0.0, (e.calc_face_angle(0) - math.radians(45)) / math.radians(25)))
    me = bpy.data.meshes.new("a"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("a", me); bpy.context.collection.objects.link(o); m = o.modifiers.new("s", "SUBSURF"); m.levels = 1; bpy.context.view_layer.update()
    r = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; r.calc_loop_triangles(); out = np.array([v.co[:] for v in r.vertices]), [list(t.vertices) for t in r.loop_triangles]; bpy.data.objects.remove(o); return out


# ---------- 2. As peças do projeto no lugar ----------
def base3(q, o):
    return Matrix([[q["x"][i], q["y"][i], q["z"][i], o[i]] for i in range(3)] + [[0, 0, 0, 1]])


def detalhada(arquivo, M, acabs, razao, fora=(), so=None, face=None):   # razao: número, ou {começo do nome: número, "": o resto}; face: só os triângulos virados para lá
    """Peça detalhada do projeto, aliviada (a casca é para ver de longe) e no lugar em que as páginas a põem."""
    for o in ler(RAIZ / f"lab/public/pecas/detalhado/{arquivo}.glb"):
        nome = o.name.split(".")[0]
        if any(nome.startswith(f) for f in fora) or (so and nome not in so):
            continue
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bm.to_mesh(o.data); bm.free()
        m = o.modifiers.new("d", "DECIMATE"); m.ratio = min(1, razao if not isinstance(razao, dict) else next((r for p, r in razao.items() if p and nome.startswith(p)), razao[""])); bpy.context.view_layer.update()
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; me.calc_loop_triangles()
        # exportadas sem trocar eixos (export_yup=False): o importador gira +90° em x; desfaz
        V = np.array([M @ Vector((v.co.x, v.co.z, -v.co.y)) if False else M @ (GIRO @ (o.matrix_world @ v.co)) for v in me.vertices])
        F = [list(t.vertices) for t in me.loop_triangles]
        if face:
            T = V[np.array(F)]; n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); k = (n / (np.linalg.norm(n, axis=1)[:, None] + 1e-15)) @ np.array(face) > .8
            F = np.array(F)[k]; usa = np.unique(F); V, F = V[usa], np.searchsorted(usa, F).tolist()
        por(next((a for p, a in acabs.items() if nome.startswith(p)), acabs[""]), V, F)


GIRO = Matrix.Rotation(-math.pi / 2, 4, "X")


def mecanica():
    d, t = ENC["freioD"], ENC["freioT"]
    rodas(d, t)
    detalhada("freio-d-pinca", base3(d, d["pinca"]), {"parafuso": "prata", "capa": "borracha", "arruela": "prata", "": "fosco"}, 0.18, ("vedador", "guarda", "pistao", "mola", "trava", "guia"))
    detalhada("freio-t-pinca", base3(t, t["pinca"]), {"": "fosco"}, 0.15, ("vedador", "guarda", "pistao", "mola", "trava", "guia", "chapinha", "sanfona"))
    b = ENC["balanca"]; detalhada("susp-t-balanca", base3(b, b["o"]), {"parafuso": "prata", "eixo": "prata", "porca": "prata", "": "fosco"}, 0.3, ("rolamento", "luva", "espacador_central", "esticador", "calco", "protetor_corrente"))
    with lugar.corpo("embreagem"):
        tampa_embreagem()
    detalhada("capa-tanque", Matrix.Translation(FURO_TANQUE), {"capa_dentro": "fosco", "traseira": "fosco", "faixa": "faixa_tanque", "": "pintura"}, {"capa_dentro": .13, "capa": 1, "": .40}, ("presilhas",))          # P92: lugar achado nas fotos do giro. P94: a face pintada vai inteira, para os vincos do topo não se perderem (0,08 MB a mais)
    tampa_central(); aba_painel()
    with lugar.corpo("quadro"):
        tampas_laterais(); defletores()


FURO_TANQUE = (.8173, 0, .9924)                                         # centro do furo da boca (P92, capa_tanque_ug2.py)

ORELHA_TAMPA = (.5442, .1044, .7628)                                    # furo da orelha de cima da tampa lateral (P92, tampas_laterais_ug2.py): a tela cai onde está nas fotos do giro
ATRAS_DA_TELA = [(.5932, .1556, .6765), (.5559, .1568, .6904), (.5244, .1578, .6985), (.4929, .1581, .7036), (.4611, .1567, .7059), (.4298, .1539, .7080), (.3975, .1502, .7099), (.3651, .1473, .7112), (.3245, .1447, .7062), (.3514, .1462, .6899), (.3719, .1487, .6834), (.3923, .1516, .6781), (.4126, .1541, .6726), (.4326, .1556, .6656), (.4525, .1571, .6594), (.4733, .1583, .6535), (.4907, .1590, .6474), (.4858, .1550, .6186)]          # contorno da tela, 4,5 mm maior e uns 6 mm para dentro: fica atrás da moldura


def tampas_laterais():
    """P95: tampas laterais da UG2 (52JL1940 e 52JL2019), no tamanho da ficha. Da tela furada entra só a face de fora, com os furos de verdade, e um fundo escuro atrás dela."""
    for lado, s in (("e", 1), ("d", -1)):
        M = Matrix.Translation((ORELHA_TAMPA[0], s * ORELHA_TAMPA[1], ORELHA_TAMPA[2]))
        detalhada(f"tampa-lateral-{lado}", M, {"moldura": "grafite", "parafusos": "prata", "": "fosco"}, {"casca": .22, "": .15}, ("tela",))
        detalhada(f"tampa-lateral-{lado}", M, {"": "tela"}, 1, so=("tela",), face=(0, s, 0))
        V = [(x, s * y, z) for x, y, z in ATRAS_DA_TELA]; por("sulco", V, [list(t) for t in tessellate_polygon([[Vector(v) for v in V]])])


def tampa_central():
    """P92: tampa central do tanque (JL171048), atrás da coluna de direção. Lugar pela borda da capa e das abas (erro médio de 4 mm) e pelas fotos giro-02 e giro-03."""
    M = Matrix.Translation((.9551, 0, .9343)) @ Matrix.Rotation(math.radians(-35.1), 4, "Y"); detalhada("tampa-central", M, {"": "fosco"}, .30)


def aba_painel():
    """P92: aba do painel (JL181712), em volta do painel e com as pernas até os parafusos do corpo do farol. Lugar pelo painel da galeria-2; os dois parafusos lidos na giro-05 ficam a uns 8 mm dos furos das pernas."""
    detalhada("aba-painel", Matrix.Translation((1.140, 0, .978)) @ Matrix.Rotation(math.radians(45.6), 4, "Y"), {"": "fosco"}, {"corpo": .13, "": .08})


def defletores():
    """P92: defletores internos do radiador, pelos dois parafusos lidos na giro-05 (e na giro-12, do outro lado). A peça LH (56JL244X) vai no lado direito e a RH no esquerdo, como nas pranchas 40 e 55 e nas fotos."""
    A, B, g = Vector((.938, 0, .511)), Vector((.991, 0, .614)), math.atan2(1.57, 115.65); d = A - B; g = math.atan2(-d.x, -d.z) - g
    for nome, s in (("lh", -1), ("rh", 1)):
        x, z = Vector((-math.sin(g), 0, -math.cos(g))), Vector((0, s, 0)); M = Matrix.Translation((A.x, s * .175, A.z)) @ Matrix((x, z.cross(x), z)).transposed().to_4x4(); detalhada(f"defletor-{nome}", M, {"": "fosco"}, .13)


def tampa_embreagem():
    """P92: tampa da embreagem no lugar em que os parafusos caem nas fotos giro-05 e giro-06 (16 pontos, erro médio de 0,7 pixel). As fotos dão a peça 5,5 % menor
    do que a escala da ficha, que pode errar 6 %; aqui vale o tamanho das fotos, para casar com o resto do motor."""
    g, k, y0 = math.radians(-18.24), .945, -.0922
    M = Matrix.Translation((.6752, y0, .3946)) @ Matrix([[math.cos(g), -math.sin(g), 0, 0], [0, 0, -1, 0], [math.sin(g), math.cos(g), 0, 0], [0, 0, 0, 1]]) @ Matrix.Scale(k, 4)
    detalhada("tampa-embreagem", M, {"tampa": "motor", "aro": "prata", "medalhao": "brilho", "lente": "placa_clara", "arame": "prata", "": "borracha"}, {"tampa": .17, "": .16}, so=("tampa", "aro", "medalhao", "visor", "lente", "arame"))
    sys.path.insert(0, str(RAIZ / "ref/blender")); from casca_ug2_mecanica import parafusos; P = lambda acab, *ms: [por(acab, *m) for m in ms]
    for x, y, h in ((19.6, 83.7, 10.1), (85.2, 67.1, 13), (117.4, 36.2, 12.6), (113.4, -22.9, 13.4), (105.8, -74.1, 14), (70, -127.5, 15.8), (-.8, -152, 8), (-65.3, -117.8, 14), (-75.2, -59.7, 14.5), (-81.3, -3.1, 13.7), (-50.5, 61.6, 14.2)):      # as 11 orelhas, em mm (tampa_embreagem_ug2.py)
        p = M @ Vector((x / 1000, y / 1000, h / 1000)); parafusos(P, -1, -p.y, [(p.x, p.z)], .0050, .005)


GIRO_RODA = {"d": 55.5, "t": 59.0}                                       # graus, da frente para cima: raios na posição da foto giro-05


def rodas(d, t):
    """P90: rodas da P86 com os discos e as rodas fônicas da P87. Cada roda gira inteira, com o disco, para os raios caírem onde estão na foto de lado; o sensor fica parado."""
    def gira(c, g):
        return Matrix.Translation(c) @ Matrix.Rotation(-math.radians(g), 4, "Y") @ Matrix.Translation([-x for x in c])
    cd, ct = (L, 0, RD), (0, 0, RT); gd, gt = gira(cd, GIRO_RODA["d"]), gira(ct, GIRO_RODA["t"]); disco = {"pista": "disco", "disco": "disco", "parafuso": "prata", "fonica": "prata", "": "fosco"}
    detalhada("roda-d", gd @ Matrix.Translation(cd), {"aro": "aro", "retentor": "borracha", "valvula": "borracha", "": "prata"}, {"aro": .36, "face": .4, "": .2}, ("pneu",))
    detalhada("susp-t-roda", gt @ Matrix.Translation(ct), {"aro_usinado": "prata", "aro": "aro", "": "prata"}, {"aro_usinado": .35, "aro": .36, "": .2}, ("pneu",))
    detalhada("freio-d-disco", gd @ base3(d, d["disco"]), disco, {"fonica": .4, "": .25}, ("sensor", "parafuso_sensor")); detalhada("freio-d-disco", base3(d, d["disco"]), disco, .2, so=("sensor_d", "parafuso_sensor_d"))
    detalhada("freio-t-disco", gt @ base3(t, t["disco"]), disco, {"fonica": .4, "": .25})


# ---------- saída ----------
def exportar(saida):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    n = 0
    for acab, lista in sorted(SAIDA.items()):
        bm = bmesh.new()
        for V, F in lista:
            vs = [bm.verts.new(v) for v in V]
            for f in F:
                try:
                    bm.faces.new([vs[i] for i in f])
                except ValueError:
                    pass
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); me = bpy.data.meshes.new(acab); bm.to_mesh(me); bm.free(); n += len(me.polygons)
        me.materials.append(bpy.data.materials.new(acab)); ob = bpy.data.objects.new(acab, me); bpy.context.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        with bpy.context.temp_override(object=ob, active_object=ob, selected_editable_objects=[ob], selected_objects=[ob]):
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(TIPO.get(acab, 35)))
    bpy.context.scene.world = None
    bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True, export_copyright=CREDITO)
    print("OK", n, "triângulos", {k: sum(len(f) for _, f in v) for k, v in SAIDA.items()})


CREDITO = ("Casca adaptada do modelo 3D \"Motorcycle Bajaj Pulsar NS 200\" por Nicole Rozas (https://sketchfab.com/models/c790c74a665340f0962ad986687f1cf3), "
           "licença CC BY-NC 4.0; modificada: rodas e entre-eixos na medida da ficha, frente, freios, painel, escape e traseira refeitos como na UG2, sem logos")

if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    casca()
    mecanica()
    if "--base" not in ARGS:
        sys.path.insert(0, str(RAIZ / "ref/blender")); import casca_ug2_pecas as pecas
        pecas.tudo(por, SAIDA, ENC)
    exportar(ARGS[0])
