#!/usr/bin/env python3
"""Casca leve da moto para servir de fundo translúcido: uma malha só, sem texturas e sem o nome em relevo do tanque.

Uso: python3 ref/casca_fantasma.py                       a casca da Pulsar antiga (ns200-casca.glb → ns200-fantasma.glb)
     python3 ref/casca_fantasma.py <bruta.glb> ns200-ug2.glb   a casca da UG2 (saída de ref/blender/casca_ug2.py): uma malha com um
     pedaço por acabamento, com o nome dele no material. A mesma serve sólida, com cor (#MOTO), e de fundo translúcido.
Lê lab/public/pecas/terceiros/ns200-casca.glb (L0, de terceiros, CC BY-NC 4.0) e grava ns200-fantasma.glb ao lado, no mesmo
referencial, com o crédito nos metadados. A forma não muda: posições em 16 bits (passo menor que 0,04 mm) e normais em 8 bits.
O da UG2 sai comprimido (EXT_meshopt_compression, sem perda; lab/ferramentas/glb.mjs, P100); quem não lê o formato abre com ref/glb_aberto.py.
Cada acabamento tem os seus vértices, com índice de 16 bits (P73); ref/confere_casca.py compara os triângulos com os da saída do Blender.
"""
import json
import struct
import sys
from array import array
from pathlib import Path

from glb_aberto import comprimir

PASTA = Path(__file__).resolve().parent.parent / 'lab/public/pecas/terceiros'
FORA = {'Plane.042', 'Plane.043'}   # nome do modelo em relevo nos lados do tanque (logos ficam de fora: AGENTS.md)
TIPO = {5121: 'B', 5123: 'H', 5125: 'I', 5126: 'f'}


def girar(q, v):
    x, y, z, w = q
    tx, ty, tz = 2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])
    return (v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx)


def reparte(idx, duro, teto=65535):
    """Divide os triângulos em grupos de até `teto` vértices, sem separar pedaços que se tocam (a página tira pedaços inteiros da moto)."""
    if len({duro[i] for i in idx}) <= teto:
        return [idx]
    pai = {}

    def raiz(p):
        while pai.setdefault(p, p) != p:
            pai[p] = pai[pai[p]]; p = pai[p]
        return p
    for k in range(0, len(idx), 3):
        a, b, c = (raiz(duro[i][0]) for i in idx[k:k + 3])
        pai[b] = a; pai[raiz(c)] = raiz(a)
    soltos = {}
    for k in range(0, len(idx), 3):
        soltos.setdefault(raiz(duro[idx[k]][0]), array('I')).extend(idx[k:k + 3])
    grupos, contas = [array('I')], [0]
    for g in soltos.values():
        n = len({duro[i] for i in g})
        if contas[-1] and contas[-1] + n > teto:
            grupos.append(array('I')); contas.append(0)
        grupos[-1].extend(g); contas[-1] += n
    return grupos


