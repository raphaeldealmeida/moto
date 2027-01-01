"""P101: põe a admissão desenhada (corpo de borboleta, caixa do filtro, tanque e cabeçote) sobre os desenhos da nota de treinamento da FI USD, para ler o ângulo.

Uso: blender -b --python ref/blender/medir_admissao.py -- <config.json>
config: {"saida": "x.png", "tam": [1920, 1110], "px_mm": 0.943, "origem": [1600, 755, 0, 306.9], "vista": "lado" | "cima", "gira": 0.45,
         "admissao": {"graus": 28, "em": [700, 623]}, "motor": {"graus": 20.05, "k": [772.6, 396.3]}, "tirar": ["duto"]}
origem: o ponto (u, v) da figura que é o ponto (x, z) da moto, em mm (de lado), ou (x, y) (de cima). Eixos da moto: X para a frente, Y para a esquerda, Z para cima.
Sai uma imagem transparente, do tamanho da figura, para pôr por cima dela (composite). Só leitura: não muda peça nenhuma.
"""
import json
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from glb_aberto import aberto  # noqa: E402

PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../lab/public/pecas/detalhado/")
IMP = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))      # desfaz o eixo que o importador troca: volta aos do arquivo
INJ = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))      # GLB da injeção (X frente, Y cima, Z direita) -> moto
T = lambda x, y, z: Matrix.Translation((x / 1000, y / 1000, z / 1000))
baixa = lambda graus: Matrix.Rotation(math.radians(graus), 4, "Y")           # a frente desce


def carrega(arquivo, m, cor, so=None, tirar=()):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=aberto(PUB + arquivo + ".glb"))
    mat = bpy.data.materials.new(arquivo); mat.diffuse_color = (*cor, 1)
    for o in [o for o in bpy.data.objects if o not in antes]:
        n = o.name.split(".")[0]
        if o.type != "MESH" or (so and n not in so) or n in tirar:
            bpy.data.objects.remove(o); continue
        o.data.transform(m @ IMP @ o.matrix_world); o.matrix_world = Matrix(); o.data.materials.clear(); o.data.materials.append(mat)


def monta(c):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tirar = c.get("tirar", [])
    a = c.get("admissao")
    if a:
        m = T(a["em"][0], 0, a["em"][1]) @ baixa(a["graus"]) @ INJ
        carrega("inj-corpo", m, (.15, .6, .25), tirar=("capa_cabo", *tirar)); carrega("inj-injetor", m, (.1, .45, .2), so=("inj_capa", "adaptador")); carrega("inj-caixa", m, (.8, .15, .1), tirar=tirar)
    if "tanque" not in tirar:
        carrega("tanque-interno", T(821.8, 0, 965) @ baixa(6.15), (.15, .3, .8))
    g = c.get("motor")
    if g:
        m = T(g["k"][0], 0, g["k"][1]) @ baixa(g["graus"]) @ T(0, 0, 223) @ INJ
        carrega("valv-motor", m, (.8, .6, .1), so=("cabecote", "tampa", "cilindro"))


def foto(c):
    monta(c); sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sh = sc.display.shading
    sh.light = "STUDIO"; sh.color_type = "MATERIAL"; sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_object_outline = True
    sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"; W, H = c["tam"]; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
    u0, v0, x0, w0 = c["origem"]; k = c["px_mm"]; g = math.radians(c.get("gira", 0))
    d = Vector((0, 1, 0)) if c["vista"] == "lado" else Vector((0, 0, 1))      # da peça para a câmera
    r, up = Vector((-1, 0, 0)), (Vector((0, 0, 1)) if c["vista"] == "lado" else Vector((0, -1, 0)))      # a frente à esquerda; de cima, a direita da moto fica no alto
    if c.get("incl"):                                                           # câmera de cima tombada para trás, em graus
        R = Matrix.Rotation(math.radians(c["incl"]), 3, "Y"); d, r, up = R @ d, R @ r, R @ up
    r, up = r * math.cos(g) + up * math.sin(g), up * math.cos(g) - r * math.sin(g)
    P = Vector((x0, 0, w0)) if c["vista"] == "lado" else Vector((x0, w0, c.get("z0", 0)))
    centro = (P + r * ((W / 2 - u0) / k) + up * ((v0 - H / 2) / k)) / 1000 + d * 4
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = max(W, H) / k / 1000; cam.clip_end = 20
    o = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(o); sc.camera = o
    o.matrix_world = Matrix(((r.x, up.x, d.x, centro.x), (r.y, up.y, d.y, centro.y), (r.z, up.z, d.z, centro.z), (0, 0, 0, 1)))
    sc.render.filepath = os.path.abspath(c["saida"]); bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    L = json.load(open(sys.argv[sys.argv.index("--") + 1]))
    for c in L if isinstance(L, list) else [L]:
        foto(c)
