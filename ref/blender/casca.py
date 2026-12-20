"""F8.0 · Casca de terceiros (nível L0): prepara o modelo de artista da Pulsar NS200 para o laboratório.

Uso (sem tela):  blender -b --python ref/blender/casca.py -- <entrada.glb> <saida.glb> <relatorio.json>

- Importa o GLB, alinha no referencial do laboratório (ISO 8855: x para a frente, y para a esquerda, z para cima,
  origem no contato do pneu traseiro com o chão, metros) usando os centros das duas rodas (materiais
  "rueda atras" e "rueda delntera");
- não muda a escala: mede o entre-eixos do modelo e grava no relatório (a conferência com os fatos fica nos testes);
- tira logos e grafismos da marca (materiais de logo viram cor lisa);
- reduz malhas grandes (Decimate) e texturas (máx. 1024 px);
- grava a atribuição exigida pela licença CC BY-NC nos metadados (asset.copyright) e no relatório.
"""
import bpy
import json
import math
import sys
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index("--") + 1:]
entrada, saida, relatorio = args
ATRIBUICAO = ("Modelo 3D \"Motorcycle Bajaj Pulsar NS 200\" por Nicole Rozas "
              "(https://sketchfab.com/models/c790c74a665340f0962ad986687f1cf3), licença CC BY-NC 4.0; "
              "modificado: alinhado, reduzido e sem logos")
LOGOS = ("logo", "ns 200", "200.002", "puntos")
ALVO_TRIANGULOS = 150_000

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entrada)
objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]


def tri(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def caixa(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi


def por_material(nome):
    sel = [o for o in objs if any(m and nome in m.name.lower() for m in o.data.materials)]
    lo = Vector((min(caixa(o)[0][i] for o in sel) for i in range(3)))
    hi = Vector((max(caixa(o)[1][i] for o in sel) for i in range(3)))
    return sel, lo, hi


_, lt, ht = por_material("rueda atras")
_, ld, hd = por_material("rueda delntera")
ct, cd = (lt + ht) / 2, (ld + hd) / 2
# Eixo longitudinal: o maior lado da diferença entre os centros das rodas.
d = cd - ct
eixo = max(range(3), key=lambda i: abs(d[i]))
vertical = 2  # o importador de glTF do Blender já põe z para cima
lateral = [i for i in range(3) if i not in (eixo, vertical)][0]
sinal = 1 if d[eixo] > 0 else -1
raio_t = (ht[vertical] - lt[vertical]) / 2
entre_eixos = abs(d[eixo])
# Rotação: eixo longitudinal → +x, vertical → +z, lateral → +y (regra da mão direita).
ex = Vector((0, 0, 0)); ex[eixo] = sinal
ez = Vector((0, 0, 1))
ey = ez.cross(ex)
R = Matrix((ex, ey, ez)).to_4x4()          # linhas: novas coordenadas = R @ velhas
contato = Vector(ct); contato[vertical] = lt[vertical]
T = R @ Matrix.Translation(-contato)
for o in objs:
    if o.parent is None:
        o.matrix_world = T @ o.matrix_world
bpy.context.view_layer.update()

# Logos da marca: vira cor lisa (cinza-escuro), sem textura.
removidos = []
for m in bpy.data.materials:
    if any(k in m.name.lower() for k in LOGOS) and m.use_nodes:
        bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        for n in list(m.node_tree.nodes):
            if n.type == "TEX_IMAGE":
                m.node_tree.nodes.remove(n)
        if bsdf:
            bsdf.inputs["Base Color"].default_value = (0.08, 0.08, 0.09, 1)
        removidos.append(m.name)

# Redução: malhas grandes ganham Decimate proporcional até ~ALVO_TRIANGULOS no total.
total0 = sum(tri(o) for o in objs)
razao = min(1.0, ALVO_TRIANGULOS / total0)
for o in objs:
    if tri(o) > 2000 and razao < 1:
        md = o.modifiers.new("reduz", "DECIMATE")
        md.ratio = razao
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=md.name)
total1 = sum(tri(o) for o in objs)

for img in bpy.data.images:
    if img.size[0] > 1024:
        f = 1024 / img.size[0]
        img.scale(1024, max(1, int(img.size[1] * f)))

bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_copyright=ATRIBUICAO,
                          export_image_format="JPEG", export_apply=True)
json.dump({
    "atribuicao": ATRIBUICAO, "entrada": entrada, "triangulosAntes": total0, "triangulosDepois": total1,
    "entreEixosModelo": entre_eixos, "raioTraseiroModelo": raio_t,
    "raioDianteiroModelo": (hd[vertical] - ld[vertical]) / 2,
    "eixoLongitudinalOriginal": "xyz"[eixo], "sinal": sinal, "materiaisSemLogo": removidos,
}, open(relatorio, "w"), ensure_ascii=False, indent=1)
print("OK", total0, total1, entre_eixos)
