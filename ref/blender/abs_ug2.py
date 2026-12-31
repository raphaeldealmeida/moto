"""Peças do ABS nas duas rodas da NS200 UG2 (P87): roda fônica, sensor de velocidade e o parafuso dele. Usado por freio_d_ug2.py e freio_t_ug2.py.

Fontes: fotos das duas rodas fônicas (ChapaMotoParts 00531575 e 00531576), com a perspectiva desfeita: a borda é um círculo e os furos dos parafusos dão a
escala (raio 54,5 mm na dianteira, o mesmo dos furos do disco; 32,4 mm na traseira, o das três orelhas do cubo). Sensor: fotos 00531604 e 00531603.
Supostos: espessura da chapa (2 mm; a parte lisa do parafuso dianteiro, de cerca de 5,8 mm na foto, é a soma dela com a aranha do disco),
folga de 1 mm entre o sensor e a chapa, e o tamanho do sensor, lido em proporção ao furo do suporte (9,2 mm).
Referencial: o do disco ou da pinça, com Z para fora da roda.
"""
import math

from mathutils import Vector
from solidos import *  # noqa: F401,F403


def juntas(obs):
    """Vários sólidos que não se tocam, numa malha só: a booleana corta todos de uma vez."""
    bm = bmesh.new()
    for o in obs:
        bm.from_mesh(o.data); bpy.data.objects.remove(o)
    me = bpy.data.meshes.new("s"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("s", me); bpy.context.collection.objects.link(ob); return ob


def simplifica(pts, tol):
    """Tira os pontos que ficam a menos de `tol` da reta entre os vizinhos (Douglas-Peucker)."""
    if len(pts) < 3:
        return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]; L = math.hypot(bx - ax, by - ay) or 1e-9
    d, k = max((abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L, k) for k, (x, y) in enumerate(pts[1:-1], 1))
    return [pts[0], pts[-1]] if d < tol else simplifica(pts[:k + 1], tol)[:-1] + simplifica(pts[k:], tol)


def borda_com_abas(r, n, fase, aba, k, passos=300):
    """Contorno de dentro: círculo `r` com `n` abas emendadas nele por um arredondado de tamanho `k`. `aba(x, y)`: distância até a aba, com x para fora e y ao lado, no eixo dela."""
    def fora(a, q):                                             # distância com sinal até o metal: negativa dentro dele
        u, v = r - q, aba(q * math.cos(a), q * math.sin(a)); h = max(k - abs(u - v), 0) / k; return min(u, v) - h * h * k / 4
    meia, um = math.pi / n, []
    for i in range(passos * 4 + 1):
        a = -meia + 2 * meia * i / (passos * 4); q = r + 1
        while fora(a, q) < 0 and q > 5:
            q -= 0.05
        um.append((a, q))
    um = simplifica([(q * math.cos(a), q * math.sin(a)) for a, q in um], 0.03)[:-1]
    return [(x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t)) for t in (fase + 2 * meia * i for i in range(n)) for x, y in um]


def orelha(r_furo, raio):
    """Aba redonda em volta de um furo no raio `r_furo`."""
    return lambda x, y: math.hypot(min(x - r_furo, 0), y) - raio


def trapezio(ponta, meia_ponta, abre, canto=1.5):
    """Aba de ponta reta em `ponta`, com meia largura `meia_ponta`, que se alarga `abre` mm a cada mm para fora."""
    c = math.hypot(1, abre)
    def d(x, y):
        a, b = ponta + canto - x, (abs(y) - (meia_ponta - canto) - abre * (x - ponta - canto)) / c
        return (math.hypot(a, b) if a > 0 and b > 0 else max(a, b)) - canto
    return d


