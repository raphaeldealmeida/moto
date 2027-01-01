"""P98: o que liga a injeção ao tanque detalhado da UG2 (tanque-interno.glb): a gasolina com a forma de dentro dele, o sensor de nível na abertura de
cima, a placa e os parafusos da bomba nos furos da sede, e a mangueira da bomba ao injetor.

Uso: blender -b --python-exit-code 1 --python ref/blender/inj_tanque.py -- <saida.glb> <relatorio.json>
O tanque não é refeito aqui: as contas da forma dele são lidas de tanque_ug2.py, e o arquivo dele é usado na página como está.
Referencial: o dos GLB da injeção (mm; origem no eixo da borboleta; X para a frente, Y para cima, Z para a direita, inclinado com a admissão), com as peças já no lugar.
As contas são feitas nos mesmos eixos sem a inclinação (o Y é a vertical da moto), e só no fim tudo gira para o referencial do arquivo (P101).
Fontes: abertura, furos da sede e prisioneiros, do tanque (fotos do JL171116). Placa JR171820, parafusos e sensor JL402602, da prancha 41 da UG2, que não tem
medida: a forma do sensor, o comprimento do braço dele e o caminho da mangueira são supostos. O módulo da bomba é o de inj-bomba.glb, na escala em que o
gargalo dele passa na boca de Ø55 da sede (injecao.bomba_flange_diametro).
"""
import json
import pathlib
import sys

import numpy as np

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
exec(compile((AQUI / "tanque_ug2.py").read_text().split("\nfora_c = rede(")[0], "tanque_ug2.py", "exec"))  # só as funções da forma e das peças
from mathutils.bvhtree import BVHTree  # noqa: E402
sys.path.insert(0, str(AQUI.parent)); from glb_aberto import aberto  # noqa: E402

