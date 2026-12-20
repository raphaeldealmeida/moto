"""Modelo detalhado da borracha do amortecedor da coroa, JL131232 (ficha p36.6), v7: 12 blocos em 6 pares, com a ponta do V avançando para dentro.

Uso: blender -b --python ref/blender/borracha_coroa.py -- <saida.glb> <relatorio.json> [sentido]

Estrutura lida nas fotos de cima (JL131232-ml-1, JL131232-mlmx-1) com a descrição do dono (20/12/2026):
- Anel com furo central (interno ÷ externo ≈ 0,46) e 12 blocos em 6 pares, contorno externo de pontas vivas (cada bloco tem a
  face de fora reta, como dente de engrenagem; os cantos são as pontas).
- Dentro de cada par, uma FENDA ESTREITA que atravessa o anel de fora a dentro (o fundo fica ligado por um friso baixo,
  suposto: as fotos mostram uma aba clara embaixo).
- Entre pares, um CANAL LARGO aberto para fora, com uma parede fina em U no fundo (do lado de dentro): a "ponta do V".
  Os dois blocos que o canal separa, mais a parede em U, formam um segmento em V.
- Uma LINGUETA em cima de cada fenda estreita, em ponte: topo quase quadrado (11 × 11 mm) e laterais que descem em
  rampa até a altura do corpo (perfil de trapézio), por isso vista de cima parece um retângulo (17 × 11 mm).
- Um furo cego com rebaixo no bloco do lado negativo da fenda, a 0,80 do raio externo.
Medidas ESTIMADAS, nada medido: diâmetro externo 140 mm (face reta a 70 mm), altura 32 mm. Suposições: friso de baixo
sob a fenda; face de baixo plana; furo e rebaixo com profundidade estimada.
"""
import json
import math
import sys

import bmesh
import bpy

args = sys.argv[sys.argv.index("--") + 1:]
saida, relatorio = args[:2]
SENTIDO = float(args[2]) if len(args) > 2 else -1.0    # de que lado da fenda fica o furo: -1 casa com as fotos (vista de cima, y para cima no modelo: o ângulo cresce no sentido horário, e na foto a lingueta fica 15° no sentido anti-horário do furo)

R = 0.070                  # raio da face reta de fora (apótema)
RI = 0.46 * R              # raio do furo central
H = 0.032                  # altura
NP = 6                     # pares
SL = 0.0035                # largura da fenda estreita (dentro do par)
CH = 0.0160                # largura do canal largo (entre pares)
CHAN_CANAL, CHAN_FENDA = 0.0050, 0.0030   # chanfro dos cantos de fora (canal, fenda)
RW = 0.47 * R              # fundo do canal; a parede em U vai daqui até R_PONTA, que avança para dentro do furo central
R_PONTA, W_PAREDE = 0.34 * R, 0.0065   # raio da ponta do V e espessura das paredes do U (cada lado)
BASE = 0.16 * H            # friso de baixo sob a fenda estreita
TAB_TOPO, TAB_BASE, TAB_ALT, TAB_RAD, TAB_R = 0.014, 0.022, 0.005, 0.013, 0.70 * R   # topo quase quadrado; as laterais descem em rampa (trapézio)

bpy.ops.wm.read_factory_settings(use_empty=True)


def prisma(nome, pontos, y0, y1):
    """Prisma de um contorno do plano xz (ISO: x frente, z cima), extrudado ao longo de y (eixo de giro)."""
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    vb = [bm.verts.new((x, y0, z)) for x, z in pontos]; vt = [bm.verts.new((x, y1, z)) for x, z in pontos]
    bm.faces.new(vb[::-1]); bm.faces.new(vt)
    for i in range(len(pontos)):
        j = (i + 1) % len(pontos)
        bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    return ob


