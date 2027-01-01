"""P68 · A casca da moto como a Dominar NS200 UG2 do dono (nível A: forma aproximada, sem cota medida).

Uso: blender -b --python ref/blender/casca_ug2.py -- <saida.glb> [--base]
Depois: python3 ref/casca_fantasma.py <saida.glb> ns200-ug2.glb, que arruma, comprime (P100) e grava o arquivo do site.
Entrada: as peças detalhadas do projeto e dados/casca-ug2-encaixes.json. A casca começou sobre o modelo da artista (ns200-casca.glb, CC BY-NC 4.0); desde a P91 nenhum pedaço
da malha dele entra aqui (ref/blender/mapa_antigas.py confere), e o crédito continua no arquivo.
O que faz: põe rodas e entre-eixos na medida da ficha, encaixa freios, amortecedor e balança do projeto e modela em cima das fotos o resto. Referencial: x frente, y esquerda, z cima; metros.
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
SAIDA = {}                                                              # acabamento -> [(verts, faces)]
TIPO = {"mascara": 28, "fume": 40}                                                               # acabamento -> ângulo de quina


def por(acab, V, F):
    """Põe a malha na casca, no lugar do corpo a que ela pertence (casca_lugar.py, P122)."""
    SAIDA.setdefault(acab, []).append((lugar.leva(np.asarray(V, float)), [list(f) for f in F]))


def ler(caminho):
    bpy.ops.object.select_all(action="DESELECT")
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=aberto(caminho))
    return sorted([o for o in bpy.data.objects if o not in antes and o.type == "MESH"], key=lambda o: o.name)


# ---------- as peças do projeto no lugar ----------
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
    mecanica()
    if "--base" not in ARGS:
        sys.path.insert(0, str(RAIZ / "ref/blender")); import casca_ug2_pecas as pecas
        pecas.tudo(por, SAIDA, ENC)
    exportar(ARGS[0])