PUB = AQUI.parents[1] / "lab/public/pecas/detalhado"
# ---------- lugares ----------
INC = math.radians(6.15)                                                   # inclinação do tanque na moto (pecas-soltas.ts, P92)
CORPO = (712.0, 0.0, 611.0)                                          # eixo da borboleta na moto (refInjecao)
T = Matrix(((math.cos(INC), 0, math.sin(INC), 821.8 - CORPO[0]), (-math.sin(INC), 0, math.cos(INC), 965 - CORPO[2]), (0, -1, 0, 0), (0, 0, 0, 1)))    # tanque (mm) -> eixos da moto, a partir da borboleta
NO_TANQUE = T @ Matrix.Scale(ESCALA, 4)                                    # cotas de tanque_ug2.py (antes da escala) -> GLB
K = .8                                                                     # módulo da bomba: flange de 72 mm em vez de 90
SEDE = (BOMBA[0] * ESCALA, BOMBA[1] * ESCALA, -219.2 * ESCALA)
MODULO = T @ Matrix(((K, 0, 0, SEDE[0] - 40 * K), (0, 0, -K, SEDE[1]), (0, K, 0, SEDE[2] - 9.5 * K - 165 * K), (0, 0, 0, 1)))        # inj-bomba.glb (mm) -> GLB
ADM = next(f["valor"] for f in json.load(open(AQUI.parents[1] / "dados/fatos.json", encoding="utf-8"))["fatos"] if f["id"] == "injecao.admissao_inclinacao")
DO_GLB = Matrix(((math.cos(ADM), math.sin(ADM), 0, 0), (-math.sin(ADM), math.cos(ADM), 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))                            # referencial dos GLB -> eixos da moto
PONTA, EIXO = np.array(DO_GLB @ Vector((21.5, 16.5, 0))), np.array(DO_GLB @ Vector((-1, 1, 0))) / math.sqrt(2)
no_inj = lambda s: tuple(PONTA + EIXO * s)


def poe(ob, m):
    ob.data.transform(m)
    if volume(ob) < 0:
        ob.data.flip_normals()
    return ob


# ---------- gasolina: o oco do tanque, com uma folga para não empatar com a chapa ----------
FOLGA = CHAPA + .9
def oco(x, y, z):
    return np.where(z > ZS, cima(x, y, z), np.minimum(baixo(x, y, z), 99)) + FOLGA + 1.2 * np.exp(-((z - ZS) / 3) ** 2)


gas = rede(oco, (-258, -140, -244), (156, 140, 16), 2.0, 14000); poe(gas, NO_TANQUE); pronta(gas, "gasolina")
# Quantos litros há abaixo de cada altura Y (GLB), com a moto em pé e o tanque no lugar: por pontos de 2 mm no oco.
p = 2.0; gx, gy, gz = [np.arange(a, b, p) + p / 2 for a, b in ((-256, 156), (-140, 140), (-244, 16))]; G = np.meshgrid(gx, gy, gz, indexing="ij")
d = np.concatenate([oco(*(g[i:i + 24] for g in G)) for i in range(0, len(gx), 24)]) < 0
alt = (-math.sin(INC) * G[0][d] + math.cos(INC) * G[2][d]) * ESCALA + T[1][3]; alt.sort(); cel = (p * ESCALA) ** 3 / 1e6
TOTAL = len(alt) * cel; NIVEL = [round(float(alt[min(len(alt) - 1, int(L / cel))]), 1) for L in np.arange(0, 12.01, .5)]
print("LITROS", round(TOTAL, 2), "NIVEL", NIVEL)

# ---------- placa da bomba e parafusos, nos seis furos da sede ----------
FUROS_B = [(-88, 50.5), (-20, 44.5), (44, 51.5), (95, 51), (158, 44), (222, 51.5)]                 # os de tanque_ug2.py
fb = [(SEDE[0] + q * ESCALA * math.cos(math.radians(a)), SEDE[1] + q * ESCALA * math.sin(math.radians(a))) for a, q in FUROS_B]
c0 = (SEDE[0], SEDE[1]); ZF = SEDE[2] - 9.5 * K                            # face de baixo da flange
pl = mais(cil(39.5, ZF - 1.5, ZF - .1, c0, n=72), *[prisma(casco([(*q, 5.2), (c0[0] + (q[0] - c0[0]) * .8, c0[1] + (q[1] - c0[1]) * .8, 8.5)], 16), ZF - 1.51, ZF - .09) for q in fb])
menos(pl, cil(29, ZF - 9, ZF + 9, c0, n=72), *[cil(3.1, ZF - 9, ZF + 9, q, n=16) for q in fb]); poe(pl, T); pronta(pl, "placa_bomba", .2)
pq = [mais(cil(2.42, ZF - 2, SEDE[2] + 1, q, n=16), cil(4.6, ZF - 6.2, ZF - 1.55, q, n=20)) for q in fb]
for o, q in zip(pq, fb):
    menos(o, cil(2.3, ZF - 9, ZF - 3.9, q, n=6))
poe(junta(pq), T); pronta(pq[0], "parafusos_bomba", .25)

# ---------- sensor de nível: placa redonda nos prisioneiros, haste, caixa do contato e o braço com a boia ----------
NZ = np.array([-.377, 0, 1.0]); NZ /= np.linalg.norm(NZ); CS = (SENSOR[0], 0, float(topo(np.array([SENSOR[0]]), np.array([0.]))[0])); E1 = np.cross([0, 1, 0], NZ)
SEN = NO_TANQUE @ Matrix([[*E]  + [c] for E, c in zip(zip(E1, (0, 1, 0), NZ), CS)] + [[0, 0, 0, 1]])              # (ao longo da placa, para a esquerda, para fora)
pri = [(36.5 * math.cos(math.radians(g)), 36.5 * math.sin(math.radians(g))) for g in (0, 90, 180, 270, 318)]; H = 8.5
b = mais(torno([(0, H), (43, H), (43.6, H + .6), (43.6, H + 1.4), (43, H + 2), (27, H + 2), (25, H + 4), (0, H + 4)], n=96), cil(7, H + 3, H + 11, (-8, 0), n=40), cil(5.2, H + 10, H + 15, (-8, 0), n=40))
menos(b, *[cil(3.5, H - 4, H + 9, q, n=24) for q in pri])
mais(b, caixa(-7, 7, -3.2, 0, -62, H + .5), caixa(-11, 11, -10, 0, -78, -52)); menos(b, caixa(-4, 4, -9, 2, -44, -16)); mais(b, cil(2.0, -14.5, 1, (-66, 0), "y", 24))      # haste e caixa do contato
fio = tubo([tuple(q) for q in curva([(-8, 0, H + 13), (-8, 0, H + 18), (-14, -3, H + 22), (-26, -8, H + 20), (-40, -14, H + 12), (-52, -18, H + 5)], 6)], 2.3, 12)
por = [menos(prisma(circ(5.6, q, 6), H + 2.05, H + 6.2), cil(3.16, H, H + 9, q, n=24)) for q in pri[:4]]                      # a prancha 41 mostra quatro porcas
poe(junta([b, fio] + por), SEN); pronta(b, "sensor_base")
PIVO = SEN @ Vector((0, -12.0, -66)); PIVO.z = round(PIVO.z, 1); L = 112.0
br = tubo([tuple(PIVO + Vector(q)) for q in [(0, 0, 0)] + [tuple(q) for q in curva([(8, 0, 0), (60, 0, 0), (L - 14, 0, 0), (L - 6, 0, 1.5), (L, 0, 4)], 6)]], 1.3, 12)
mais(br, cil(4.6, PIVO.z - 1.1, PIVO.z + 1.1, (PIVO.x, PIVO.y), n=32)); menos(br, cil(2.25, PIVO.z - 5, PIVO.z + 5, (PIVO.x, PIVO.y), n=32))
bo = prisma(casco([(PIVO.x + L - 5, PIVO.y, 8.5), (PIVO.x + L + 5, PIVO.y, 8.5)], 40), PIVO.z + 1.5, PIVO.z + 25); pronta(mais(bo, br), "sensor_braco", .8)

# ---------- mangueira: da saída da bomba, por baixo do tanque, até o injetor ----------
sai = lambda z: tuple(MODULO @ Vector((26, 155.4, z)))
PTS = [sai(-43), sai(-50), (122, 115, -53), (114, 110, -62), (94, 107.5, -67), (73, 108, -60), (54, 112, -48), (38, 117, -34), (24, 117, -19), (11, 109, -6), no_inj(86), no_inj(77), no_inj(68), no_inj(57)]
C = curva(PTS, 9); s_ = lambda q: float((np.array(q) - PONTA) @ EIXO)
h = tubo([sai(-42.1)] + [tuple(q) for q in C], 5.2, 20); menos(h, tubo([sai(-41)] + [tuple(q) for q in C] + [no_inj(52)], 2.3, 20), ligar(no_inj(50), no_inj(69), 4.2, 32), ligar(no_inj(40), no_inj(56.5), 9)); pronta(h, "mangueira")
pronta(tubo([sai(-40.1)] + [tuple(q) for q in C if s_(q) > 68.1 or q[2] < -12], 2.1, 20), "gas_mangueira")

# ---------- folgas ----------
def bvh(arquivo, tirar=(), m=None):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=aberto(PUB / arquivo)); novos = [o for o in bpy.data.objects if o not in antes]; out = {}
    for o in novos:
        if o.type == "MESH" and o.name.split(".")[0] not in tirar:
            M = (m or Matrix()) @ Matrix.Scale(1000, 4); out[o.name] = BVHTree.FromPolygons([M @ v.co for v in o.data.vertices], [q.vertices[:] for q in o.data.polygons])
    for o in novos:
        bpy.data.objects.remove(o)
    return out


