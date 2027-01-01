"""Cubo central (YJP88009) da embreagem da NS200 UG2, em detalhe (P36). O platô saiu daqui na P110: embreagem_plato_ug2.py.

Uso: blender -b --python ref/blender/embreagem_ug2.py -- cubo <saida.glb> <relatorio.json>

Fonte da forma (P130): quatro fotos da própria peça, YJP88009, num anúncio do Mercado Livre da Colômbia (MCOU6038851662), das duas faces:
três braços lisos que avançam para o motor, com a parede de fora em degrau; coroa de dentes com os vales fechados rente à aba; aba com um degrau, cuja faixa de dentro é mais funda;
ressalto com cava cônica; por trás, três copos de fundo liso, o anel usinado em volta das estrias, a borda quebrada e três marcas. Antes dela, só a prancha 17 do catálogo UG2, item 9 (foto de ~85 px).
Dentes do cubo: 30, os dos discos de aço contados na mesma prancha (P92); o raio deles segue o dos dentes dos discos.
Supostos: alturas, ângulo das rampas dos braços (P118; a foto confirma só o sentido), profundidade dos copos (os braços passam 8 mm dos dentes), funduras do degrau e da cava, estrias e raios de canto. Nada foi extrudado de contorno de foto.
As medidas são as do modelo simples (lab/src/pecas/embreagem.ts): lab/test/embreagem3d.test.ts confere que o detalhado cabe nele.
Referencial ISO, origem no eixo e no plano da engrenagem primária; s cresce para fora do motor (y = −s). Trabalha em mm.
"""
import json
import math
import pathlib
import sys

import bmesh
import bpy

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from embreagem_vao import G, setor, torre, vao_em  # noqa: E402

