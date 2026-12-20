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

    def test_modelos_detalhados_existem(self):
        """Modelo detalhado: o GLB, as fotos usadas e as imagens da conferência existem; IoU entre 0 e 1."""
        for arq in sorted((RAIZ / "dados" / "catalogo").glob("*.json")):
            for f in json.loads(arq.read_text(encoding="utf-8"))["pecas"]:
                det = (f.get("modelo3d") or {}).get("detalhado")
                if not det:
                    continue
                for rel in [det["arquivo"], *det["fotos"], *[c["imagem"] for c in det.get("conferencia", [])], *[c["foto"] for c in det.get("conferencia", [])]]:
                    self.assertTrue((RAIZ / "lab" / "public" / rel).exists(), f"{f['id']}: {rel}")
                for c in det.get("conferencia", []):
                    self.assertTrue(0 <= c["iou"] <= 1, f"{f['id']}: IoU {c['iou']}")
                    self.assertIn("independente", c)


if __name__ == "__main__":
    unittest.main()