def tronco(nome, a0, r0, r1, perfil):
    """Prisma de perfil (t, y), extrudado no sentido do raio de r0 a r1, orientado pelo ângulo a0 (t = tangente)."""
    ur = (math.cos(a0), math.sin(a0)); ut = (-math.sin(a0), math.cos(a0))
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    P = lambda r, t, y: bm.verts.new((ur[0] * r + ut[0] * t, y, ur[1] * r + ut[1] * t))
    a = [P(r0, t, y) for t, y in perfil]; b = [P(r1, t, y) for t, y in perfil]
    bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(len(perfil)):
        j = (i + 1) % len(perfil)
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    return ob


def caixa(nome, a0, r0, r1, larg, y0, y1):
    """Caixa radial de r0 a r1, de largura larg (tangencial) centrada no ângulo a0, de y0 a y1."""
    m = larg / 2
    return tronco(nome, a0, r0, r1, [(-m, y0), (m, y0), (m, y1), (-m, y1)])


def aplicar(ob, nome, tipo, **kw):
    m = ob.modifiers.new(nome, tipo)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=m.name)


def booleano(alvo, ferramenta, op):
    aplicar(alvo, "b", "BOOLEAN", operation=op, object=ferramenta, solver="EXACT")
    bpy.data.objects.remove(ferramenta)


def esquina(nome, phi0, s, m, c, e=0.004):
    """Chanfro (triângulo c × c) no canto de fora entre a face reta e o lado s (±1) do canal/fenda de largura 2m no ângulo phi0."""
    ur = (math.cos(phi0), math.sin(phi0)); ut = (-math.sin(phi0), math.cos(phi0))
    phf = phi0 + s * math.pi / (2 * NP)                      # meio da face reta do bloco deste lado
    n = (math.cos(phf), math.sin(phf)); tf = (-math.sin(phf), math.cos(phf))
    r = (R - s * m * (ut[0] * n[0] + ut[1] * n[1])) / (ur[0] * n[0] + ur[1] * n[1])
    P = (ur[0] * r + ut[0] * s * m, ur[1] * r + ut[1] * s * m)
    d1 = (s * tf[0], s * tf[1]); d2 = (-ur[0], -ur[1])       # ao longo da face (para dentro do bloco) e ao longo do lado do canal (para o centro)
    Q0 = (P[0] + c * d1[0], P[1] + c * d1[1]); Q1 = (P[0] + c * d2[0], P[1] + c * d2[1])
    Q2 = (P[0] - e * (d1[0] + d2[0]), P[1] - e * (d1[1] + d2[1]))   # e curto: o cortador não passa do centro da fenda
    return prisma(nome, [Q0, Q1, Q2], -H, H)


# Corpo: 12 faces retas de fora (vértices nos ângulos da fenda e do canal), furo central.
Rv = R / math.cos(math.pi / (2 * NP))
corpo = prisma("corpo", [(Rv * math.cos(k * math.pi / NP), Rv * math.sin(k * math.pi / NP)) for k in range(2 * NP)], -H / 2, H / 2)
bpy.ops.mesh.primitive_cylinder_add(radius=RI, depth=H * 2, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0), vertices=96)
booleano(corpo, bpy.context.active_object, "DIFFERENCE")

for k in range(NP):   # ponta do V: a parede do U avança para dentro do furo central, em cada canal
    booleano(corpo, caixa(f"ponta{k}", 2 * math.pi * k / NP + math.pi / NP, R_PONTA, RW + 0.004, CH + 2 * W_PAREDE, -H / 2, H / 2), "UNION")