def fonica(nome, z, fora, dentro, janelas, r0, r1, larga, abas, r_furo, furo, raio, k, fase, e=2.0):
    """Chapa com `janelas` rasgos entre os raios r0 e r1, `larga` mm de largura, e `abas` orelhas redondas (`raio`), furadas e emendadas com o arredondado `k`."""
    ch = menos(cil(fora, z, z + e, n=168), prisma(borda_com_abas(dentro, abas, fase, orelha(r_furo, raio), k), z - 5, z + e + 5)); cortes = []
    for i in range(janelas):
        a = fase + 2 * math.pi * i / janelas; u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a)); q = 0.8
        cortes.append(prisma(casco([(r * u[0] + s * (larga / 2 - q) * v[0], r * u[1] + s * (larga / 2 - q) * v[1], q) for r in (r0 + q, r1 - q) for s in (-1, 1)], 8), z - 3, z + e + 3))
    cortes += [cil(furo, z - 3, z + e + 3, (r_furo * math.cos(fase + 2 * math.pi * i / abas), r_furo * math.sin(fase + 2 * math.pi * i / abas)), n=32) for i in range(abas)]
    pronta(menos(ch, juntas(cortes)), nome)


def rosca(raio, z0, z1, passo, c, n=24):
    """Haste com sulcos em volta: a rosca vista de longe, sem a hélice."""
    out, z = [(circ(raio * 0.85, c, n), z0)], z0 + 0.4
    while z + passo < z1:
        out += [(circ(raio, c, n), z), (circ(raio, c, n), z + passo * 0.3), (circ(raio * 0.85, c, n), z + passo * 0.65)]; z += passo
    return solido(out + [(circ(raio * 0.85, c, n), z1)])


def torx(raio, z0, z1, c):
    """Encaixe de seis pontas redondas."""
    pts = [((raio * (1 + 0.16 * math.cos(6 * a))) , a) for a in (2 * math.pi * i / 48 for i in range(48))]
    return prisma([(c[0] + r * math.cos(a), c[1] + r * math.sin(a)) for r, a in pts], z0, z1)


def sensor(sufixo, centro, ponta, assento, orelha, cabo):
    """Corpo cilíndrico que atravessa o suporte, aba com o parafuso e cotovelo de onde sai o cabo.
    `ponta`: z da face que lê; `assento`: z onde a aba encosta; `orelha`: (x, y) do parafuso em relação ao centro; `cabo`: direção da saída."""
    cx, cy = centro; ox, oy = cx + orelha[0], cy + orelha[1]; d = Vector(cabo).normalized(); O = Vector((cx, cy, assento + 3.5))
    c = (cx, cy); anel = lambda *rz: solido([(circ(r, c, 40), z) for r, z in rz])
    # Ponta mais grossa, corpo achatado dos lados, dois anéis finos e a gola de onde sai a aba do parafuso.
    s = anel((3.9, ponta), (4.5, ponta + 0.6), (4.5, ponta + 4.2), (4.05, ponta + 4.8), (4.05, assento - 3.2), (4.5, assento - 3.1), (4.5, assento - 2.3), (3.8, assento - 2.2), (3.8, assento - 1.5), (4.5, assento - 1.4), (4.5, assento + 1))
    menos(s, *(caixa(*sorted((cx + k * 3.45, cx + k * 9)), cy - 9, cy + 9, ponta + 4.5, assento - 3.6) for k in (-1, 1)), *(caixa(*sorted((cx + k * 4.0, cx + k * 9)), cy - 9, cy + 9, ponta - 1, ponta + 4.3) for k in (-1, 1)))
    mais(s, prisma(casco([(cx, cy, 5.6), (ox, oy, 5.6)]), assento + 0.05, assento + 3), anel((6.3, assento + 0.05), (6.6, assento + 0.5), (6.6, assento + 4.6), (6.1, assento + 5.2)))
    # Capa de borracha em cotovelo, de lados chatos, e o começo do cabo, com nervuras.
    mais(s, cil(4.6, assento + 2, assento + 6.6, c, n=10), ligar(O - d * 0.5, O + d * 11, 4.4, 10), ligar(O + d * 10, O + d * 13, 3.5, 24), ligar(O + d * 12, O + d * 17, 2.6, 20), *(ligar(O + d * q, O + d * (q + 0.6), 3.1, 20) for q in (13.4, 14.6, 15.8)))
    menos(s, cil(3.15, assento - 5, assento + 9, (ox, oy), n=32)); pronta(s, f"sensor_{sufixo}", 0.2)
    p = mais(cil(2.95, assento - 11, assento + 3.5, (ox, oy), n=32), cil(5.4, assento + 3.05, assento + 4.2, (ox, oy), n=40), cil(4.4, assento + 4.1, assento + 8, (ox, oy), n=6)); pronta(p, f"parafuso_sensor_{sufixo}", 0.25)
