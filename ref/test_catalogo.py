"""Catálogo de peças (F8): toda foto citada nas fichas existe em lab/public e o sha256 registrado é o do arquivo."""
import hashlib
import json
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


class TestFotosDoCatalogo(unittest.TestCase):
    def test_fotos_existem_e_hash_bate(self):
        for arq in sorted((RAIZ / "dados" / "catalogo").glob("*.json")):
            for f in json.loads(arq.read_text(encoding="utf-8"))["pecas"]:
                for ft in f["fotos"]:
                    caminho = RAIZ / "lab" / "public" / ft["arquivo"]
                    self.assertTrue(caminho.exists(), f"{f['id']}: {caminho}")
                    self.assertEqual(hashlib.sha256(caminho.read_bytes()).hexdigest(), ft["sha256"], f"{f['id']}: {ft['arquivo']}")


if __name__ == "__main__":
    unittest.main()