for k in range(NP):
    phi = 2 * math.pi * k / NP
    # Fenda estreita atravessando o anel (deixa o friso de baixo).
    booleano(corpo, caixa(f"fenda{k}", phi, 0.25 * R, 1.3 * R, SL, -H / 2 + BASE, H), "DIFFERENCE")
    # Canal largo aberto para fora, com a parede em U no fundo.
    booleano(corpo, caixa(f"canal{k}", phi + math.pi / NP, RW, 1.3 * R, CH, -H, H), "DIFFERENCE")
    for s in (-1, 1):
        booleano(corpo, esquina(f"cc{k}{s}", phi + math.pi / NP, s, CH / 2, CHAN_CANAL), "DIFFERENCE")
        booleano(corpo, esquina(f"cf{k}{s}", phi, s, SL / 2, CHAN_FENDA, 0.0009), "DIFFERENCE")
    # Furo cego com rebaixo no bloco do lado negativo da fenda, a ~15,5° dela.
    af = phi - SENTIDO * math.radians(15.5)
    x, z = 0.80 * R * math.cos(af), 0.80 * R * math.sin(af)
    for raio, prof in ((0.0040, 0.014), (0.0065, 0.0024)):
        bpy.ops.mesh.primitive_cylinder_add(radius=raio, depth=prof * 2, location=(x, H / 2, z), rotation=(math.pi / 2, 0, 0))
        booleano(corpo, bpy.context.active_object, "DIFFERENCE")

# Linguetas em ponte sobre cada fenda: topo quase quadrado, laterais em rampa até o corpo (trapézio).
perfil = [(-TAB_BASE / 2, H / 2 - 0.003), (TAB_BASE / 2, H / 2 - 0.003), (TAB_BASE / 2, H / 2), (TAB_TOPO / 2, H / 2 + TAB_ALT), (-TAB_TOPO / 2, H / 2 + TAB_ALT), (-TAB_BASE / 2, H / 2)]
for k in range(NP):
    phi = 2 * math.pi * k / NP
    booleano(corpo, tronco(f"ling{k}", phi, TAB_R - TAB_RAD / 2, TAB_R + TAB_RAD / 2, perfil), "UNION")

# Limpeza: a operação booleana pode deixar lascas soltas; fica só a maior ilha de faces ligadas.
bm = bmesh.new(); bm.from_mesh(corpo.data); bm.faces.ensure_lookup_table()
visto, ilhas = set(), []
for f0 in bm.faces:
    if f0.index in visto:
        continue
    pilha, ilha = [f0], []
    visto.add(f0.index)
    while pilha:
        f = pilha.pop(); ilha.append(f)
        for e in f.edges:
            for g in e.link_faces:
                if g.index not in visto:
                    visto.add(g.index); pilha.append(g)
    ilhas.append(ilha)
ilhas.sort(key=len, reverse=True)
soltas = [f for ilha in ilhas[1:] for f in ilha]
if soltas:
    bmesh.ops.delete(bm, geom=soltas, context="FACES")
bm.to_mesh(corpo.data); bm.free()
print("ilhas", len(ilhas), "faces soltas removidas", len(soltas))

peca = corpo
peca.name = "borracha_JL131232"
bpy.context.view_layer.objects.active = peca
aplicar(peca, "arred", "BEVEL", width=0.0006, segments=2, limit_method="ANGLE", angle_limit=math.radians(50))
bpy.ops.object.shade_auto_smooth(angle=math.radians(35)) if hasattr(bpy.ops.object, "shade_auto_smooth") else bpy.ops.object.shade_smooth()
mat = bpy.data.materials.new("borracha"); mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.09, 0.095, 0.105, 1); bsdf.inputs["Roughness"].default_value = 0.85
peca.data.materials.append(mat)
print("altura_mm", round(peca.dimensions[1] * 1000, 1))
assert peca.dimensions[1] < H + TAB_ALT + 0.001, "cortador virou sólido: altura fora do esperado"
tri = sum(len(p.vertices) - 2 for p in peca.data.polygons)
bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True)
json.dump({"versao": "v7 pares com ponta", "triangulos": tri, "D_ext_mm": round(2 * R * 1000, 1), "D_int_mm": round(2 * RI * 1000, 1), "H_mm": H * 1000,
           "fenda_mm": SL * 1000, "canal_mm": CH * 1000, "lingueta_topo_mm": TAB_TOPO * 1000, "lingueta_base_mm": TAB_BASE * 1000,
           "suposicoes": ["friso de baixo sob a fenda", "face de baixo plana", "profundidade de furo e rebaixo", "medidas estimadas"]}, open(relatorio, "w"), indent=1)
print("OK", tri)