def main():
    ug2 = len(sys.argv) > 2
    b = (Path(sys.argv[1]) if ug2 else PASTA / 'ns200-casca.glb').read_bytes()
    nj = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + nj])
    ini = 20 + nj + 8

    def ler(i):
        a = j['accessors'][i]
        v = j['bufferViews'][a['bufferView']]
        n = a['count'] * {'SCALAR': 1, 'VEC3': 3}[a['type']]
        t = TIPO[a['componentType']]
        assert 'byteStride' not in v
        o = ini + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return array(t, b[o:o + n * struct.calcsize(t)])

    pos, nor, grupos = [], [], {}

    def visitar(i, cima):
        no = j['nodes'][i]
        assert 'matrix' not in no
        q, s, t = no.get('rotation', [0, 0, 0, 1]), no.get('scale', [1, 1, 1]), no.get('translation', [0, 0, 0])
        cadeia = [(q, s, t)] + cima
        if 'mesh' in no and j['meshes'][no['mesh']]['name'] not in FORA and no.get('name') not in FORA:
            espelho = 1
            for _, e, _ in cadeia:
                espelho *= 1 if e[0] * e[1] * e[2] > 0 else -1
            for p in j['meshes'][no['mesh']]['primitives']:
                P, N, I = ler(p['attributes']['POSITION']), ler(p['attributes']['NORMAL']), ler(p['indices'])
                base = len(pos)
                idx = grupos.setdefault(j['materials'][p['material']]['name'].split('.')[0] if ug2 else 'fantasma', array('I'))
                for k in range(0, len(P), 3):
                    v, n = P[k:k + 3], N[k:k + 3]
                    for q1, s1, t1 in cadeia:
                        v = girar(q1, [v[c] * s1[c] for c in range(3)])
                        v = [v[c] + t1[c] for c in range(3)]
                        n = girar(q1, [n[c] / s1[c] for c in range(3)])
                    m = sum(c * c for c in n) ** 0.5 or 1
                    pos.append(v)
                    nor.append([c / m for c in n])
                for k in range(0, len(I), 3):
                    x, y, z = I[k:k + 3]
                    idx.extend((base + x, base + y, base + z) if espelho > 0 else (base + x, base + z, base + y))
        for f in no.get('children', []):
            visitar(f, cadeia)

    for r in j['scenes'][j.get('scene', 0)]['nodes']:
        visitar(r, [])
    nomes = sorted(grupos)
    lo = [min(v[c] for v in pos) for c in range(3)]
    hi = [max(v[c] for v in pos) for c in range(3)]
    meio, meia = [(lo[c] + hi[c]) / 2 for c in range(3)], max(hi[c] - lo[c] for c in range(3)) / 2
    # Um bloco de vértices por acabamento: o índice conta dentro do bloco e cabe em 16 bits quase sempre. Vértice que fica igual depois do arredondamento entra uma vez só.
    duro = [(tuple(round((v[c] - meio[c]) / meia * 32767) for c in range(3)), tuple(round(c * 127) for c in n)) for v, n in zip(pos, nor)]
    bp, bn, bi, blocos = bytearray(), bytearray(), bytearray(), []
    partes = [(nome, g) for nome in nomes for g in reparte(grupos[nome], duro)]
    for nome, grupo in partes:
        lugar, ids = {}, []
        for i in grupo:
            ids.append(lugar.setdefault(duro[i], len(lugar)))
        tipo, P = ('H', [k[0] for k in lugar]) if len(lugar) < 65536 else ('I', [k[0] for k in lugar])
        blocos.append({'v0': len(bp) // 8, 'nv': len(lugar), 'i0': len(bi), 'ni': len(ids), 'tipo': 5123 if tipo == 'H' else 5125, 'min': [min(p[c] for p in P) for c in range(3)], 'max': [max(p[c] for p in P) for c in range(3)]})
        for p, n in lugar:
            bp += struct.pack('<4h', *p, 0); bn += struct.pack('<4b', *n, 0)
        bi += array(tipo, ids).tobytes(); bi += b'\0' * (-len(bi) % 4)
    bi = bytes(bi)
    asset = {'version': '2.0', 'generator': 'ref/casca_fantasma.py', 'copyright': j['asset']['copyright'] + ('' if ug2 else '; para o fundo translúcido: uma malha só, sem texturas e sem o nome em relevo')}
    novo = {
        'asset': asset, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
        'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'fantasma', 'mesh': 0, 'translation': meio, 'scale': [meia] * 3}],
        'meshes': [{'name': 'fantasma', 'primitives': [{'attributes': {'POSITION': 3 * k, 'NORMAL': 3 * k + 1}, 'indices': 3 * k + 2, **({'material': nomes.index(n)} if ug2 else {})} for k, (n, _) in enumerate(partes)]}],
        **({'materials': [{'name': n} for n in nomes]} if ug2 else {}),
        'accessors': [a for b_ in blocos for a in (
            {'bufferView': 0, 'byteOffset': b_['v0'] * 8, 'componentType': 5122, 'normalized': True, 'count': b_['nv'], 'type': 'VEC3', 'min': b_['min'], 'max': b_['max']},
            {'bufferView': 1, 'byteOffset': b_['v0'] * 4, 'componentType': 5120, 'normalized': True, 'count': b_['nv'], 'type': 'VEC3'},
            {'bufferView': 2, 'byteOffset': b_['i0'], 'componentType': b_['tipo'], 'count': b_['ni'], 'type': 'SCALAR'})],
        'bufferViews': [
            {'buffer': 0, 'byteOffset': 0, 'byteLength': len(bp), 'byteStride': 8, 'target': 34962},
            {'buffer': 0, 'byteOffset': len(bp), 'byteLength': len(bn), 'byteStride': 4, 'target': 34962},
            {'buffer': 0, 'byteOffset': len(bp) + len(bn), 'byteLength': len(bi), 'target': 34963}],
        'buffers': [{'byteLength': len(bp) + len(bn) + len(bi)}]}
    t = json.dumps(novo, ensure_ascii=False, separators=(',', ':')).encode()
    t += b' ' * (-len(t) % 4)
    corpo = bytes(bp + bn) + bi
    saida = PASTA / (sys.argv[2] if ug2 else 'ns200-fantasma.glb')
    saida.write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(corpo)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(corpo), b'BIN\0') + corpo)
    print(f'{saida.name}: {saida.stat().st_size / 1e6:.1f} MB, {len(bp) // 8} vértices, {sum(b_['ni'] for b_ in blocos) // 3} triângulos, {len(nomes)} acabamentos, caixa {[round(x, 3) for x in lo + hi]}')
    if ug2:
        comprimir(saida)


if __name__ == '__main__':
    main()