bpy.context.scene.render.fps = 24
IMP = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))      # o importador põe Z para cima; volta aos eixos do arquivo
viz = {**bvh("tanque-interno.glb", m=T @ IMP), **bvh("inj-corpo.glb", m=DO_GLB @ IMP), **bvh("inj-motor.glb", ("central",), m=DO_GLB @ IMP), **bvh("inj-injetor.glb", ("adaptador", "gas_adaptador", "presilha"), m=DO_GLB @ IMP), **bvh("inj-caixa.glb", m=DO_GLB @ IMP)}
meio = [Vector(q) for q in C if s_(q) > 70 or q[2] < -12]; folga = sorted((round(min((t.find_nearest(q)[3] for q in meio)) - 5.2, 1), n) for n, t in viz.items())[:8]
raio = min((np.linalg.norm(a - b) * np.linalg.norm(b - c) * np.linalg.norm(c - a) / max(2 * np.linalg.norm(np.cross(b - a, c - a)), 1e-9), tuple(b.round())) for a, b, c in zip(C[:-6:3], C[3:-3:3], C[6::3]))
print("FOLGA DA MANGUEIRA", folga, "RAIO MENOR", raio)
print("MODULO", [[round(v, 5) for v in r] for r in MODULO], "PIVO", tuple(round(v, 2) for v in PIVO), "L", L)
for o in PECAS:
    o.data.transform(DO_GLB.inverted())
exportar(SAIDA, REL, ["comprimento da haste e do braço do sensor", "caminho da mangueira", "folga de 0,9 mm entre a gasolina e a chapa", "espessura da placa da bomba"])
d = json.load(open(REL)); d.update(litros_ate_o_teto=round(TOTAL, 2), nivel_por_meio_litro=NIVEL, folga_mangueira_mm=folga[:4]); json.dump(d, open(REL, "w"), indent=1, ensure_ascii=False)
