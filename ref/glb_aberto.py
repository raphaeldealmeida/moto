"""Abre GLB comprimido para quem não lê a compressão do site (Python puro e o importador do Blender 4.2). P100.

    from glb_aberto import aberto
    bpy.ops.import_scene.gltf(filepath=aberto("lab/public/pecas/terceiros/ns200-ug2.glb"))

`aberto` devolve um caminho: o do próprio arquivo, se ele já é comum, ou o de uma cópia temporária sem compressão, apagada no fim do programa.
Quem descomprime é lab/ferramentas/glb.mjs (Node, com as dependências de lab/ instaladas). Posições, normais, nomes e triângulos são os do arquivo.
"""
import atexit
import json
import os
import struct
import subprocess
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
FERRAMENTA = RAIZ / 'lab/ferramentas/glb.mjs'


def comprimido(caminho):
    with open(caminho, 'rb') as f:
        c = f.read(20)
        return c[:4] == b'glTF' and 'EXT_meshopt_compression' in json.loads(f.read(struct.unpack('<I', c[12:16])[0])).get('extensionsUsed', [])


def _node(*args):
    try:
        subprocess.run(['node', str(FERRAMENTA), *map(str, args)], check=True)
    except (OSError, subprocess.CalledProcessError) as e:
        raise SystemExit(f'{FERRAMENTA} não rodou ({e}). Precisa do Node e de "cd lab && npm ci".') from e


def aberto(caminho):
    if not comprimido(caminho):
        return str(caminho)
    fd, copia = tempfile.mkstemp(prefix=Path(caminho).stem + '-', suffix='.glb')
    os.close(fd)
    atexit.register(lambda: os.path.exists(copia) and os.remove(copia))
    _node('abrir', caminho, copia)
    return copia


def comprimir(caminho):
    """O último passo de quem grava um arquivo para o site."""
    _node('comprimir', caminho)
