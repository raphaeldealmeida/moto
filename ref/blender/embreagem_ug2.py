"""Cubo central (YJP88009) e platô (YJP88014) da embreagem da NS200 UG2, em detalhe (P36).

Uso: blender -b --python ref/blender/embreagem_ug2.py -- <cubo|plato> <saida.glb> <relatorio.json>

Fonte da forma: prancha 17 do catálogo UG2, itens 9 e 5 (fotos de ~85 px), lidas por dois agentes sem contexto: 3 janelas de ~50°
entre 0,36 e 0,68 do raio, braços de ~70°, ressalto de 0,35 R; platô com furo de 0,37 R, degrau em 0,78 R e 3 setores altos e largos, alternados com 3 recortes.
Construção geral (dentes, aba, furo estriado, marcas de punção) das fotos da versão anterior (manual p. 6-10 a 6-13 e DT551401).
Dentes do cubo: 30, os dos discos de aço contados na mesma prancha (P92); o raio deles segue o dos dentes dos discos.
Supostos: alturas, torres sobre os setores e suas rampas, tela do cubo recuada, copos das molas, roscas e raios de canto. Nada foi extrudado de contorno de foto.
As medidas são as do modelo simples (lab/src/pecas/embreagem.ts): lab/test/embreagem3d.test.ts confere que o detalhado cabe nele.
Referencial ISO, origem no eixo e no plano da engrenagem primária; s cresce para fora do motor (y = −s). Trabalha em mm.
"""
import json
import math
import sys

import bmesh
import bpy

QUAL, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
R, RCOL = 55.3, 28.0
S_PACK1, S_PLACA = 49.5, 63.6
E = 0.02                                             # folga de 0,02 mm para ficar dentro do modelo simples
pol = lambda r, a: (r * math.cos(a), r * math.sin(a))
torre = lambda k: math.pi / 2 + k * 2 * math.pi / 3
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


def setor(r0, r1, meio, meia, canto, n=20):
    """Setor de coroa com cantos arredondados (canto em mm)."""
    pts = []
    for r, sinal, dr in ((r1, 1, -1), (r0, -1, 1)):
        cc = r + dr * canto
        if sinal > 0:
            arco = [pol(r, meio - meia + canto / cc + (2 * (meia - canto / cc)) * i / n) for i in range(n + 1)]
        else:
            arco = [pol(r, meio + meia - canto / cc - (2 * (meia - canto / cc)) * i / n) for i in range(n + 1)]
        # canto de saída do arco: gira 90° até o lado radial
        a = meio + sinal * (meia - canto / cc); c = pol(cc, a)
        ini = a if dr < 0 else a + math.pi
        cantos = [(c[0] + canto * math.cos(ini + t * math.pi / 12), c[1] + canto * math.sin(ini + t * math.pi / 12)) for t in range(1, 6)]
        # canto de entrada
        a2 = meio - sinal * (meia - canto / cc); c2 = pol(cc, a2)
        fim = a2 if dr < 0 else a2 + math.pi
        entrada = [(c2[0] + canto * math.cos(fim - t * math.pi / 12), c2[1] + canto * math.sin(fim - t * math.pi / 12)) for t in range(5, 0, -1)]
        pts += entrada + arco + cantos
    return pts


def dentado(baixo, alto, n, topo, flanco, fase=0.0):
    """Dentes de flanco inclinado: `topo` e `flanco` em fração do passo."""
    p = 2 * math.pi / n; out = []
    for i in range(n):
        c = i * p + fase
        for r, f in ((baixo, -topo / 2 - flanco), (alto, -topo / 2), (alto, 0), (alto, topo / 2), (baixo, topo / 2 + flanco), (baixo, 0.5)):
            out.append(pol(r, c + f * p))
    return out