QUAL, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
R, RCOL = 55.3, 28.0
S_PACK1 = 57.5
E = 0.02                                             # folga de 0,02 mm para ficar dentro do modelo simples
pol = lambda r, a: (r * math.cos(a), r * math.sin(a))
braco = lambda k: torre(k) + math.pi / 3
circ = lambda r, n=144, c=(0, 0): [(c[0] + r * math.cos(2 * math.pi * i / n), c[1] + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def solido(aneis):
    """Sólido entre contornos de mesmo número de pontos: [(contorno, s), ...]."""
    me = bpy.data.meshes.new("s"); bm = bmesh.new()
    vs = [[bm.verts.new((x, -s, z)) for x, z in c] for c, s in aneis]
    bm.faces.new(vs[0]); bm.faces.new(vs[-1])
    for a, b in zip(vs, vs[1:]):
        for i in range(len(a)):
            j = (i + 1) % len(a); bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("s", me); bpy.context.collection.objects.link(ob)
    return ob


prisma = lambda c, s0, s1: solido([(c, s0), (c, s1)])
cone = lambda r0, s0, r1, s1, c=(0, 0), n=144: solido([(circ(r0, n, c), s0), (circ(r1, n, c), s1)])


def aplicar(ob, tipo, **kw):
    m = ob.modifiers.new("m", tipo)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=m.name)


def op(alvo, outro, tipo):
    aplicar(alvo, "BOOLEAN", operation=tipo, object=outro, solver="EXACT"); bpy.data.objects.remove(outro)


mais = lambda a, b: op(a, b, "UNION")
menos = lambda a, b: op(a, b, "DIFFERENCE")


def dentado(baixo, alto, n, topo, flanco, fase=0.0):
    """Dentes de flanco inclinado: `topo` e `flanco` em fração do passo."""
    p = 2 * math.pi / n; out = []
    for i in range(n):
        c = i * p + fase
        for r, f in ((baixo, -topo / 2 - flanco), (alto, -topo / 2), (alto, 0), (alto, topo / 2), (baixo, topo / 2 + flanco), (baixo, 0.5)):
            out.append(pol(r, c + f * p))
    return out


def op_anel(fora, dentro, s0, s1):
    """Anel de `dentro` a `fora`, para tirar uma faixa."""
    a = prisma(circ(fora), s0, s1); menos(a, prisma(circ(dentro), s0 - 1, s1 + 1)); return a


assert QUAL == "cubo", "o platô é de embreagem_plato_ug2.py"
FUNDO, COPO, TELA, TOPO_COPO = 24, 27, (32, 35), 49                                                        # fundo dos braços (lado do motor), assento das molas e tela
ob = prisma(dentado(40.7, 43.4 - E, 30, 0.42, 0.055), TELA[0] + E, S_PACK1 + 0.5)            # dentes largos, em trapézio (foto 2; P134)
mais(ob, cone(42.2 - E, S_PACK1 - 1.5 + E, 42.2 - E, S_PACK1 + .5))                         # os vales fecham numa soleira, rente à aba
mais(ob, solido([(circ(R - E), S_PACK1 + E), (circ(R - E), S_PACK1 + 1.6), (circ(R - 3.1), S_PACK1 + 4 - E)]))           # aba, com a borda de trás quebrada
menos(ob, op_anel(50.03, 43.6, S_PACK1 - 1, S_PACK1 + .7))                                   # degrau: só de 50 mm para fora o último disco encosta
menos(ob, solido([(circ(38.9 + E), TELA[1] - E), (circ(38.9 + E), S_PACK1 - 2.5), (circ(39.9), S_PACK1 + 4.5)]))     # copo do lado da aba, abrindo na borda
for k in range(3):                                                                         # três braços lisos do lado do motor, mais altos que os dentes (o quanto é suposto)
    em = lambda s: (vao_em(k, s)[1], vao_em(k + 1, s)[0])
    mais(ob, solido([(setor(15.7, 36.9, *em(FUNDO), 1.2), FUNDO + E), (setor(15.7, 38.3, *em(FUNDO + 1.6), 1.2), FUNDO + 1.6)] + [(setor(15.7, 38.6 - E, *em(s), 1.2), s) for s in (27, 28, 29, 30, 31, 33)]))
    for a, b in ((15, 62), (-62, -15)):                                                    # a parede de fora recua nos dois cantos; no meio fica a barriga do copo
        menos(ob, solido([(setor(35.9, 41, braco(k) + a * G, braco(k) + b * G, .8), FUNDO - 1), (setor(37.9, 41, braco(k) + a * G, braco(k) + b * G, .8), TELA[0] - .4)]))
mais(ob, cone(18.6, 19.5 + E, 19.3 - E, 24 - E))                                          # ressalto do lado dos dentes
mais(ob, cone(17.5 - E, 23.5, 16.0, 35.0))                                                # e do lado da aba: a alma, e o anel usinado onde a porca encosta
mais(ob, cone(13.0, 34.5, 12.7, 36.5 - E))
def parede(k):
    """A parede de cada copo, do lado da aba (foto 4; P134): nasce rente à tela junto do ressalto, sobe para fora e se junta à coroa, abrindo para os lados em linha reta, sem pontas (correção depois dos juízes). A altura é suposta."""
    c, s = math.cos(braco(k)), math.sin(braco(k)); roda = lambda u, v: (u * c - v * s, u * s + v * c); t = [(RCOL + 12.3 * math.cos(q), 12.3 * math.sin(q)) for q in [math.pi * i / 40 for i in range(21, 60)]]
    f = [(39.3 * math.cos(q * G), 39.3 * math.sin(q * G)) for q in [-24 + 48 * i / 24 for i in range(25)]]
    p = prisma([roda(*q) for q in f + t], TELA[1] - 1.5, TOPO_COPO + .5); lado = lambda u: [roda(*q) for q in ((-6, -32), (u, -32), (u, 32), (-6, 32))]
    menos(p, solido([(lado(15.8), TELA[1] - .13), (lado(38.9 + 23.1 * 4 / (TOPO_COPO - TELA[1])), TOPO_COPO + 4)])); return p


for k in range(3):
    mais(ob, parede(k))
for k in range(3):
    menos(ob, solido([(setor(20.0, 37.6, vao_em(k, s)[0] + .1 * G, vao_em(k, s)[1] - .1 * G, 1.2), s) for s in (TELA[0] - .1, TELA[0] + 1, TELA[0] + 2, TELA[1] + .5)]))        # a janela, na tela
    c = pol(RCOL, braco(k))
    menos(ob, cone(9.9 + E, COPO + E, 10.9, TOPO_COPO + 2, c, 64))                      # copo fundo da mola, aberto para fora e de fundo liso
    menos(ob, cone(.9, S_PACK1 + 3.1, 1.5, S_PACK1 + 4.5, pol(47.5, torre(k)), 20))       # marca na aba, no meio de cada janela
menos(ob, solido([(circ(16.9), 19), (circ(16.6), 20.4), (circ(10.6), 23.6)]))             # cava cônica do ressalto
menos(ob, prisma(dentado(9.2 + E, 10.4, 14, 0.47, 0.03), 15, 40))                         # furo estriado
bisel, supos = 0.28, ["alturas", "quanto os braços avançam além dos dentes (8 mm)", "ângulo das rampas dos braços", "profundidade dos copos e altura da parede deles do lado da aba (14 mm acima da tela)", "fundura do degrau da aba e da cava do ressalto", "número de estrias (14)"]
ob.name = QUAL
aplicar(ob, "WELD", merge_threshold=0.08)      # pontos quase juntos das booleanas: sem soldar, a malha da moto inteira não alivia
aplicar(ob, "BEVEL", width=bisel, segments=2, limit_method="ANGLE", angle_limit=math.radians(50), use_clamp_overlap=True, harden_normals=False)
ob.scale = (0.001,) * 3
bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
bpy.ops.object.shade_auto_smooth(angle=math.radians(32)) if hasattr(bpy.ops.object, "shade_auto_smooth") else bpy.ops.object.shade_smooth()
aplicar(ob, "WEIGHTED_NORMAL", keep_sharp=True, weight=60)
mat = bpy.data.materials.new("aluminio"); mat.use_nodes = True
b = mat.node_tree.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (0.62, 0.64, 0.66, 1); b.inputs["Roughness"].default_value = 0.5; b.inputs["Metallic"].default_value = 0.35
ob.data.materials.clear(); ob.data.materials.append(mat)
bm = bmesh.new(); bm.from_mesh(ob.data)
abertas = [[round(c * 1000, 2) for c in e.verts[0].co] for e in bm.edges if not e.is_manifold]; bm.free()
assert not abertas, f"malha aberta em {abertas}"      # o corte da página precisa de sólido fechado
tri = sum(len(p.vertices) - 2 for p in ob.data.polygons)
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format="GLB", export_apply=True, use_selection=True)
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from facetas import alisa; alisa(SAIDA)      # sem janela, shade_auto_smooth não chega ao arquivo (P93)
json.dump({"peca": QUAL, "triangulos": tri, "arestas_abertas": 0, "dimensoes_mm": [round(d * 1000, 1) for d in ob.dimensions], "suposicoes": supos}, open(REL, "w"), indent=1, ensure_ascii=False)
print("OK", QUAL, tri, [round(d * 1000, 1) for d in ob.dimensions])
