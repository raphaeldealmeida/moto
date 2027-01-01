"""P98: o que liga a injeção ao tanque detalhado da UG2 (tanque-interno.glb): a gasolina com a forma de dentro dele, o sensor de nível na abertura de
cima, a placa e os parafusos da bomba nos furos da sede, o filtro em linha e as duas mangueiras.

Uso: blender -b --python-exit-code 1 --python ref/blender/inj_tanque.py -- <saida.glb> <relatorio.json>
O tanque não é refeito aqui: as contas da forma dele são lidas de tanque_ug2.py, e o arquivo dele é usado na página como está.
Referencial: o dos GLB da injeção (mm; origem no eixo da borboleta; X para a frente, Y para cima, Z para a direita, inclinado com a admissão), com as peças já no lugar.
As contas são feitas nos mesmos eixos sem a inclinação (o Y é a vertical da moto), e só no fim tudo gira para o referencial do arquivo (P101).
Fontes: abertura, furos da sede e prisioneiros, do tanque (fotos do JL171116). Placa JR171820, parafusos e sensor JL402602, da prancha 41 da UG2, que não tem
medida: a forma do sensor, o comprimento do braço dele e o caminho das mangueiras são supostos. O módulo da bomba é o de inj-bomba.glb, na escala em que o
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
import lugar_motor  # noqa: E402
sys.path.insert(0, str(AQUI.parent)); from glb_aberto import aberto  # noqa: E402

PUB = AQUI.parents[1] / "lab/public/pecas/detalhado"
# ---------- lugares ----------
INC = math.radians(6.15)                                                   # inclinação do tanque na moto (pecas-soltas.ts, P92)
CORPO = (lugar_motor.CORPO[0], 0.0, lugar_motor.CORPO[1])                  # eixo da borboleta na moto (P116: sai do lugar do motor)
DM = lambda x, y, z: (x - CORPO[0], y - CORPO[2], z)                       # de mm da moto (frente, altura, direita) para os eixos da moto a partir da borboleta
T = Matrix(((math.cos(INC), 0, math.sin(INC), 821.8 - CORPO[0]), (-math.sin(INC), 0, math.cos(INC), 965 - CORPO[2]), (0, -1, 0, 0), (0, 0, 0, 1)))    # tanque (mm) -> eixos da moto, a partir da borboleta
NO_TANQUE = T @ Matrix.Scale(ESCALA, 4)                                    # cotas de tanque_ug2.py (antes da escala) -> GLB
K = .8                                                                     # módulo da bomba: flange de 72 mm em vez de 90
SEDE = (BOMBA[0] * ESCALA, BOMBA[1] * ESCALA, -219.2 * ESCALA)
MODULO = T @ Matrix(((K, 0, 0, SEDE[0] - 40 * K), (0, 0, -K, SEDE[1]), (0, K, 0, SEDE[2] - 9.5 * K - 165 * K), (0, 0, 0, 1)))        # inj-bomba.glb (mm) -> GLB
ADM = lugar_motor.ADM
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

# ---------- filtro em linha, debaixo do tanque (P103): a gasolina entra pela frente e sai por trás ----------
# A prancha 41 da UG2 o desenha ali, ao comprido da moto e à esquerda da flange da bomba, com um tubo de cada lado, sem número nem medida. A forma vem da foto do DT171814, da versão anterior:
# corpo de plástico claro, com uma tampa de aba de um lado e o fundo abaulado do outro. A escala é suposta: bico de 6,3 mm. Na foto a tampa tem um T com uma terceira boca, para o regulador que
# lá fica fora da bomba; aqui ela não é desenhada, porque a prancha 41 não deixa ver se existe.
FX, FY, FZ = DM(834.0, 708.0, -50.0); FL = 96.0                            # ponta do bico da frente (em mm da moto) e o comprimento
fil = lambda perfil, n=64: torno(perfil, (FX, FY, FZ), (-1, 0, 0), n)
pronta(fil([(3.15, 0), (3.15, 12), (4.6, 12.6), (4.6, 14.4), (3.7, 15), (3.7, 17.6), (14.6, 17.6), (16.6, 18.4), (16.6, 23.4), (15, 24), (14.4, 58), (14, 67), (12, 73.5), (8, 77.6), (3.7, 79), (3.7, 81), (4.6, 81.6), (4.6, 83.4), (3.15, 84), (3.15, FL),
  (1.9, FL), (1.9, 76.2), (7.4, 75.6), (10.8, 72), (12.5, 66.4), (12.9, 58), (13.3, 20), (1.9, 19.4), (1.9, 0)]), "filtro_corpo")
NP = 36; est = [((11.4 if i % 2 else 8.6) * math.cos(math.pi * i / NP), (11.4 if i % 2 else 8.6) * math.sin(math.pi * i / NP)) for i in range(2 * NP)]
pa = menos(prisma(est, 27, 66), cil(5.4, 20, 72, (0, 0), n=48)); pa = mais(pa, cil(11.8, 25.5, 27.6, (0, 0), n=48), menos(cil(12.2, 65.4, 67.2, (0, 0), n=48), cil(5.4, 60, 72, (0, 0), n=48)))      # o papel dobrado, entre a tampa cega e o anel: só há passagem de fora para dentro
pa.data.transform(Matrix(((0, 0, -1, FX), (0, 1, 0, FY), (1, 0, 0, FZ), (0, 0, 0, 1)))); pronta(pa, "filtro_papel")
def luva_engate(s0, s1, boca):
    """Engate rápido: veste o bico do lado de `boca` e recebe a mangueira do outro."""
    e = fil([(6.2, s0), (6.2, s0 + 5), (5.6, s0 + 5.6), (5.6, s1 - 5.6), (6.2, s1 - 5), (6.2, s1), (2.35, s1), (2.35, s0)], 48); d = (boca, s1 + 1) if s1 < 50 else (s0 - 1, boca)
    return menos(e, fil([(3.3, d[0]), (3.3, d[1]), (.01, d[1]), (.01, d[0])], 40))


en = [luva_engate(-6, 11.6, -.4), luva_engate(FL - 11.6, FL + 6, FL + .4)]
pronta(junta(en), "engates_filtro")
# A gasolina dentro do corpo, com o papel encharcado.
g1 = fil([(.01, -6), (1.7, -6), (1.7, 19.8), (12.7, 20.6), (12.3, 58), (11.9, 66), (10.2, 71.6), (7.2, 75), (1.7, 75.8), (1.7, FL + 6), (.01, FL + 6)], 48); pronta(g1, "gas_filtro")

# ---------- mangueiras: da saída da bomba, em laço, à frente do filtro; e de trás dele ao injetor ----------
sai = lambda z: tuple(MODULO @ Vector((26, 155.4, z))); s_ = lambda q: float((np.array(q) - PONTA) @ EIXO)
C1 = curva([sai(-43), sai(-50), DM(827.6, 730.5, -44.2), DM(826.3, 731.1, -51.9), DM(830.4, 729.8, -58.9), DM(837, 727.3, -63), DM(843.7, 724.1, -65), DM(850.8, 720.7, -64.9), DM(855.8, 716.1, -61.9), DM(856.3, 711.5, -56.3), DM(851.6, 708.6, -51.3), DM(844, 708, -50), (FX + 6.2, FY, FZ)], 5)          # achado por conta de folga: 5 mm ou mais até as peças, menos na saída da bomba
h1 = tubo([sai(-42.3)] + [tuple(q) for q in C1], 5.2, 20); menos(h1, tubo([sai(-41)] + [tuple(q) for q in C1] + [(FX - 2, FY, FZ)], 2.3, 20)); pronta(h1, "mangueira_filtro")
C = curva([(FX - FL - 6.2, FY, FZ), (FX - FL - 9, FY, FZ), DM(721.5, 707.7, -49.6), DM(711, 707.8, -45.2), DM(703.3, 709, -37.7), DM(698.6, 709.6, -30.3), DM(694.6, 708.8, -22.4), DM(690.6, 705.1, -15.1), DM(686.1, 698.3, -9.3), DM(680.9, 689.6, -4.2), DM(675, 680, -0.5), no_inj(82), no_inj(75), no_inj(68), no_inj(57)], 5)
h = tubo([tuple(q) for q in C], 5.2, 20); menos(h, tubo([(FX - FL - 2, FY, FZ)] + [tuple(q) for q in C] + [no_inj(52)], 2.3, 20), ligar(no_inj(50), no_inj(69), 4.2, 32), ligar(no_inj(40), no_inj(56.5), 9)); pronta(h, "mangueira")
pronta(junta([tubo([sai(-40.1)] + [tuple(q) for q in C1], 2.1, 20), tubo([tuple(q) for q in C if s_(q) > 67.9 or q[2] < -12], 2.1, 20)]), "gas_mangueira")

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
meio = [Vector(q) for q in [*C1[6:], *C] if s_(q) > 70 or q[2] < -12]; folga = sorted((round(min((t.find_nearest(q)[3] for q in meio)) - 5.2, 1), n) for n, t in viz.items())[:8]
raio = min((np.linalg.norm(a - b) * np.linalg.norm(b - c) * np.linalg.norm(c - a) / max(2 * np.linalg.norm(np.cross(b - a, c - a)), 1e-9), tuple(b.round())) for a, b, c in zip(C[:-6:3], C[3:-3:3], C[6::3]))
raio1 = min((np.linalg.norm(a - b) * np.linalg.norm(b - c) * np.linalg.norm(c - a) / max(2 * np.linalg.norm(np.cross(b - a, c - a)), 1e-9), tuple(b.round())) for a, b, c in zip(C1[:-6:3], C1[3:-3:3], C1[6::3]))
ff = sorted((round(min(t.find_nearest(Vector((FX - s, FY, FZ)))[3] - (16.6 if s < 24 else 15) for s in range(18, 79, 3)), 1), n) for n, t in viz.items())[:6]
print("FOLGA DAS MANGUEIRAS", folga, "RAIO MENOR", raio1, raio, "FOLGA DO FILTRO", ff)
print("MODULO", [[round(v, 5) for v in r] for r in MODULO], "PIVO", tuple(round(v, 2) for v in PIVO), "L", L)
for o in PECAS:
    o.data.transform(DO_GLB.inverted())
exportar(SAIDA, REL, ["comprimento da haste e do braço do sensor", "caminho das mangueiras", "tamanho, lugar exato e lado de entrada do filtro", "folga de 0,9 mm entre a gasolina e a chapa", "espessura da placa da bomba"])
d = json.load(open(REL)); d.update(litros_ate_o_teto=round(TOTAL, 2), nivel_por_meio_litro=NIVEL, folga_mangueira_mm=folga[:4]); json.dump(d, open(REL, "w"), indent=1, ensure_ascii=False)
