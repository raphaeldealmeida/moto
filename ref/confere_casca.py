#!/usr/bin/env python3
"""Confere se duas versões da casca compactada têm os mesmos triângulos (posições e normais), por acabamento, em qualquer ordem. Lê também os comprimidos.

Uso: python3 ref/confere_casca.py <a.glb> <b.glb>
"""
import json
import struct
import sys
from collections import Counter

from glb_aberto import aberto

TIPO = {5121: ('B', 1), 5123: ('H', 2), 5125: ('I', 4)}


def canto(a, b, c):
    """O mesmo triângulo pode começar por outro canto, no mesmo sentido de giro: fica a menor das três escritas."""
    return min((a, b, c), (b, c, a), (c, a, b))


def ler(caminho):
    b = open(aberto(caminho), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); ini = 28 + n; out = {}
    def vert(i, letra, tam):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = ini + v.get('byteOffset', 0) + a.get('byteOffset', 0); return [struct.unpack_from('<3' + letra, b, o + k * v.get('byteStride', 3 * tam)) for k in range(a['count'])]
    memo = {}
    for p in j['meshes'][0]['primitives']:
        P, N = (memo.setdefault(i, None) or memo.__setitem__(i, vert(i, *t)) or memo[i] for i, t in ((p['attributes']['POSITION'], ('h', 2)), (p['attributes']['NORMAL'], ('b', 1))))
        a = j['accessors'][p['indices']]; v = j['bufferViews'][a['bufferView']]; l, t = TIPO[a['componentType']]
        I = struct.unpack_from(f"<{a['count']}{l}", b, ini + v.get('byteOffset', 0) + a.get('byteOffset', 0))
        out.setdefault(j['materials'][p['material']]['name'], Counter()).update(canto(*((P[x], N[x]) for x in I[k:k + 3])) for k in range(0, len(I), 3))
    return out, j['nodes'][0]


if __name__ == '__main__':
    (a, na), (b, nb) = ler(sys.argv[1]), ler(sys.argv[2]); dif = [k for k in {*a, *b} if a.get(k) != b.get(k)]
    print('triângulos:', sum(sum(c.values()) for c in a.values()), sum(sum(c.values()) for c in b.values()), '| lugar e escala iguais:', na['translation'] == nb['translation'] and na['scale'] == nb['scale'], '| acabamentos diferentes:', dif or 'nenhum')
    sys.exit(bool(dif) or na['scale'] != nb['scale'] or na['translation'] != nb['translation'])
