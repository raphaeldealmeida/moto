"""P125: quanto cada parte do tanque interno (JL171116) entra na capa (JL171825), ou a que distância passa dela, com as duas nos lugares que têm na moto.

Uso: blender -b --python-exit-code 1 --python ref/blender/folga_tanque_capa.py -- <tanque-interno.glb> <capa-tanque.glb>
Conta os pontos da malha do tanque, um por cubo de 2 mm: além do avesso da capa (ou dentro da peça preta e das presilhas) o número é negativo; antes dele, é a folga.
Diz também onde, no referencial do tanque (mm) e no da moto. Os lugares são os de lab/src/ui/pecas-soltas.ts. Não é medida da peça.
"""
import math
import os
import sys

import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

T, C = sys.argv[sys.argv.index("--") + 1:][:2]; A = math.radians(6.15)
L_TANQUE = Matrix.Translation((821.8, 0, 965)) @ Matrix.Rotation(A, 4, "Y"); L_CAPA = Matrix.Translation((817.3, 0, 992.4))


def carrega(arq, lugar):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=aberto(os.path.abspath(arq))); r = {}
    for o in bpy.context.scene.objects:
        if o.type != "MESH": continue
        # estes dois GLB já guardam Z para cima: desfaz o giro que o importador dá
        b = bmesh.new(); b.from_mesh(o.data); b.transform(lugar @ Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.triangulate(b, faces=b.faces); r[o.name] = b
    return r


def dentro(bvh, p):
    """Paridade por três raios, para um raio rente a uma aresta não decidir sozinho."""
    votos = 0
    for d in (Vector((.577, .601, .553)), Vector((-.31, .82, .48)), Vector((.12, -.43, .89))):
        n, q = 0, p.copy(); d = d.normalized()
        while (h := bvh.ray_cast(q, d))[0] is not None and n < 60: n += 1; q = h[0] + d * 1e-4
        votos += n % 2
    return votos == 3


capas = carrega(C, L_CAPA); capas.pop("capa")      # a parede da capa começa no avesso (capa_dentro): passar dele já é entrar nela
capa = {n: BVHTree.FromBMesh(b) for n, b in capas.items()}; volta = L_TANQUE.inverted()
for n, b in sorted(carrega(T, L_TANQUE).items()):
    # um ponto por cubo de 2 mm: os vértices e o meio das faces
    P = {tuple(round(c / 2) for c in p): p for p in [v.co.copy() for v in b.verts] + [f.calc_center_median() for f in b.faces]}.values()
    pior = {}
    for v in P:
        for m, t in capa.items():
            h = t.find_nearest(v, 8)
            if h[0] is None: continue
            if m == "capa_dentro":                               # pele aberta: o lado sai da normal, que olha para o tanque; longe da beira dela
                s = (v - h[0]).dot(h[1])
                if abs(s) < .7 * h[3]: continue
            else: s = -h[3] if dentro(t, v) else h[3]
            pior.setdefault(m, []).append((s, v))
    for m, l in pior.items():
        l.sort(key=lambda q: q[0]); s, p = l[0]; k = [q for q in l if q[0] < -.05]; q = volta @ p
        cai = f"; {len(k)} pontos dentro, x {min((volta @ a)[0] for _, a in k):.0f} a {max((volta @ a)[0] for _, a in k):.0f}, y {min((volta @ a)[1] for _, a in k):.0f} a {max((volta @ a)[1] for _, a in k):.0f}, z {min((volta @ a)[2] for _, a in k):.0f} a {max((volta @ a)[2] for _, a in k):.0f}" if k else ""
        print(f"> {n} x {m}: {s:.1f} mm em tanque ({q[0]:.0f}, {q[1]:.0f}, {q[2]:.0f}), moto ({p[0]:.0f}, {p[1]:.0f}, {p[2]:.0f}){cai}")
