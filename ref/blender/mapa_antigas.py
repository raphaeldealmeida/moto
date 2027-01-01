"""P91 · Conta o que na moto inteira ainda vem da malha da artista (Pulsar antiga). Desde o lote 6 tem de imprimir "ANTIGOS 0".

Uso: blender -b --python ref/blender/mapa_antigas.py
Monta a casca como casca_ug2.py e anota cada arquivo lido e quem pôs cada pedaço: pedaço posto a partir de ns200-casca.glb é antigo.
"""
import pathlib
import sys

import bpy

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); sys.argv = [sys.argv[0], "--", "-"]
import casca_ug2 as c  # noqa: E402

sys.modules["__main__"] = c                                             # casca_ug2_pecas chama funções do script principal
bpy.ops.wm.read_factory_settings(use_empty=True)
ler, por, lidos, antigos = c.ler, c.por, [], []


def le(caminho):
    lidos.append(pathlib.Path(caminho).name); return ler(caminho)


def poe(acab, V, F):
    if lidos and lidos[-1] == "ns200-casca.glb":                       # o último arquivo lido é de onde sai o que se põe
        antigos.append((acab, len(F)))
    por(acab, V, F)


c.ler, c.por = le, poe; c.mecanica()
import casca_ug2_pecas as pecas  # noqa: E402

pecas.tudo(c.por, c.SAIDA, c.ENC)
print("ANTIGOS", len(antigos), "pedaços,", sum(k for _, k in antigos), "faces de", sum(len(f) for L in c.SAIDA.values() for _, f in L))
print("   arquivos lidos:", ", ".join(sorted(set(lidos))))