if QUAL == "cubo":
    ob = prisma(dentado(40.7, 43.4 - E, 30, 0.36, 0.06), 24 + E, S_PACK1 + 0.5)
    mais(ob, cone(R - E, S_PACK1 + E, R - E, 53.5 - E))
    menos(ob, solido([(circ(38.9 + E), 32 - E), (circ(38.9 + E), 47), (circ(39.9), 54)]))     # copo do lado da aba, abrindo na borda
    menos(ob, cone(38.9 + E, 23, 38.9 + E, 29 + E))                                           # tela recuada do lado dos dentes
    for k in range(3):
        mais(ob, solido([(setor(15.7, 39.8, braco(k), math.radians(26.6), 0.6), 24 + E), (setor(15.7, 39.8, braco(k), math.radians(27.4), 0.6), 30)]))   # braços até a face dos dentes
    mais(ob, cone(18.6, 19.5 + E, 19.3 - E, 24 - E))                                          # ressalto do lado dos dentes
    mais(ob, cone(17.5 - E, 23.5, 17.0, 36.5 - E))                                            # e do lado da aba
    for k in range(3):
        menos(ob, prisma(setor(20.0, 37.6, torre(k), math.radians(25), 3.0), 23, 33))         # janelas; canto 0,5 mm menor que o do modelo simples, para caber nele
        c = pol(RCOL, braco(k))
        menos(ob, cone(10.4 - 2 * E, 27 + E, 10.4 - 2 * E, 33, c, 64))                        # copo da mola
        mais(ob, cone(6.0 - E, 26.5, 5.4, 29 - E, c, 48))                                     # guia da mola
        menos(ob, prisma(setor(24.5, 37.4, braco(k), math.radians(21), 2.5), 23, 24.8))       # alívio de fundição na face do braço
    menos(ob, cone(14.5, 19, 13.5, 22.0))                                                     # copo do ressalto
    menos(ob, prisma(dentado(9.2 + E, 10.4, 14, 0.47, 0.03), 15, 40))                         # furo estriado
    for k in range(10):                                                                       # furos de óleo no vale dos dentes
        a = (k * 3 + 0.5) * 2 * math.pi / 30
        bpy.ops.mesh.primitive_cylinder_add(radius=1.1, depth=8, vertices=12, location=(40 * math.cos(a), -(37 if k % 2 else 43), 40 * math.sin(a)), rotation=(0, math.pi / 2 - a, 0))
        menos(ob, bpy.context.active_object)
    for a in (1.2, 1.2 + math.pi):                                                            # marcas de punção na aba
        menos(ob, cone(1.0, 52.6, 1.3, 54, pol(49.5, a), 20))
    bisel, supos = 0.45, ["alturas", "tela recuada entre os braços", "copo e guia das molas", "alívio dos braços", "furos de óleo", "número de estrias (14)"]
else:
    ob = cone(R - E, 18.5 + E, R - E, 23.5 - E)
    menos(ob, cone(20.5 + E, 17, 20.5 + E, 25))
    for k in range(6):                                                                        # lado do motor: borda, centro e nervuras salientes
        a = torre(0) + (k + 0.5) * math.pi / 3
        menos(ob, prisma(setor(24.5, 45.5, a, math.radians(26.5), 2.5), 17, 20.7 + E))
    menos(ob, solido([(circ(43.0), 22.8), (circ(43.7), 24)]))                                 # degrau em 0,78 R: a faixa do disco fica saliente
    for k in range(3):
        menos(ob, prisma(setor(26.0, 41.0, braco(k), math.radians(26), 3.0), 17, 25))         # recorte sob cada braço do cubo
        mais(ob, solido([(setor(20.7 + E, 38.6 - E, torre(k), math.radians(30.9), 3.5), 22), (setor(21.2, 37.7, torre(k), math.radians(29.4), 3.5), 28.8 - E)]))   # setor alto
        # Torre que passa pela janela do cubo, com um lado em rampa (suposta).
        t = solido([(setor(23.0 + E, 36.5 - E, torre(k), math.radians(19.95), 4.5), 28), (setor(23.6, 35.0, torre(k), math.radians(17.5), 4.5), 55 - E)])
        a = torre(k) + math.radians(20); u = pol(1, a); v = (-u[1], u[0])
        cunha = [(34.0, 0.5), (56.0, 0.5), (56.0, -6.0)]                                      # (s, tangente)
        me = bpy.data.meshes.new("c"); bm = bmesh.new()
        lados = [[bm.verts.new((u[0] * r + v[0] * tg, -s, u[1] * r + v[1] * tg)) for s, tg in cunha] for r in (20, 40)]
        bm.faces.new(lados[0]); bm.faces.new(lados[1])
        for i in range(3):
            j = (i + 1) % 3; bm.faces.new((lados[0][i], lados[0][j], lados[1][j], lados[1][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
        w = bpy.data.objects.new("c", me); bpy.context.collection.objects.link(w)
        menos(t, w)
        mais(ob, t)
        c = pol(RCOL, torre(k))
        mais(ob, cone(6.2 - 2 * E, 54.9, 5.7, S_PLACA - E, c, 48))                            # encosto da placa levantadora
        menos(ob, cone(3.0 + E, 43.5, 3.0 + E, 65, c, 32))                                      # furo do parafuso
    bisel, supos = 0.9, ["alturas dos setores e das torres", "rampa das torres", "encosto e furo dos parafusos", "nervuras do lado do motor"]

ob.name = QUAL
aplicar(ob, "WELD", merge_threshold=0.01)
aplicar(ob, "BEVEL", width=bisel, segments=3, limit_method="ANGLE", angle_limit=math.radians(50), use_clamp_overlap=True, harden_normals=False)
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
abertas = sum(1 for e in bm.edges if not e.is_manifold); bm.free()
assert abertas == 0, f"malha aberta: {abertas} arestas"      # o corte da página precisa de sólido fechado
tri = sum(len(p.vertices) - 2 for p in ob.data.polygons)
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format="GLB", export_apply=True, use_selection=True)
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from facetas import alisa; alisa(SAIDA)      # sem janela, shade_auto_smooth não chega ao arquivo (P93)
json.dump({"peca": QUAL, "triangulos": tri, "arestas_abertas": abertas, "dimensoes_mm": [round(d * 1000, 1) for d in ob.dimensions], "suposicoes": supos}, open(REL, "w"), indent=1, ensure_ascii=False)
print("OK", QUAL, tri, "abertas", abertas, [round(d * 1000, 1) for d in ob.dimensions])
